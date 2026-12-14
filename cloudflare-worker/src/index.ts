import {
  AuthError,
  parseCsvList,
  verifyFirebaseAdminRequest,
  type VerifyFirebaseTokenOptions,
} from '../../server/firebaseToken.ts';
import {
  ALLOWED_IMAGE_MIMES,
  MAX_UPLOAD_BYTES,
  appendTimestampToFilename,
  buildPublicObjectUrl,
  normalizePublicBaseUrl,
  sanitizeFilename,
  sanitizeFolder,
  validateObjectKey,
} from '../../server/r2Validation.ts';

export interface WorkerR2Object {
  key: string;
  size: number;
  uploaded?: Date;
}

export interface WorkerR2Objects {
  objects: WorkerR2Object[];
  truncated: boolean;
  cursor?: string;
}

export interface WorkerR2Bucket {
  list(options?: {
    prefix?: string;
    limit?: number;
    cursor?: string;
  }): Promise<WorkerR2Objects>;
  put(
    key: string,
    value: ArrayBuffer | Uint8Array | ReadableStream | string | Blob,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
      };
    }
  ): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
}

export interface WorkerEnv {
  BUCKET?: WorkerR2Bucket;
  FIREBASE_PROJECT_ID?: string;
  ADMIN_EMAILS?: string;
  ADMIN_UIDS?: string;
  R2_BUCKET_NAME?: string;
  R2_PUBLIC_URL?: string;
  ALLOWED_ORIGINS?: string;
}

export interface WorkerHandlerDeps {
  verifyJwtFn?: VerifyFirebaseTokenOptions['verifyJwtFn'];
}

const DEFAULT_ALLOWED_ORIGINS = new Set([
  'https://masterdev13.netlify.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
]);

const NETLIFY_PREVIEW_ORIGIN = /^https:\/\/[a-z0-9-]+--masterdev13\.netlify\.app$/i;

export function isAllowedOrigin(origin: string | null, envAllowedOrigins?: string): boolean {
  if (!origin) return false;
  if (DEFAULT_ALLOWED_ORIGINS.has(origin)) return true;
  if (NETLIFY_PREVIEW_ORIGIN.test(origin)) return true;
  const extra = parseCsvList(envAllowedOrigins);
  return extra.includes(origin);
}

function buildCorsHeaders(origin: string | null, envAllowedOrigins?: string): Headers {
  const headers = new Headers();
  if (origin && isAllowedOrigin(origin, envAllowedOrigins)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return headers;
}

function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: Headers
): Response {
  const headers = new Headers(corsHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(body), { status, headers });
}

export async function handleWorkerR2Request(
  request: Request,
  env: WorkerEnv,
  deps: WorkerHandlerDeps = {}
): Promise<Response> {
  const origin = request.headers.get('Origin');
  const corsHeaders = buildCorsHeaders(origin, env.ALLOWED_ORIGINS);

  if (request.method === 'OPTIONS') {
    if (origin && !isAllowedOrigin(origin, env.ALLOWED_ORIGINS)) {
      return jsonResponse({ error: 'Origin không được phép.' }, 403, corsHeaders);
    }
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const url = new URL(request.url);
  const subPath = url.pathname.replace(/^.*\/api\/r2/, '') || '/';

  try {
    await verifyFirebaseAdminRequest(request, {
      projectId: (env.FIREBASE_PROJECT_ID || '').trim(),
      adminEmails: parseCsvList(env.ADMIN_EMAILS),
      adminUids: parseCsvList(env.ADMIN_UIDS),
      verifyJwtFn: deps.verifyJwtFn,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return jsonResponse({ error: err.message }, err.status, corsHeaders);
    }
    return jsonResponse({ error: 'Lỗi xác thực.' }, 401, corsHeaders);
  }

  const publicUrl = normalizePublicBaseUrl(env.R2_PUBLIC_URL);
  const missingEnv: string[] = [];
  if (!env.BUCKET) missingEnv.push('BUCKET');
  if (!publicUrl) missingEnv.push('R2_PUBLIC_URL');

  if (request.method === 'GET' && subPath === '/status') {
    return jsonResponse(
      {
        configured: missingEnv.length === 0,
        publicUrl,
        bucketName: missingEnv.length === 0 ? env.R2_BUCKET_NAME || 'master-dev-assets' : undefined,
        missingEnv,
      },
      200,
      corsHeaders
    );
  }

  if (!env.BUCKET || !publicUrl) {
    return jsonResponse(
      {
        error: `Cloudflare Worker R2 chưa cấu hình đủ: ${missingEnv.join(', ')}`,
        missingEnv,
      },
      503,
      corsHeaders
    );
  }

  if (request.method === 'GET' && subPath === '/list') {
    try {
      const rawPrefix = url.searchParams.get('prefix') ?? '';
      const prefix = rawPrefix ? validateObjectKey(rawPrefix) : undefined;
      const cursor = url.searchParams.get('cursor') ?? undefined;
      const maxKeysRaw = Number(url.searchParams.get('limit') ?? '200');
      const limit = Number.isFinite(maxKeysRaw)
        ? Math.min(Math.max(1, maxKeysRaw), 500)
        : 200;

      const listing = await env.BUCKET.list({ prefix, limit, cursor });
      const objects = listing.objects
        .filter((item) => item.key && !item.key.endsWith('/'))
        .map((item) => ({
          key: item.key,
          url: buildPublicObjectUrl(publicUrl, item.key),
          size: item.size,
          lastModified: item.uploaded ? new Date(item.uploaded).toISOString() : undefined,
        }))
        .sort((a, b) => (b.lastModified ?? '').localeCompare(a.lastModified ?? ''));

      return jsonResponse(
        {
          objects,
          isTruncated: Boolean(listing.truncated),
          nextContinuationToken: listing.cursor ?? null,
        },
        200,
        corsHeaders
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể liệt kê tệp trên R2.';
      return jsonResponse({ error: message }, 400, corsHeaders);
    }
  }

  if (request.method === 'POST' && subPath === '/upload') {
    try {
      const formData = await request.formData();
      const fileEntry = formData.get('file');
      if (!(fileEntry instanceof Blob)) {
        return jsonResponse({ error: 'Thiếu trường file trong form-data.' }, 400, corsHeaders);
      }
      if (fileEntry.size <= 0) {
        return jsonResponse({ error: 'Tệp tải lên bị rỗng.' }, 400, corsHeaders);
      }
      if (fileEntry.size > MAX_UPLOAD_BYTES) {
        return jsonResponse(
          { error: `Kích thước tệp vượt quá giới hạn ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.` },
          400,
          corsHeaders
        );
      }

      const contentType = (fileEntry.type || '').toLowerCase();
      if (!ALLOWED_IMAGE_MIMES.has(contentType)) {
        return jsonResponse(
          {
            error: `Định dạng tệp không được hỗ trợ (${contentType || 'unknown'}). Chỉ cho phép ảnh PNG, JPG, WebP, GIF, SVG, ICO, AVIF.`,
          },
          400,
          corsHeaders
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
      const bodyBytes = await fileEntry.arrayBuffer();

      await env.BUCKET.put(key, bodyBytes, {
        httpMetadata: {
          contentType,
          cacheControl: 'public, max-age=31536000, immutable',
        },
      });

      return jsonResponse(
        {
          key,
          url: buildPublicObjectUrl(publicUrl, key),
          size: fileEntry.size,
          contentType,
        },
        200,
        corsHeaders
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload lên R2 thất bại.';
      return jsonResponse({ error: message }, 400, corsHeaders);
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
      await env.BUCKET.delete(key);
      return jsonResponse({ deleted: true, key }, 200, corsHeaders);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Xóa tệp trên R2 thất bại.';
      return jsonResponse({ error: message }, 400, corsHeaders);
    }
  }

  return jsonResponse({ error: `Route không tồn tại: ${request.method} ${subPath}` }, 404, corsHeaders);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    return handleWorkerR2Request(request, env);
  },
};
