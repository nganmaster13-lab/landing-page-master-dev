import { getAdminIdToken } from './firebaseAuth';

const R2_API_BASE =
  ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_R2_API_BASE || '/api/r2').replace(
    /\/+$/,
    ''
  );

export interface R2StatusResult {
  configured: boolean;
  publicUrl: string;
  bucketName?: string;
  missingEnv: string[];
  error?: string;
}

export interface R2AssetObject {
  key: string;
  url: string;
  size: number;
  lastModified?: string;
}

export interface R2UploadResult {
  key: string;
  url: string;
  size: number;
  contentType: string;
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAdminIdToken();
  if (!token) {
    throw new Error('Phiên đăng nhập Admin không hợp lệ hoặc chưa đăng nhập Firebase.');
  }
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function getR2Status(): Promise<R2StatusResult> {
  try {
    const token = await getAdminIdToken();
    if (!token) {
      return {
        configured: false,
        publicUrl: '',
        missingEnv: [],
        error: 'Chưa đăng nhập Firebase Auth.',
      };
    }
    const res = await fetch(`${R2_API_BASE}/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json()) as R2StatusResult & { error?: string };
    if (!res.ok) {
      return {
        configured: false,
        publicUrl: '',
        missingEnv: data.missingEnv ?? [],
        error: data.error || `HTTP ${res.status}`,
      };
    }
    return data;
  } catch (err) {
    return {
      configured: false,
      publicUrl: '',
      missingEnv: [],
      error: err instanceof Error ? err.message : 'Không thể kết nối API R2.',
    };
  }
}

export async function listR2Objects(prefix = ''): Promise<R2AssetObject[]> {
  const headers = await authHeaders();
  const query = prefix ? `?prefix=${encodeURIComponent(prefix)}` : '';
  const res = await fetch(`${R2_API_BASE}/list${query}`, { headers });
  const data = (await res.json()) as { objects?: R2AssetObject[]; error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Không thể tải danh sách R2 (HTTP ${res.status}).`);
  }
  return data.objects ?? [];
}

export async function optimizeImageToWebP(
  file: File,
  maxDimension = 1600,
  quality = 0.88
): Promise<File> {
  const skipTypes = new Set(['image/svg+xml', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']);
  if (typeof document === 'undefined' || skipTypes.has(file.type) || file.size < 20 * 1024) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality)
    );
    if (!blob || (blob.size >= file.size && file.type === 'image/webp')) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  }
}

export async function uploadToR2(
  file: File,
  options: {
    folder: string;
    filename?: string;
    overwrite?: boolean;
    optimizeWebP?: boolean;
  }
): Promise<R2UploadResult> {
  const headers = await authHeaders();
  const payloadFile = options.optimizeWebP ? await optimizeImageToWebP(file) : file;

  const formData = new FormData();
  formData.append('file', payloadFile);
  formData.append('folder', options.folder);
  if (options.filename) {
    const filenameWithExt =
      payloadFile !== file && !options.filename.endsWith('.webp')
        ? `${options.filename.replace(/\.[^.]+$/, '')}.webp`
        : options.filename;
    formData.append('filename', filenameWithExt);
  }
  if (options.overwrite) {
    formData.append('overwrite', 'true');
  }

  const res = await fetch(`${R2_API_BASE}/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = (await res.json()) as R2UploadResult & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Upload R2 thất bại (HTTP ${res.status}).`);
  }
  return data;
}

export async function deleteR2Object(key: string): Promise<void> {
  const headers = await authHeaders();
  const res = await fetch(`${R2_API_BASE}/object`, {
    method: 'DELETE',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ key }),
  });
  const data = (await res.json()) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Xóa tệp R2 thất bại (HTTP ${res.status}).`);
  }
}

export function rewriteLocalAssetToR2(currentUrl: string | undefined, r2PublicUrl: string): string {
  if (!currentUrl) return '';
  const cleanBase = r2PublicUrl.trim().replace(/\/+$/, '');
  if (!cleanBase) return currentUrl;
  if (currentUrl.startsWith('/apps/') || currentUrl.startsWith('/brand/')) {
    return `${cleanBase}${currentUrl}`;
  }
  return currentUrl;
}
