import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  AuthError,
  parseCsvList,
  verifyFirebaseAdminRequest,
  type VerifyFirebaseTokenOptions,
} from './firebaseToken.ts';
import {
  ALLOWED_IMAGE_MIMES,
  MAX_UPLOAD_BYTES,
  appendTimestampToFilename,
  buildPublicObjectUrl,
  normalizePublicBaseUrl,
  sanitizeFilename,
  sanitizeFolder,
  validateObjectKey,
} from './r2Validation.ts';

export interface R2Env {
  R2_ACCOUNT_ID?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  R2_BUCKET_NAME?: string;
  R2_PUBLIC_URL?: string;
  FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  ADMIN_EMAILS?: string;
  VITE_ADMIN_EMAILS?: string;
  ADMIN_UIDS?: string;
}

export interface R2ObjectClient {
  send(command: unknown): Promise<unknown>;
}

export interface R2HandlerDeps {
  createS3Client?: (env: R2Env) => R2ObjectClient;
  verifyJwtFn?: VerifyFirebaseTokenOptions['verifyJwtFn'];
}

const REQUIRED_R2_ENV_KEYS = [
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET_NAME',
  'R2_PUBLIC_URL',
] as const;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export function getMissingR2Env(env: R2Env): string[] {
  return REQUIRED_R2_ENV_KEYS.filter((key) => !env[key]?.trim());
}

export {
  normalizePublicBaseUrl,
  sanitizeFolder,
  sanitizeFilename,
  validateObjectKey,
};

export function createDefaultR2Client(env: R2Env): S3Client {
  const accountId = env.R2_ACCOUNT_ID?.trim() ?? '';
  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID?.trim() ?? '',
      secretAccessKey: env.R2_SECRET_ACCESS_KEY?.trim() ?? '',
    },
    // Required for AWS SDK v3.729+ compatibility with Cloudflare R2
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });
}

export async function handleR2Request(
  request: Request,
  env: R2Env,
  deps: R2HandlerDeps = {}
): Promise<Response> {
  const url = new URL(request.url);
  const subPath = url.pathname.replace(/^.*\/api\/r2/, '') || '/';

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  try {
    const projectId = (env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID || '').trim();
    const adminEmails = parseCsvList(env.ADMIN_EMAILS || env.VITE_ADMIN_EMAILS);
    const adminUids = parseCsvList(env.ADMIN_UIDS);

    await verifyFirebaseAdminRequest(request, {
      projectId,
      adminEmails,
      adminUids,
      verifyJwtFn: deps.verifyJwtFn,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    return jsonResponse({ error: 'Lỗi xác thực.' }, 401);
  }

  const missingEnv = getMissingR2Env(env);
  const publicUrl = normalizePublicBaseUrl(env.R2_PUBLIC_URL);

  if (request.method === 'GET' && subPath === '/status') {
    return jsonResponse({
      configured: missingEnv.length === 0,
      publicUrl,
      bucketName: missingEnv.length === 0 ? env.R2_BUCKET_NAME?.trim() : undefined,
      missingEnv,
    });
  }

  if (missingEnv.length > 0) {
    return jsonResponse(
      {
        error: `Cloudflare R2 chưa cấu hình đủ biến môi trường: ${missingEnv.join(', ')}`,
        missingEnv,
      },
      503
    );
  }

  const client = (deps.createS3Client ?? createDefaultR2Client)(env);
  const bucket = env.R2_BUCKET_NAME!.trim();

  if (request.method === 'GET' && subPath === '/list') {
    try {
      const rawPrefix = url.searchParams.get('prefix') ?? '';
      const prefix = rawPrefix ? validateObjectKey(rawPrefix) : undefined;
      const continuationToken = url.searchParams.get('cursor') ?? undefined;
      const maxKeysRaw = Number(url.searchParams.get('limit') ?? '200');
      const maxKeys = Number.isFinite(maxKeysRaw)
        ? Math.min(Math.max(1, maxKeysRaw), 500)
        : 200;

      const output = (await client.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          Prefix: prefix,
          MaxKeys: maxKeys,
          ContinuationToken: continuationToken,
        })
      )) as {
        Contents?: Array<{ Key?: string; Size?: number; LastModified?: Date }>;
        IsTruncated?: boolean;
        NextContinuationToken?: string;
      };

      const objects = (output.Contents ?? [])
        .filter((item) => item.Key && !item.Key.endsWith('/'))
        .map((item) => ({
          key: item.Key!,
          url: buildPublicObjectUrl(publicUrl, item.Key!),
          size: item.Size ?? 0,
          lastModified: item.LastModified ? new Date(item.LastModified).toISOString() : undefined,
        }))
        .sort((a, b) => (b.lastModified ?? '').localeCompare(a.lastModified ?? ''));

      return jsonResponse({
        objects,
        isTruncated: Boolean(output.IsTruncated),
        nextContinuationToken: output.NextContinuationToken ?? null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể liệt kê tệp trên R2.';
      return jsonResponse({ error: message }, 400);
    }
  }

  if (request.method === 'POST' && subPath === '/upload') {
    try {
      const formData = await request.formData();
      const fileEntry = formData.get('file');
      if (!(fileEntry instanceof Blob)) {
        return jsonResponse({ error: 'Thiếu trường file trong form-data.' }, 400);
      }

      if (fileEntry.size <= 0) {
        return jsonResponse({ error: 'Tệp tải lên bị rỗng.' }, 400);
      }

      if (fileEntry.size > MAX_UPLOAD_BYTES) {
        return jsonResponse(
          { error: `Kích thước tệp vượt quá giới hạn ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.` },
          400
        );
      }

      const contentType = (fileEntry.type || '').toLowerCase();
      if (!ALLOWED_IMAGE_MIMES.has(contentType)) {
        return jsonResponse(
          { error: `Định dạng tệp không được hỗ trợ (${contentType || 'unknown'}). Chỉ cho phép ảnh PNG, JPG, WebP, GIF, SVG, ICO, AVIF.` },
          400
        );
      }

      const folder = sanitizeFolder(formData.get('folder')?.toString());
      const providedName = formData.get('filename')?.toString();
      const originalName =
        providedName?.trim() ||
        (fileEntry instanceof File && fileEntry.name ? fileEntry.name : 'image.webp');
      const overwrite = formData.get('overwrite')?.toString() === 'true';

      const cleanFilename = sanitizeFilename(originalName);
      const finalFilename = overwrite
        ? cleanFilename
        : appendTimestampToFilename(cleanFilename, Date.now());
      const key = `${folder}/${finalFilename}`;
      const bodyBytes = new Uint8Array(await fileEntry.arrayBuffer());

      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: bodyBytes,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );

      return jsonResponse({
        key,
        url: buildPublicObjectUrl(publicUrl, key),
        size: fileEntry.size,
        contentType,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload lên R2 thất bại.';
      return jsonResponse({ error: message }, 400);
    }
  }

  if (request.method === 'DELETE' && subPath === '/object') {
    try {
      let rawKey = url.searchParams.get('key');
      if (!rawKey) {
        const contentType = request.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const body = (await request.json()) as { key?: string };
          rawKey = body.key ?? null;
        }
      }
      const key = validateObjectKey(rawKey);
      await client.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: key,
        })
      );
      return jsonResponse({ deleted: true, key });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Xóa tệp trên R2 thất bại.';
      return jsonResponse({ error: message }, 400);
    }
  }

  return jsonResponse({ error: `Route không tồn tại: ${request.method} ${subPath}` }, 404);
}
