import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Database,
  Download,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { R2StatusResult } from '../../lib/r2Client';
import type { SiteData, SiteSettings, StoredAppProduct } from '../../types';
import { ConfirmDialog } from './ConfirmDialog';
import { isDeepEqualJson } from './dirtyUtils';
import { FieldError, ValidationSummaryBanner, inputBorderClass } from './FieldFeedback';
import { ImageUploadField } from './ImageUploadField';
import { buildPreviewSiteData } from './jsonImport';
import { LivePreviewModal } from './LivePreviewModal';
import { validateSiteSettings, type ValidationErrors } from './validation';

interface SettingsAndSyncManagerProps {
  siteData: SiteData;
  apps: StoredAppProduct[];
  r2Status: R2StatusResult | null;
  isLocalDemo: boolean;
  onSaveSettings: (settings: SiteSettings) => Promise<void>;
  onSeedDefaultData: (overwrite: boolean) => Promise<void>;
  onImportSiteData: (data: SiteData) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const SettingsAndSyncManager: React.FC<SettingsAndSyncManagerProps> = ({
  siteData,
  apps,
  r2Status,
  isLocalDemo,
  onSaveSettings,
  onSeedDefaultData,
  onImportSiteData,
  onDirtyChange,
  onNotify,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [baseline, setBaseline] = useState<SiteSettings>(() => structuredClone(siteData.settings));
  const [draft, setDraft] = useState<SiteSettings>(() => structuredClone(siteData.settings));
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [pendingSaveSettings, setPendingSaveSettings] = useState<SiteSettings | null>(null);
  const [confirmOverwriteSeed, setConfirmOverwriteSeed] = useState(false);
  const [pendingImportData, setPendingImportData] = useState<SiteData | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const previewData = useMemo(
    () =>
      buildPreviewSiteData(siteData, {
        settings: draft,
        forcePublishPreviewTargets: false,
      }),
    [siteData, draft]
  );

  const isDirty = !isDeepEqualJson(draft, baseline);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

  useEffect(() => {
    const cloned = structuredClone(siteData.settings);
    setBaseline(cloned);
    setDraft(structuredClone(cloned));
    setErrors({});
    setSubmittedOnce(false);
  }, [siteData.settings]);

  const updateDraft = (updater: SiteSettings | ((prev: SiteSettings) => SiteSettings)) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (submittedOnce) {
        setErrors(validateSiteSettings(next));
      }
      return next;
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;
    const nextErrors = validateSiteSettings(draft);
    setSubmittedOnce(true);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      onNotify('Vui lòng kiểm tra các trường báo đỏ trước khi lưu.', true);
      return;
    }

    setPendingSaveSettings(structuredClone(draft));
  };

  const executeConfirmedSave = async () => {
    if (!pendingSaveSettings) return;
    const target = pendingSaveSettings;
    setSaving(true);
    try {
      await onSaveSettings(target);
      setPendingSaveSettings(null);
      setBaseline(structuredClone(target));
      setDraft(structuredClone(target));
      setErrors({});
      setSubmittedOnce(false);
    } finally {
      setSaving(false);
    }
  };

  const syncPublishedAppsMetric = () => {
    const publishedCount = apps.filter((a) => a.published !== false).length;
    setDraft((prev) => ({
      ...prev,
      metrics: prev.metrics.map((m) =>
        m.id === 'apps' ? { ...m, value: String(publishedCount) } : m
      ),
    }));
    onNotify(`Đã cập nhật metric thành ${publishedCount} ứng dụng (nhấn Lưu để ghi).`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(siteData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `master-dev-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Đã tải xuống bản sao lưu JSON.');
  };

  const handleImportJson = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<SiteData>;
      if (!parsed.settings || !Array.isArray(parsed.apps) || !Array.isArray(parsed.appLegalGroups)) {
        throw new Error('File JSON không đúng định dạng backup của Master Dev.');
      }
      setPendingImportData(parsed as SiteData);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể đọc file JSON.', true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sync & Backup card */}
      <div className="rounded-2xl border border-line bg-paper p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-accent font-medium">
              Firestore &amp; Sao lưu
            </p>
            <h2 className="font-serif text-3xl mt-1">Đồng bộ dữ liệu mặc định &amp; Backup</h2>
            <p className="text-sm text-muted mt-1">
              Đẩy toàn bộ dữ liệu hiện có trong code (<code className="font-mono text-ink">db.json</code> + legal của 5 app) lên Firestore chỉ với 1 lần nhấn.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            disabled={seeding}
            onClick={async () => {
              setSeeding(true);
              try {
                await onSeedDefaultData(false);
              } finally {
                setSeeding(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors disabled:opacity-50"
          >
            {seeding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            Seed dữ liệu mặc định (chỉ thêm mục thiếu)
          </button>

          <button
            type="button"
            disabled={seeding}
            onClick={() => setConfirmOverwriteSeed(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line text-sm hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4" />
            Ghi đè bằng dữ liệu mặc định
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line text-sm hover:border-ink transition-colors"
          >
            <Download className="w-4 h-4" />
            Export JSON Backup
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void handleImportJson(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line text-sm hover:border-ink transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import JSON Backup
          </button>
        </div>
      </div>

      {/* Studio Settings Form */}
      <form
        noValidate
        onSubmit={handleSave}
        className="rounded-2xl border border-line bg-paper p-5 sm:p-7 space-y-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
          <h3 className="font-serif text-3xl">Thông tin Studio &amp; Trang chủ</h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              Xem trước trang chủ
            </button>
            {isDirty && (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs text-muted hover:text-ink hover:border-ink transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Hoàn tác
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !isDirty}
              title={!isDirty ? 'Chưa có thay đổi nào để lưu' : undefined}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-ink text-paper text-sm font-medium hover:bg-accent transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-ink"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
            </button>
          </div>
        </div>

        <ValidationSummaryBanner errors={errors} />

        {/* Company & Brand Logo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-muted">Tên Studio *</span>
            <input
              type="text"
              value={draft.company.name}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, name: e.target.value } })
              }
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.name']))}`}
            />
            <FieldError message={errors['company.name']} />
          </label>
          <label className="block">
            <span className="text-xs text-muted">Tên pháp lý (Copyright) *</span>
            <input
              type="text"
              value={draft.company.legalName}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, legalName: e.target.value } })
              }
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.legalName']))}`}
            />
            <FieldError message={errors['company.legalName']} />
          </label>
          <label className="block">
            <span className="text-xs text-muted">Tagline chính (Hero H1) *</span>
            <input
              type="text"
              value={draft.company.tagline}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, tagline: e.target.value } })
              }
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.tagline']))}`}
            />
            <FieldError message={errors['company.tagline']} />
          </label>
          <label className="block">
            <span className="text-xs text-muted">Sub-tagline *</span>
            <input
              type="text"
              value={draft.company.subtagline}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, subtagline: e.target.value } })
              }
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.subtagline']))}`}
            />
            <FieldError message={errors['company.subtagline']} />
          </label>
          <label className="block">
            <span className="text-xs text-muted">Email liên hệ *</span>
            <input
              type="email"
              value={draft.company.email}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, email: e.target.value } })
              }
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.email']))}`}
            />
            <FieldError message={errors['company.email']} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-muted">Badge *</span>
              <input
                type="text"
                value={draft.company.badge}
                onChange={(e) =>
                  updateDraft({ ...draft, company: { ...draft.company, badge: e.target.value } })
                }
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.badge']))}`}
              />
              <FieldError message={errors['company.badge']} />
            </label>
            <label className="block">
              <span className="text-xs text-muted">Founded (năm 4 số) *</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={draft.company.founded}
                onChange={(e) =>
                  updateDraft({ ...draft, company: { ...draft.company, founded: e.target.value } })
                }
                placeholder="2021"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors['company.founded']))}`}
              />
              <FieldError message={errors['company.founded']} />
            </label>
          </div>
          <label className="block">
            <span className="text-xs text-muted">Location *</span>
            <input
              type="text"
              value={draft.company.location}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, location: e.target.value } })
              }
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.location']))}`}
            />
            <FieldError message={errors['company.location']} />
          </label>
          <label className="block">
            <span className="text-xs text-muted">Working hours *</span>
            <input
              type="text"
              value={draft.company.workingHours}
              onChange={(e) =>
                updateDraft({ ...draft, company: { ...draft.company, workingHours: e.target.value } })
              }
              placeholder="Monday – Friday: 9:00 AM – 6:00 PM UTC"
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors['company.workingHours']))}`}
            />
            <FieldError message={errors['company.workingHours']} />
          </label>
        </div>

        <ImageUploadField
          label="Logo thương hiệu (Navbar, Footer & Favicon)"
          required
          value={draft.brandLogoUrl}
          onChange={(brandLogoUrl) => updateDraft({ ...draft, brandLogoUrl })}
          folder="brand"
          suggestedFilename="master-dev-mark.png"
          r2Status={r2Status}
          isLocalDemo={isLocalDemo}
          error={errors.brandLogoUrl}
          onNotify={onNotify}
        />

        {/* Stores */}
        <div className="space-y-3 pt-4 border-t border-line">
          <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
            Liên kết Developer Store
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-line p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Apple App Store</span>
                <label className="inline-flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={draft.stores.appStore.isConfigured}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        stores: {
                          ...draft.stores,
                          appStore: {
                            ...draft.stores.appStore,
                            isConfigured: e.target.checked,
                          },
                        },
                      })
                    }
                    className="accent-ink"
                  />
                  Hiển thị
                </label>
              </div>
              <input
                type="url"
                value={draft.stores.appStore.url}
                onChange={(e) =>
                  updateDraft({
                    ...draft,
                    stores: {
                      ...draft.stores,
                      appStore: { ...draft.stores.appStore, url: e.target.value },
                    },
                  })
                }
                className={`w-full rounded-lg border bg-paper px-3 py-1.5 text-xs font-mono ${inputBorderClass(Boolean(errors['stores.appStore.url']))}`}
              />
              <FieldError message={errors['stores.appStore.url']} />
            </div>

            <div className="rounded-xl border border-line p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Google Play Store</span>
                <label className="inline-flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={draft.stores.googlePlay.isConfigured}
                    onChange={(e) =>
                      updateDraft({
                        ...draft,
                        stores: {
                          ...draft.stores,
                          googlePlay: {
                            ...draft.stores.googlePlay,
                            isConfigured: e.target.checked,
                          },
                        },
                      })
                    }
                    className="accent-ink"
                  />
                  Hiển thị
                </label>
              </div>
              <input
                type="url"
                value={draft.stores.googlePlay.url}
                onChange={(e) =>
                  updateDraft({
                    ...draft,
                    stores: {
                      ...draft.stores,
                      googlePlay: { ...draft.stores.googlePlay, url: e.target.value },
                    },
                  })
                }
                className={`w-full rounded-lg border bg-paper px-3 py-1.5 text-xs font-mono ${inputBorderClass(Boolean(errors['stores.googlePlay.url']))}`}
              />
              <FieldError message={errors['stores.googlePlay.url']} />
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="space-y-3 pt-4 border-t border-line">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
              Chỉ số nổi bật (Metrics)
            </h4>
            <button
              type="button"
              onClick={syncPublishedAppsMetric}
              className="text-xs underline hover:text-ink"
            >
              Đồng bộ số lượng App đang bật
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {draft.metrics.map((m, idx) => (
              <div key={m.id} className="rounded-xl border border-line p-3 space-y-2">
                <input
                  type="text"
                  value={m.value}
                  onChange={(e) => {
                    const next = [...draft.metrics];
                    next[idx] = { ...m, value: e.target.value };
                    updateDraft({ ...draft, metrics: next });
                  }}
                  className={`w-full rounded border bg-paper px-2.5 py-1 text-base font-serif ${inputBorderClass(Boolean(errors[`metrics.${idx}.value`]))}`}
                />
                <FieldError message={errors[`metrics.${idx}.value`]} />
                <input
                  type="text"
                  value={m.label}
                  onChange={(e) => {
                    const next = [...draft.metrics];
                    next[idx] = { ...m, label: e.target.value };
                    updateDraft({ ...draft, metrics: next });
                  }}
                  className={`w-full rounded border bg-paper px-2.5 py-1 text-xs text-muted ${inputBorderClass(Boolean(errors[`metrics.${idx}.label`]))}`}
                />
                <FieldError message={errors[`metrics.${idx}.label`]} />
              </div>
            ))}
          </div>
        </div>

        {/* Engineering Pillars ("How we work") */}
        <div className="space-y-3 pt-4 border-t border-line">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
              Nguyên tắc làm việc (How we work)
            </h4>
            <button
              type="button"
              onClick={() =>
                updateDraft({
                  ...draft,
                  pillars: [
                    ...draft.pillars,
                    { icon: 'Sparkles', title: 'New pillar', description: 'Description...' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs underline hover:text-ink"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm mục
            </button>
          </div>
          <div className="space-y-3">
            {draft.pillars.map((pillar, idx) => (
              <div key={idx} className="rounded-xl border border-line p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => {
                      const next = [...draft.pillars];
                      next[idx] = { ...pillar, title: e.target.value };
                      updateDraft({ ...draft, pillars: next });
                    }}
                    placeholder="Tiêu đề"
                    className={`flex-1 rounded-lg border bg-paper px-3 py-1.5 text-sm font-medium ${inputBorderClass(Boolean(errors[`pillars.${idx}.title`]))}`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft({
                        ...draft,
                        pillars: draft.pillars.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-muted hover:text-accent"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <FieldError message={errors[`pillars.${idx}.title`]} />
                <textarea
                  rows={2}
                  value={pillar.description}
                  onChange={(e) => {
                    const next = [...draft.pillars];
                    next[idx] = { ...pillar, description: e.target.value };
                    updateDraft({ ...draft, pillars: next });
                  }}
                  placeholder="Mô tả"
                  className={`w-full rounded-lg border bg-paper px-3 py-1.5 text-sm text-muted ${inputBorderClass(Boolean(errors[`pillars.${idx}.description`]))}`}
                />
                <FieldError message={errors[`pillars.${idx}.description`]} />
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="space-y-3 pt-4 border-t border-line">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
              Câu hỏi thường gặp (FAQ)
            </h4>
            <button
              type="button"
              onClick={() =>
                updateDraft({
                  ...draft,
                  faq: [...draft.faq, { question: 'New question?', answer: 'Answer...' }],
                })
              }
              className="inline-flex items-center gap-1 text-xs underline hover:text-ink"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm FAQ
            </button>
          </div>
          <div className="space-y-3">
            {draft.faq.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-line p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => {
                      const next = [...draft.faq];
                      next[idx] = { ...item, question: e.target.value };
                      updateDraft({ ...draft, faq: next });
                    }}
                    className={`flex-1 rounded-lg border bg-paper px-3 py-1.5 text-sm font-medium ${inputBorderClass(Boolean(errors[`faq.${idx}.question`]))}`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft({
                        ...draft,
                        faq: draft.faq.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-muted hover:text-accent"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <FieldError message={errors[`faq.${idx}.question`]} />
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) => {
                    const next = [...draft.faq];
                    next[idx] = { ...item, answer: e.target.value };
                    updateDraft({ ...draft, faq: next });
                  }}
                  className={`w-full rounded-lg border bg-paper px-3 py-1.5 text-sm text-muted ${inputBorderClass(Boolean(errors[`faq.${idx}.answer`]))}`}
                />
                <FieldError message={errors[`faq.${idx}.answer`]} />
              </div>
            ))}
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(pendingSaveSettings)}
        title="Lưu cài đặt Studio?"
        description="Xác nhận cập nhật thông tin Studio, Store links, Metrics, Nguyên tắc làm việc và FAQ lên cơ sở dữ liệu live."
        confirmLabel="Xác nhận lưu"
        loading={saving}
        onCancel={() => setPendingSaveSettings(null)}
        onConfirm={() => void executeConfirmedSave()}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Hoàn tác thay đổi?"
        description="Mọi chỉnh sửa chưa lưu trong Cài đặt Studio sẽ được khôi phục về bản đang lưu."
        confirmLabel="Hoàn tác"
        variant="danger"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setDraft(structuredClone(baseline));
          setErrors({});
          setSubmittedOnce(false);
          setConfirmResetOpen(false);
        }}
      />

      <ConfirmDialog
        open={confirmOverwriteSeed}
        title="Ghi đè toàn bộ bằng dữ liệu mặc định?"
        description="Toàn bộ dữ liệu trên Firestore sẽ bị thay thế bởi dữ liệu mặc định trong code. Hãy Export JSON Backup trước nếu bạn đã chỉnh sửa nhiều."
        confirmLabel="Ghi đè Firestore"
        variant="danger"
        loading={seeding}
        onCancel={() => setConfirmOverwriteSeed(false)}
        onConfirm={async () => {
          setSeeding(true);
          try {
            await onSeedDefaultData(true);
            setConfirmOverwriteSeed(false);
          } finally {
            setSeeding(false);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingImportData)}
        title="Khôi phục từ file JSON Backup?"
        description={`Sẽ khôi phục ${pendingImportData?.apps.length ?? 0} app, ${pendingImportData?.appLegalGroups.length ?? 0} bộ Legal app và ${pendingImportData?.studioLegalPages?.length ?? 0} trang Studio từ file backup (ghi đè dữ liệu hiện tại).`}
        confirmLabel="Khôi phục dữ liệu"
        variant="danger"
        loading={seeding}
        onCancel={() => setPendingImportData(null)}
        onConfirm={async () => {
          if (!pendingImportData) return;
          setSeeding(true);
          try {
            await onImportSiteData(pendingImportData);
            setPendingImportData(null);
          } finally {
            setSeeding(false);
          }
        }}
      />

      <LivePreviewModal
        open={previewOpen}
        title="Xem trước Trang chủ (Studio Settings)"
        previewData={previewData}
        initialTarget={{ mode: 'home', route: '/' }}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
};
