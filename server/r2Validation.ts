export const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/avif',
]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function normalizePublicBaseUrl(raw?: string): string {
  return (raw ?? '').trim().replace(/\/+$/, '');
}

export function sanitizeFolder(raw?: string | null): string {
  const value = (raw ?? 'apps/uploads').trim().replace(/^\/+|\/+$/g, '');
  if (!value) return 'apps/uploads';
  if (value.includes('..') || value.includes('\\') || /[\0\r\n]/.test(value)) {
    throw new Error('Folder path không hợp lệ.');
  }
  const cleaned = value
    .split('/')
    .map((segment) =>
      segment
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
    )
    .filter(Boolean)
    .join('/');
  if (!cleaned) {
    throw new Error('Folder path không hợp lệ.');
  }
  return cleaned;
}

export function sanitizeFilename(raw: string): string {
  const base = raw.split('/').pop()?.split('\\').pop() ?? 'asset';
  if (base.includes('..') || /[\0\r\n]/.test(base)) {
    throw new Error('Tên file không hợp lệ.');
  }
  const dotIndex = base.lastIndexOf('.');
  const namePart =
    (dotIndex > 0 ? base.slice(0, dotIndex) : base)
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'asset';
  const extPart =
    dotIndex > 0
      ? base
          .slice(dotIndex)
          .toLowerCase()
          .replace(/[^a-z0-9.]/g, '')
      : '';
  return `${namePart}${extPart}`;
}

export function validateObjectKey(raw?: string | null): string {
  const key = (raw ?? '').trim().replace(/^\/+/, '');
  if (!key || key.includes('..') || key.includes('\\') || /[\0\r\n]/.test(key)) {
    throw new Error('Object key không hợp lệ.');
  }
  return key;
}

export function buildPublicObjectUrl(baseUrl: string, key: string): string {
  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${normalizePublicBaseUrl(baseUrl)}/${encodedKey}`;
}

export function appendTimestampToFilename(filename: string, timestamp: number): string {
  const dotIndex = filename.lastIndexOf('.');
  if (dotIndex <= 0) {
    return `${filename}-${timestamp}`;
  }
  return `${filename.slice(0, dotIndex)}-${timestamp}${filename.slice(dotIndex)}`;
}
