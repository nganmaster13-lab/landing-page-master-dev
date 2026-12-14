import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  FileCode2,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type { R2StatusResult } from '../../lib/r2Client';
import type { SiteData, StoredAppLegalGroup, StoredAppProduct } from '../../types';
import { ConfirmDialog } from './ConfirmDialog';
import { DateInputField } from './DateInputField';
import { isDeepEqualJson } from './dirtyUtils';
import { FieldError, ValidationSummaryBanner, inputBorderClass } from './FieldFeedback';
import { ImageUploadField } from './ImageUploadField';
import { buildPreviewSiteData } from './jsonImport';
import { LivePreviewModal } from './LivePreviewModal';
import { slugify } from './markdownUtils';
import { getTodayDisplayDate, validateAppProduct, type ValidationErrors } from './validation';

interface AppsManagerProps {
  siteData: SiteData;
  apps: StoredAppProduct[];
  appLegalGroups: StoredAppLegalGroup[];
  r2Status: R2StatusResult | null;
  isLocalDemo: boolean;
  externalDraft?: { app: StoredAppProduct; isNew: boolean; token: number } | null;
  onClearExternalDraft?: () => void;
  onOpenJsonImport?: () => void;
  onSaveApp: (app: StoredAppProduct, isNew: boolean) => Promise<void>;
  onDeleteApp: (appId: string) => Promise<void>;
  onReorderApps: (apps: StoredAppProduct[]) => Promise<void>;
  onOpenAppLegal: (app: StoredAppProduct) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const PLATFORM_OPTIONS = ['iOS', 'iPhone', 'iPad', 'Android'];

function createEmptyApp(order: number): StoredAppProduct {
  return {
    id: '',
    name: '',
    tagline: '',
    category: 'Utilities',
    platforms: ['iOS'],
    accentColor: '#c8462a',
    isFlagship: false,
    icon: '',
    coverImage: '',
    screenshot: '',
    description: '',
    highlights: [''],
    appStoreUrl: '',
    googlePlayUrl: '',
    version: '1.0.0',
    size: '',
    updatedOn: getTodayDisplayDate(),
    order,
    published: true,
  };
}

export const AppsManager: React.FC<AppsManagerProps> = ({
  siteData,
  apps,
  appLegalGroups,
  r2Status,
  isLocalDemo,
  externalDraft,
  onClearExternalDraft,
  onOpenJsonImport,
  onSaveApp,
  onDeleteApp,
  onReorderApps,
  onOpenAppLegal,
  onDirtyChange,
  onNotify,
}) => {
  const skipNextSyncRef = useRef(false);
  const sortedApps = [...apps].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [selectedId, setSelectedId] = useState<string>(sortedApps[0]?.id ?? '__new__');
  const [baseline, setBaseline] = useState<StoredAppProduct>(() =>
    sortedApps[0] ? structuredClone(sortedApps[0]) : createEmptyApp(0)
  );
  const [draft, setDraft] = useState<StoredAppProduct>(() =>
    sortedApps[0] ? structuredClone(sortedApps[0]) : createEmptyApp(0)
  );
  const [isNew, setIsNew] = useState<boolean>(sortedApps.length === 0);
  const [idEditedManually, setIdEditedManually] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [pendingSavePayload, setPendingSavePayload] = useState<StoredAppProduct | null>(null);
  const [confirmDeleteApp, setConfirmDeleteApp] = useState<StoredAppProduct | null>(null);
  const [pendingDiscardAction, setPendingDiscardAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    run: () => void;
  } | null>(null);

  const isDirty = !isDeepEqualJson(draft, baseline);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

  useEffect(() => {
    if (!externalDraft) return;
    if (externalDraft.isNew) {
      setIsNew(true);
      setIdEditedManually(true);
      setSelectedId('__new__');
      setBaseline(createEmptyApp(apps.length));
      setDraft(structuredClone(externalDraft.app));
    } else {
      const existing = apps.find((a) => a.id === externalDraft.app.id) ?? null;
      skipNextSyncRef.current = true;
      setIsNew(false);
      setIdEditedManually(true);
      setSelectedId(externalDraft.app.id);
      setBaseline(existing ? structuredClone(existing) : createEmptyApp(apps.length));
      setDraft(structuredClone(externalDraft.app));
    }
    setErrors({});
    setSubmittedOnce(false);
    onClearExternalDraft?.();
  }, [externalDraft, apps, onClearExternalDraft]);

  useEffect(() => {
    if (isNew) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    const found = sortedApps.find((a) => a.id === selectedId);
    if (found) {
      const cloned = structuredClone(found);
      setBaseline(cloned);
      setDraft(structuredClone(cloned));
      setErrors({});
      setSubmittedOnce(false);
    } else if (sortedApps[0]) {
      const cloned = structuredClone(sortedApps[0]);
      setSelectedId(sortedApps[0].id);
      setBaseline(cloned);
      setDraft(structuredClone(cloned));
      setErrors({});
      setSubmittedOnce(false);
    }
  }, [apps, selectedId, isNew]);

  const guardSwitch = (description: string, run: () => void) => {
    if (!isDirty) {
      run();
      return;
    }
    setPendingDiscardAction({
      title: 'Bỏ các thay đổi chưa lưu?',
      description,
      confirmLabel: 'Bỏ thay đổi',
      run,
    });
  };

  const updateDraft = (updater: StoredAppProduct | ((prev: StoredAppProduct) => StoredAppProduct)) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (submittedOnce) {
        setErrors(
          validateAppProduct(next, {
            isNew,
            existingIds: apps.map((a) => a.id),
          })
        );
      }
      return next;
    });
  };

  const selectApp = (app: StoredAppProduct) => {
    if (!isNew && app.id === selectedId) return;
    guardSwitch(`Bạn đang có chỉnh sửa chưa lưu ở "${draft.name || 'Ứng dụng hiện tại'}". Nếu chuyển sang "${app.name}", thay đổi chưa lưu sẽ bị mất.`, () => {
      const cloned = structuredClone(app);
      setIsNew(false);
      setIdEditedManually(true);
      setSelectedId(app.id);
      setBaseline(cloned);
      setDraft(structuredClone(cloned));
      setErrors({});
      setSubmittedOnce(false);
    });
  };

  const startNewApp = () => {
    guardSwitch('Bạn đang có thay đổi chưa lưu. Tạo ứng dụng mới sẽ hủy các chỉnh sửa hiện tại.', () => {
      const empty = createEmptyApp(sortedApps.length);
      setIsNew(true);
      setIdEditedManually(false);
      setSelectedId('__new__');
      setBaseline(empty);
      setDraft(structuredClone(empty));
      setErrors({});
      setSubmittedOnce(false);
    });
  };

  const duplicateApp = (app: StoredAppProduct) => {
    guardSwitch('Bạn đang có thay đổi chưa lưu. Nhân bản sẽ mở bản sao mới và hủy các chỉnh sửa hiện tại.', () => {
      const newId = `${app.id}-copy`;
      setIsNew(true);
      setIdEditedManually(true);
      setSelectedId('__new__');
      setBaseline(createEmptyApp(sortedApps.length));
      setDraft({
        ...structuredClone(app),
        id: newId,
        name: `${app.name} (Copy)`,
        order: sortedApps.length,
      });
      setErrors({});
      setSubmittedOnce(false);
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;
    const cleanId = slugify(draft.id || draft.name);
    const normalizedDraft: StoredAppProduct = {
      ...draft,
      id: cleanId,
    };

    const nextErrors = validateAppProduct(normalizedDraft, {
      isNew,
      existingIds: apps.map((a) => a.id),
    });
    setSubmittedOnce(true);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      onNotify('Vui lòng kiểm tra các trường báo đỏ trước khi lưu.', true);
      return;
    }

    const cleaned: StoredAppProduct = {
      ...normalizedDraft,
      name: normalizedDraft.name.trim(),
      tagline: normalizedDraft.tagline.trim(),
      category: normalizedDraft.category.trim(),
      platforms: normalizedDraft.platforms,
      highlights: normalizedDraft.highlights.map((h) => h.trim()).filter(Boolean),
      screenshot: normalizedDraft.screenshot?.trim() || undefined,
      appStoreUrl: normalizedDraft.appStoreUrl?.trim() || undefined,
      googlePlayUrl: normalizedDraft.googlePlayUrl?.trim() || undefined,
      downloads: normalizedDraft.downloads?.trim() || undefined,
      reviewsCount: normalizedDraft.reviewsCount?.trim() || undefined,
      version: normalizedDraft.version?.trim() || undefined,
      size: normalizedDraft.size?.trim() || undefined,
      updatedOn: normalizedDraft.updatedOn?.trim() || undefined,
    };

    setPendingSavePayload(cleaned);
  };

  const executeConfirmedSave = async () => {
    if (!pendingSavePayload) return;
    const payload = pendingSavePayload;
    setSaving(true);
    try {
      await onSaveApp(payload, isNew);
      setPendingSavePayload(null);
      setIsNew(false);
      setSelectedId(payload.id);
      setBaseline(structuredClone(payload));
      setDraft(structuredClone(payload));
      setErrors({});
      setSubmittedOnce(false);
    } finally {
      setSaving(false);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmDeleteApp) return;
    const target = confirmDeleteApp;
    setSaving(true);
    try {
      await onDeleteApp(target.id);
      setConfirmDeleteApp(null);
      if (sortedApps.length <= 1) {
        const empty = createEmptyApp(0);
        setIsNew(true);
        setIdEditedManually(false);
        setSelectedId('__new__');
        setBaseline(empty);
        setDraft(structuredClone(empty));
      } else {
        const next = sortedApps.find((a) => a.id !== target.id);
        if (next) {
          const cloned = structuredClone(next);
          setIsNew(false);
          setIdEditedManually(true);
          setSelectedId(next.id);
          setBaseline(cloned);
          setDraft(structuredClone(cloned));
        }
      }
      setErrors({});
      setSubmittedOnce(false);
    } finally {
      setSaving(false);
    }
  };

  const moveApp = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sortedApps.length) return;
    const reordered = [...sortedApps];
    const [item] = reordered.splice(index, 1);
    reordered.splice(target, 0, item);
    const normalized = reordered.map((app, idx) => ({ ...app, order: idx }));
    await onReorderApps(normalized);
  };

  const togglePlatform = (platform: string) => {
    const exists = draft.platforms.includes(platform);
    const next = exists
      ? draft.platforms.filter((p) => p !== platform)
      : [...draft.platforms, platform];
    updateDraft({ ...draft, platforms: next });
  };

  const existingCategories = Array.from(new Set(apps.map((a) => a.category).filter(Boolean)));
  const linkedGroup = appLegalGroups.find((g) => g.appId === draft.id);
  const r2Folder = `apps/${slugify(draft.id || draft.name) || 'new-app'}`;
  const previewAppId = slugify(draft.id || draft.name) || 'preview-app';
  const previewData = useMemo(
    () =>
      buildPreviewSiteData(siteData, {
        app: {
          ...draft,
          id: previewAppId,
          name: draft.name.trim() || 'App Preview',
        },
        forcePublishPreviewTargets: true,
      }),
    [siteData, draft, previewAppId]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)] gap-6 items-start">
      {/* Left list */}
      <div className="rounded-2xl border border-line bg-paper p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium text-sm">Danh sách ứng dụng ({sortedApps.length})</h2>
          <div className="flex items-center gap-1.5">
            {onOpenJsonImport && (
              <button
                type="button"
                onClick={onOpenJsonImport}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-line text-xs hover:border-ink transition-colors"
                title="Tạo hoặc cập nhật bằng file JSON"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                JSON
              </button>
            )}
            <button
              type="button"
              onClick={startNewApp}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ink text-paper text-xs hover:bg-accent transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm App
            </button>
          </div>
        </div>

        <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
          {sortedApps.map((app, idx) => {
            const active = !isNew && selectedId === app.id;
            return (
              <div
                key={app.id}
                className={`rounded-xl border p-2.5 transition-colors ${
                  active ? 'border-ink bg-paper-2/70' : 'border-line bg-paper hover:border-ink/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => selectApp(app)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                  >
                    <img
                      src={app.icon || '/brand/master-dev-mark.png'}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover bg-paper-2 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{app.name}</p>
                      <p className="text-[11px] text-muted truncate">
                        {app.category} · {app.published === false ? 'Bản nháp' : 'Đang hiển thị'}
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => void moveApp(idx, -1)}
                      className="p-0.5 text-muted hover:text-ink disabled:opacity-25"
                      title="Đẩy lên"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedApps.length - 1}
                      onClick={() => void moveApp(idx, 1)}
                      className="p-0.5 text-muted hover:text-ink disabled:opacity-25"
                      title="Đẩy xuống"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right form */}
      <form
        noValidate
        onSubmit={handleSave}
        className="rounded-2xl border border-line bg-paper p-5 sm:p-7 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-accent font-medium">
              {isNew ? 'Tạo ứng dụng mới' : 'Chỉnh sửa ứng dụng'}
            </p>
            <h2 className="font-serif text-3xl mt-1">
              {draft.name || 'Ứng dụng mới'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              Xem trước thực tế
            </button>
            {!isNew && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAppLegal(draft)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {linkedGroup ? 'Sửa Legal App' : 'Tạo bộ Legal'}
                </button>
                <button
                  type="button"
                  onClick={() => duplicateApp(draft)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Nhân bản
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteApp(draft)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs text-accent hover:border-accent transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa
                </button>
              </>
            )}

            {isDirty && (
              <button
                type="button"
                onClick={() =>
                  setPendingDiscardAction({
                    title: 'Hoàn tác thay đổi?',
                    description: 'Mọi chỉnh sửa chưa lưu trên ứng dụng này sẽ được khôi phục về bản đang lưu.',
                    confirmLabel: 'Hoàn tác',
                    run: () => {
                      setDraft(structuredClone(baseline));
                      setErrors({});
                      setSubmittedOnce(false);
                    },
                  })
                }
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
              {saving ? 'Đang lưu...' : 'Lưu ứng dụng'}
            </button>
          </div>
        </div>

        <ValidationSummaryBanner errors={errors} />

        {/* Basic info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-medium text-muted">Tên ứng dụng *</span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => {
                const name = e.target.value;
                updateDraft((prev) => ({
                  ...prev,
                  name,
                  id: isNew && !idEditedManually ? slugify(name) : prev.id,
                }));
              }}
              placeholder="Ví dụ: My New App"
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.name))}`}
            />
            <FieldError message={errors.name} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-muted">
              App ID / Slug {isNew ? '*' : '(khóa cố định)'}
            </span>
            <input
              type="text"
              disabled={!isNew}
              value={draft.id}
              onChange={(e) => {
                setIdEditedManually(true);
                updateDraft({ ...draft, id: e.target.value.toLowerCase().trim() });
              }}
              placeholder="my-new-app"
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono disabled:opacity-60 ${inputBorderClass(Boolean(errors.id))}`}
            />
            {!errors.id && isNew && (
              <p className="mt-1 text-[11px] text-muted">Chỉ gồm chữ thường, số và dấu &quot;-&quot;.</p>
            )}
            <FieldError message={errors.id} />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-xs font-medium text-muted">Tagline (mô tả ngắn 1 dòng) *</span>
            <input
              type="text"
              value={draft.tagline}
              onChange={(e) => updateDraft({ ...draft, tagline: e.target.value })}
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.tagline))}`}
            />
            <FieldError message={errors.tagline} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-muted">Danh mục (Category) *</span>
            <input
              type="text"
              list="app-category-list"
              value={draft.category}
              onChange={(e) => updateDraft({ ...draft, category: e.target.value })}
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.category))}`}
            />
            <datalist id="app-category-list">
              {existingCategories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
            <FieldError message={errors.category} />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted block">Nền tảng (Platforms) *</span>
            <div className="flex flex-wrap gap-2 pt-1">
              {PLATFORM_OPTIONS.map((platform) => {
                const active = draft.platforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-line text-muted hover:border-ink'
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
            <FieldError message={errors.platforms} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:col-span-2">
            <label className="block">
              <span className="text-xs text-muted">Phiên bản</span>
              <input
                type="text"
                value={draft.version ?? ''}
                onChange={(e) => updateDraft({ ...draft, version: e.target.value })}
                placeholder="1.0.0"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors.version))}`}
              />
              <FieldError message={errors.version} />
            </label>
            <label className="block">
              <span className="text-xs text-muted">Lượt tải</span>
              <input
                type="text"
                value={draft.downloads ?? ''}
                onChange={(e) => updateDraft({ ...draft, downloads: e.target.value })}
                placeholder="1,000+"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.downloads))}`}
              />
              <FieldError message={errors.downloads} />
            </label>
            <label className="block">
              <span className="text-xs text-muted">Rating (0–5)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={draft.rating ?? ''}
                onChange={(e) =>
                  updateDraft({
                    ...draft,
                    rating: e.target.value === '' ? undefined : Number(e.target.value),
                  })
                }
                placeholder="4.9"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.rating))}`}
              />
              <FieldError message={errors.rating} />
            </label>
            <label className="block">
              <span className="text-xs text-muted">Dung lượng</span>
              <input
                type="text"
                value={draft.size ?? ''}
                onChange={(e) => updateDraft({ ...draft, size: e.target.value })}
                placeholder="25.0 MB"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.size))}`}
              />
              <FieldError message={errors.size} />
            </label>
          </div>

          <DateInputField
            label="Ngày cập nhật"
            value={draft.updatedOn ?? ''}
            onChange={(updatedOn) => updateDraft({ ...draft, updatedOn })}
            error={errors.updatedOn}
          />

          <label className="block">
            <span className="text-xs text-muted">Màu nhấn (Accent Hex) *</span>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(draft.accentColor) ? draft.accentColor : '#c8462a'}
                onChange={(e) => updateDraft({ ...draft, accentColor: e.target.value })}
                className="h-9 w-11 rounded border border-line bg-paper p-0.5 cursor-pointer"
              />
              <input
                type="text"
                value={draft.accentColor}
                onChange={(e) => updateDraft({ ...draft, accentColor: e.target.value })}
                placeholder="#c8462a"
                className={`w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors.accentColor))}`}
              />
            </div>
            <FieldError message={errors.accentColor} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-muted">App Store URL</span>
            <input
              type="url"
              value={draft.appStoreUrl ?? ''}
              onChange={(e) => updateDraft({ ...draft, appStoreUrl: e.target.value })}
              placeholder="https://apps.apple.com/..."
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.appStoreUrl))}`}
            />
            <FieldError message={errors.appStoreUrl} />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-muted">Google Play URL</span>
            <input
              type="url"
              value={draft.googlePlayUrl ?? ''}
              onChange={(e) => updateDraft({ ...draft, googlePlayUrl: e.target.value })}
              placeholder="https://play.google.com/store/apps/details?id=..."
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.googlePlayUrl))}`}
            />
            <FieldError message={errors.googlePlayUrl} />
          </label>
        </div>

        {/* Status toggles */}
        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={draft.published !== false}
              onChange={(e) => updateDraft({ ...draft, published: e.target.checked })}
              className="accent-ink"
            />
            Hiển thị công khai trên trang chủ
          </label>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.isFlagship)}
              onChange={(e) => updateDraft({ ...draft, isFlagship: e.target.checked })}
              className="accent-ink"
            />
            Đánh dấu Flagship
          </label>
        </div>

        {/* R2 Asset Uploaders */}
        <div className="space-y-4 pt-3 border-t border-line">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted">
            Hình ảnh &amp; Assets trên Cloudflare R2
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageUploadField
              label="App Icon"
              aspectHint="Vuông, ví dụ 512x512"
              required={draft.published !== false}
              value={draft.icon}
              onChange={(url) => updateDraft({ ...draft, icon: url })}
              folder={r2Folder}
              suggestedFilename="icon.webp"
              r2Status={r2Status}
              isLocalDemo={isLocalDemo}
              error={errors.icon}
              onNotify={onNotify}
            />
            <ImageUploadField
              label="Cover Image (Card)"
              aspectHint="Tỷ lệ 2:1"
              required={draft.published !== false}
              value={draft.coverImage}
              onChange={(url) => updateDraft({ ...draft, coverImage: url })}
              folder={r2Folder}
              suggestedFilename="cover.webp"
              r2Status={r2Status}
              isLocalDemo={isLocalDemo}
              error={errors.coverImage}
              onNotify={onNotify}
            />
          </div>
          <ImageUploadField
            label="Screenshot Preview (Popup chi tiết)"
            aspectHint="Tùy chọn"
            value={draft.screenshot ?? ''}
            onChange={(url) => updateDraft({ ...draft, screenshot: url })}
            folder={r2Folder}
            suggestedFilename="preview.webp"
            r2Status={r2Status}
            isLocalDemo={isLocalDemo}
            error={errors.screenshot}
            onNotify={onNotify}
          />
        </div>

        {/* Description & Highlights */}
        <div className="space-y-4 pt-3 border-t border-line">
          <label className="block">
            <span className="text-xs font-medium text-muted">
              Mô tả chi tiết (Popup){draft.published !== false ? ' *' : ''}
            </span>
            <textarea
              rows={4}
              value={draft.description}
              onChange={(e) => updateDraft({ ...draft, description: e.target.value })}
              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm leading-relaxed ${inputBorderClass(Boolean(errors.description))}`}
            />
            <FieldError message={errors.description} />
          </label>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">Điểm nổi bật (Highlights)</span>
              <button
                type="button"
                onClick={() => updateDraft({ ...draft, highlights: [...draft.highlights, ''] })}
                className="inline-flex items-center gap-1 text-xs underline hover:text-ink"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm dòng
              </button>
            </div>

            {draft.highlights.map((hl, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={hl}
                  onChange={(e) => {
                    const next = [...draft.highlights];
                    next[idx] = e.target.value;
                    updateDraft({ ...draft, highlights: next });
                  }}
                  placeholder={`Tính năng nổi bật ${idx + 1}`}
                  className="flex-1 rounded-lg border border-line bg-paper px-3 py-1.5 text-sm focus:outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateDraft({
                      ...draft,
                      highlights: draft.highlights.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-muted hover:text-accent"
                  title="Xóa dòng"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(pendingSavePayload)}
        title={isNew ? 'Tạo ứng dụng mới?' : 'Lưu thay đổi ứng dụng?'}
        description={`Xác nhận ghi thông tin ứng dụng "${pendingSavePayload?.name ?? ''}" lên cơ sở dữ liệu live.`}
        confirmLabel="Xác nhận lưu"
        loading={saving}
        onCancel={() => setPendingSavePayload(null)}
        onConfirm={() => void executeConfirmedSave()}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteApp)}
        title="Xóa ứng dụng?"
        description={`Ứng dụng "${confirmDeleteApp?.name ?? ''}" sẽ bị xóa khỏi trang chủ công khai.`}
        confirmLabel="Xóa ứng dụng"
        variant="danger"
        loading={saving}
        onCancel={() => setConfirmDeleteApp(null)}
        onConfirm={() => void executeConfirmedDelete()}
      />

      <ConfirmDialog
        open={Boolean(pendingDiscardAction)}
        title={pendingDiscardAction?.title ?? 'Bỏ thay đổi?'}
        description={pendingDiscardAction?.description ?? ''}
        confirmLabel={pendingDiscardAction?.confirmLabel ?? 'Bỏ thay đổi'}
        variant="danger"
        onCancel={() => setPendingDiscardAction(null)}
        onConfirm={() => {
          const action = pendingDiscardAction?.run;
          setPendingDiscardAction(null);
          action?.();
        }}
      />

      <LivePreviewModal
        open={previewOpen}
        title={`Xem trước: ${draft.name || 'Ứng dụng mới'}`}
        previewData={previewData}
        initialTarget={{
          mode: 'app-card',
          appId: previewAppId,
          route: linkedGroup?.pages[0]?.route,
          isDraftHidden: draft.published === false,
        }}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
};
