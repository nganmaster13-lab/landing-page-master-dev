import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  deleteR2Object,
  listR2Objects,
  rewriteLocalAssetToR2,
  uploadToR2,
  type R2AssetObject,
  type R2StatusResult,
} from '../../lib/r2Client';
import type { SiteSettings, StoredAppProduct } from '../../types';
import { ConfirmDialog } from './ConfirmDialog';
import { FieldError, inputBorderClass } from './FieldFeedback';
import { validateR2Folder, validateUrl } from './validation';

interface R2MediaManagerProps {
  r2Status: R2StatusResult | null;
  apps: StoredAppProduct[];
  settings: SiteSettings;
  onRefreshStatus: () => Promise<void>;
  onBulkUpdateUrls: (nextApps: StoredAppProduct[], nextSettings: SiteSettings) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const R2MediaManager: React.FC<R2MediaManagerProps> = ({
  r2Status,
  apps,
  settings,
  onRefreshStatus,
  onBulkUpdateUrls,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [objects, setObjects] = useState<R2AssetObject[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState('apps/uploads');
  const [prefixFilter, setPrefixFilter] = useState('');
  const [optimizeWebP, setOptimizeWebP] = useState(true);
  const [r2BaseOverride, setR2BaseOverride] = useState(r2Status?.publicUrl ?? '');
  const [migratingUrls, setMigratingUrls] = useState(false);
  const [folderError, setFolderError] = useState<string | null>(null);
  const [baseUrlError, setBaseUrlError] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState(false);

  useEffect(() => {
    if (r2Status?.publicUrl && !r2BaseOverride) {
      setR2BaseOverride(r2Status.publicUrl);
    }
  }, [r2Status?.publicUrl, r2BaseOverride]);

  const loadObjects = async () => {
    if (!r2Status?.configured) return;
    setLoading(true);
    try {
      const list = await listR2Objects(prefixFilter.trim());
      setObjects(list);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể tải danh sách tệp R2.', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (r2Status?.configured) {
      void loadObjects();
    }
  }, [r2Status?.configured]);

  const handleBatchUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fErr = validateR2Folder(folder);
    setFolderError(fErr);
    if (fErr) {
      onNotify(fErr, true);
      return;
    }
    if (!r2Status?.configured) {
      onNotify('Cloudflare R2 chưa được cấu hình trên server.', true);
      return;
    }

    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        await uploadToR2(file, {
          folder: folder.trim() || 'apps/uploads',
          optimizeWebP,
        });
        successCount++;
      }
      onNotify(`Đã tải lên ${successCount} tệp lên R2.`);
      await loadObjects();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload R2 thất bại.', true);
    } finally {
      setUploading(false);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmDeleteKey) return;
    const key = confirmDeleteKey;
    setDeletingKey(true);
    try {
      await deleteR2Object(key);
      setObjects((prev) => prev.filter((obj) => obj.key !== key));
      setConfirmDeleteKey(null);
      onNotify(`Đã xóa ${key} khỏi R2.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể xóa tệp trên R2.', true);
    } finally {
      setDeletingKey(false);
    }
  };

  // Audit remaining local paths
  const localUrlItems: Array<{ owner: string; field: string; url: string }> = [];
  if (settings.brandLogoUrl.startsWith('/brand/') || settings.brandLogoUrl.startsWith('/apps/')) {
    localUrlItems.push({ owner: 'Studio Brand', field: 'brandLogoUrl', url: settings.brandLogoUrl });
  }
  for (const app of apps) {
    if (app.icon.startsWith('/apps/') || app.icon.startsWith('/brand/')) {
      localUrlItems.push({ owner: app.name, field: 'icon', url: app.icon });
    }
    if (app.coverImage.startsWith('/apps/') || app.coverImage.startsWith('/brand/')) {
      localUrlItems.push({ owner: app.name, field: 'coverImage', url: app.coverImage });
    }
    if (
      app.screenshot &&
      (app.screenshot.startsWith('/apps/') || app.screenshot.startsWith('/brand/'))
    ) {
      localUrlItems.push({ owner: app.name, field: 'screenshot', url: app.screenshot });
    }
  }

  const handleRewriteAllToR2 = async () => {
    const rawBase = (r2BaseOverride || r2Status?.publicUrl || '').trim().replace(/\/+$/, '');
    const urlErr = validateUrl(rawBase, { required: true, label: 'R2 Public URL' });
    setBaseUrlError(urlErr);
    if (urlErr) {
      onNotify(urlErr, true);
      return;
    }
    const baseUrl = rawBase;

    const nextSettings: SiteSettings = {
      ...settings,
      brandLogoUrl: rewriteLocalAssetToR2(settings.brandLogoUrl, baseUrl),
    };
    const nextApps: StoredAppProduct[] = apps.map((app) => ({
      ...app,
      icon: rewriteLocalAssetToR2(app.icon, baseUrl),
      coverImage: rewriteLocalAssetToR2(app.coverImage, baseUrl),
      screenshot: app.screenshot ? rewriteLocalAssetToR2(app.screenshot, baseUrl) : undefined,
    }));

    setMigratingUrls(true);
    try {
      await onBulkUpdateUrls(nextApps, nextSettings);
      onNotify(`Đã chuyển ${localUrlItems.length} đường dẫn ảnh local sang ${baseUrl}.`);
    } finally {
      setMigratingUrls(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="rounded-2xl border border-line bg-paper p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-accent font-medium">
            Cloudflare R2 Storage
          </p>
          <h2 className="font-serif text-3xl mt-1">Kho ảnh &amp; Assets trên R2</h2>
          {r2Status?.configured ? (
            <p className="text-sm text-muted mt-1">
              Đã kết nối bucket <code className="font-mono text-ink">{r2Status.bucketName}</code> · Public URL:{' '}
              <code className="font-mono text-ink">{r2Status.publicUrl}</code>
            </p>
          ) : (
            <p className="text-sm text-muted mt-1">
              {r2Status?.error || 'Chưa cấu hình đầy đủ biến môi trường R2 trên server.'}
              {r2Status?.missingEnv && r2Status.missingEnv.length > 0 && (
                <>
                  {' '}
                  Thiếu: <code className="font-mono text-ink">{r2Status.missingEnv.join(', ')}</code>
                </>
              )}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => void onRefreshStatus()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Kiểm tra kết nối R2
        </button>
      </div>

      {/* Audit & Bulk URL Rewrite */}
      <div className="rounded-2xl border border-line bg-paper p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-medium">
              Kiểm tra đường dẫn ảnh hiện tại ({localUrlItems.length} ảnh còn dùng path local)
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Sau khi chạy <code className="font-mono text-ink">npm run migrate:r2</code> để đẩy toàn bộ ảnh cũ lên R2, bạn có thể chuyển hàng loạt URL từ <code className="font-mono text-ink">/apps/...</code> sang R2 tại đây.
            </p>
          </div>
          {localUrlItems.length === 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-paper-2 text-xs text-ink">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              100% ảnh đã dùng URL ngoài / R2
            </span>
          )}
        </div>

        {localUrlItems.length > 0 && (
          <>
            <div className="flex flex-wrap items-start gap-2">
              <div className="flex-1 min-w-[240px]">
                <input
                  type="url"
                  value={r2BaseOverride}
                  onChange={(e) => {
                    setR2BaseOverride(e.target.value);
                    if (baseUrlError) setBaseUrlError(validateUrl(e.target.value, { required: true, label: 'R2 Public URL' }));
                  }}
                  placeholder="https://pub-xxxx.r2.dev hoặc https://assets.yourdomain.com"
                  className={`w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(baseUrlError))}`}
                />
                <FieldError message={baseUrlError ?? undefined} />
              </div>
              <button
                type="button"
                disabled={migratingUrls}
                onClick={() => void handleRewriteAllToR2()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors disabled:opacity-50"
              >
                {migratingUrls ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
                Chuyển {localUrlItems.length} link sang R2
              </button>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead className="bg-paper-2/60 border-b border-line text-muted">
                  <tr>
                    <th className="p-2.5 font-medium">Đối tượng</th>
                    <th className="p-2.5 font-medium">Trường</th>
                    <th className="p-2.5 font-medium">Đường dẫn hiện tại</th>
                  </tr>
                </thead>
                <tbody>
                  {localUrlItems.map((item, idx) => (
                    <tr key={`${item.owner}-${item.field}-${idx}`} className="border-b border-line last:border-0">
                      <td className="p-2.5 font-medium">{item.owner}</td>
                      <td className="p-2.5 font-mono text-muted">{item.field}</td>
                      <td className="p-2.5 font-mono text-muted">{item.url}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Batch Upload & File Browser */}
      {r2Status?.configured && (
        <div className="rounded-2xl border border-line bg-paper p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <label className="block">
              <span className="text-xs text-muted">Thư mục lưu trên R2</span>
              <input
                type="text"
                value={folder}
                onChange={(e) => {
                  setFolder(e.target.value);
                  if (folderError) setFolderError(validateR2Folder(e.target.value));
                }}
                placeholder="apps/my-app"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(folderError))}`}
              />
              <FieldError message={folderError ?? undefined} />
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-muted pb-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={optimizeWebP}
                onChange={(e) => setOptimizeWebP(e.target.checked)}
                className="accent-ink"
              />
              Tự động chuyển sang WebP trước khi tải lên
            </label>

            <div className="flex justify-end">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void handleBatchUpload(e.target.files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                {uploading ? 'Đang upload...' : 'Tải nhiều ảnh lên R2'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={prefixFilter}
                onChange={(e) => setPrefixFilter(e.target.value)}
                placeholder="Lọc theo prefix (vd: apps/yestero)"
                className="rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-ink"
              />
              <button
                type="button"
                onClick={() => void loadObjects()}
                className="px-3 py-1.5 rounded-lg border border-line text-xs hover:border-ink"
              >
                Lọc / Làm mới
              </button>
            </div>
            <span className="text-xs text-muted">{objects.length} tệp</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-muted">Đang tải danh sách R2...</div>
          ) : objects.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted">
              Không tìm thấy tệp nào khớp bộ lọc.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {objects.map((obj) => (
                <div
                  key={obj.key}
                  className="rounded-xl border border-line bg-paper-2/30 overflow-hidden flex flex-col"
                >
                  <div className="aspect-video bg-paper-2 overflow-hidden">
                    <img
                      src={obj.url}
                      alt={obj.key}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-mono break-all text-ink">{obj.key}</p>
                      <p className="text-[11px] text-muted mt-0.5">{formatBytes(obj.size)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(obj.url);
                          onNotify(`Đã copy link: ${obj.url}`);
                        }}
                        className="inline-flex items-center gap-1 text-xs underline hover:text-ink"
                      >
                        <Copy className="w-3 h-3" />
                        Copy URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(obj.key)}
                        className="inline-flex items-center gap-1 text-xs text-muted hover:text-accent"
                      >
                        <Trash2 className="w-3 h-3" />
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteKey)}
        title="Xóa ảnh khỏi Cloudflare R2?"
        description={`Tệp "${confirmDeleteKey ?? ''}" sẽ bị xóa vĩnh viễn khỏi bucket R2. Các trang đang dùng URL này sẽ không còn hiển thị ảnh.`}
        confirmLabel="Xóa khỏi R2"
        variant="danger"
        loading={deletingKey}
        onCancel={() => setConfirmDeleteKey(null)}
        onConfirm={() => void executeConfirmedDelete()}
      />
    </div>
  );
};
