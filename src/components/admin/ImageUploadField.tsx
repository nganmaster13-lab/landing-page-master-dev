import React, { useRef, useState } from 'react';
import { FolderOpen, Loader2, Trash2, Upload, X } from 'lucide-react';
import {
  listR2Objects,
  uploadToR2,
  type R2AssetObject,
  type R2StatusResult,
} from '../../lib/r2Client';
import { FieldError, inputBorderClass } from './FieldFeedback';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  suggestedFilename?: string;
  r2Status: R2StatusResult | null;
  isLocalDemo?: boolean;
  aspectHint?: string;
  error?: string;
  required?: boolean;
  onNotify?: (msg: string, isError?: boolean) => void;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder,
  suggestedFilename,
  r2Status,
  isLocalDemo = false,
  aspectHint,
  error,
  required = false,
  onNotify,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [optimizeWebP, setOptimizeWebP] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerAssets, setPickerAssets] = useState<R2AssetObject[]>([]);
  const [pickerError, setPickerError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      onNotify?.('Vui lòng chọn tệp hình ảnh hợp lệ.', true);
      return;
    }

    if (r2Status?.configured) {
      setUploading(true);
      try {
        const result = await uploadToR2(file, {
          folder,
          filename: suggestedFilename || file.name,
          optimizeWebP,
        });
        onChange(result.url);
        onNotify?.(`Đã tải ${result.key} lên R2.`);
      } catch (err) {
        onNotify?.(err instanceof Error ? err.message : 'Upload R2 thất bại.', true);
      } finally {
        setUploading(false);
      }
      return;
    }

    if (isLocalDemo) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange(reader.result);
          onNotify?.('Đã nạp ảnh xem trước trong Local Demo Mode.');
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    onNotify?.('R2 chưa được cấu hình. Hãy dán URL ảnh hoặc cấu hình R2 trước.', true);
  };

  const openPicker = async () => {
    setPickerOpen(true);
    setPickerLoading(true);
    setPickerError(null);
    try {
      const objects = await listR2Objects();
      setPickerAssets(objects);
    } catch (err) {
      setPickerError(err instanceof Error ? err.message : 'Không thể tải danh sách ảnh R2.');
    } finally {
      setPickerLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink">
          {label}
          {required && <span className="text-accent"> *</span>}
          {aspectHint && <span className="ml-1.5 font-normal text-muted">({aspectHint})</span>}
        </span>

        <label className="inline-flex items-center gap-1.5 text-xs text-muted cursor-pointer">
          <input
            type="checkbox"
            checked={optimizeWebP}
            onChange={(e) => setOptimizeWebP(e.target.checked)}
            className="accent-ink"
          />
          Tối ưu WebP
        </label>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFile(file);
        }}
        className={`rounded-xl border p-3 transition-colors ${
          dragging
            ? 'border-accent bg-accent/5'
            : error
              ? 'border-accent bg-paper'
              : 'border-line bg-paper'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="w-20 h-20 rounded-lg border border-line bg-paper-2 overflow-hidden shrink-0 flex items-center justify-center">
            {value ? (
              <img
                src={value}
                alt={label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-[11px] text-muted text-center px-1">Chưa có ảnh</span>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://assets.example.com/apps/... hoặc tải ảnh lên R2"
              className={`w-full rounded-lg border bg-paper px-3 py-1.5 text-xs ${inputBorderClass(Boolean(error))}`}
            />

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void handleFile(file);
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink text-paper text-xs hover:bg-accent transition-colors disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {uploading ? 'Đang tải...' : r2Status?.configured ? 'Tải lên R2' : 'Chọn ảnh'}
              </button>

              {r2Status?.configured && (
                <button
                  type="button"
                  onClick={() => void openPicker()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Chọn từ kho R2
                </button>
              )}

              {value && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs text-muted hover:text-accent transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <FieldError message={error} />

      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="bg-paper rounded-2xl border border-line w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <h3 className="font-serif text-2xl">Chọn ảnh từ Cloudflare R2</h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1.5 text-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {pickerLoading && (
                <div className="py-10 text-center text-sm text-muted">Đang tải danh sách R2...</div>
              )}
              {pickerError && (
                <div className="p-4 rounded-xl border border-accent/40 bg-accent/10 text-sm">
                  {pickerError}
                </div>
              )}
              {!pickerLoading && !pickerError && pickerAssets.length === 0 && (
                <div className="py-10 text-center text-sm text-muted">
                  Chưa có tệp nào trong bucket R2.
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {pickerAssets.map((asset) => (
                  <button
                    key={asset.key}
                    type="button"
                    onClick={() => {
                      onChange(asset.url);
                      setPickerOpen(false);
                    }}
                    className="group text-left rounded-xl border border-line bg-paper-2/40 hover:border-ink overflow-hidden transition-colors"
                  >
                    <div className="aspect-video bg-paper-2 overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.key}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="p-2 text-[11px] text-muted truncate font-mono">{asset.key}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
