import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  CloudUpload,
  Copy,
  Download,
  Eye,
  FileCode2,
  FolderOpen,
  GitCompareArrows,
  ImagePlus,
  Loader2,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { uploadToR2, type R2StatusResult } from '../../lib/r2Client';
import type {
  SiteData,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredStudioLegalPage,
} from '../../types';
import { ConfirmDialog } from './ConfirmDialog';
import { DiffViewer } from './DiffViewer';
import { ValidationSummaryBanner } from './FieldFeedback';
import {
  buildPreviewSiteData,
  buildSampleCmsBundle,
  matchFilesToAssetSlots,
  parseCmsImportJson,
  validateImportPlan,
  type AssetSlot,
  type PendingLocalAsset,
} from './jsonImport';
import { PreviewSurface, type LivePreviewTarget } from './LivePreviewModal';

export type FillIntoFormTarget =
  | { kind: 'app'; app: StoredAppProduct; isNew: boolean }
  | { kind: 'app-legal'; group: StoredAppLegalGroup; isNew: boolean }
  | { kind: 'studio-legal'; page: StoredStudioLegalPage; isNew: boolean };

interface JsonImportModalProps {
  open: boolean;
  siteData: SiteData;
  r2Status: R2StatusResult | null;
  isLocalDemo: boolean;
  onClose: () => void;
  onCommitBundle: (payload: {
    app?: StoredAppProduct;
    legalGroup?: StoredAppLegalGroup;
    studioLegalPage?: StoredStudioLegalPage;
  }) => Promise<void>;
  onFillIntoForm: (target: FillIntoFormTarget) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

type ReviewTab = 'summary' | 'diff' | 'preview';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error(`Không thể đọc tệp ảnh ${file.name}.`));
      }
    };
    reader.onerror = () => reject(new Error(`Không thể đọc tệp ảnh ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function getAllSlotsForApp(app: StoredAppProduct, pendingAssets: PendingLocalAsset[]): PendingLocalAsset[] {
  const bySlot = new Map(pendingAssets.map((p) => [p.slot, p]));
  const r2Folder = pendingAssets[0]?.r2Folder || `apps/${app.id || 'new-app'}`;
  const isPublished = app.published !== false;
  const defaults: Array<{
    slot: AssetSlot;
    label: string;
    required: boolean;
    suggested: string;
  }> = [
    { slot: 'icon', label: 'App Icon', required: isPublished, suggested: 'icon.webp' },
    { slot: 'coverImage', label: 'Cover Image (Card)', required: isPublished, suggested: 'cover.webp' },
    { slot: 'screenshot', label: 'Screenshot Preview', required: false, suggested: 'preview.webp' },
  ];

  return defaults.map((d) => {
    const existingPending = bySlot.get(d.slot);
    if (existingPending) return existingPending;
    const rawVal = app[d.slot] ?? '';
    return {
      slot: d.slot,
      label: d.label,
      required: false,
      rawRef: rawVal,
      expectedFilename: d.suggested,
      r2Folder,
      suggestedR2Filename: d.suggested,
    };
  });
}

export const JsonImportModal: React.FC<JsonImportModalProps> = ({
  open,
  siteData,
  r2Status,
  isLocalDemo,
  onClose,
  onCommitBundle,
  onFillIntoForm,
  onNotify,
}) => {
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const imagesInputRef = useRef<HTMLInputElement>(null);

  const [rawJson, setRawJson] = useState('');
  const [committedText, setCommittedText] = useState('');
  const [reviewTab, setReviewTab] = useState<ReviewTab>('summary');
  const [dragging, setDragging] = useState(false);

  const [attachedFiles, setAttachedFiles] = useState<Partial<Record<AssetSlot, File>>>({});
  const [objectUrls, setObjectUrls] = useState<Partial<Record<AssetSlot, string>>>({});
  const [uploadedUrls, setUploadedUrls] = useState<Partial<Record<AssetSlot, string>>>({});

  const [optimizeWebP, setOptimizeWebP] = useState(true);
  const [overwriteR2, setOverwriteR2] = useState(true);
  const [uploadingAssets, setUploadingAssets] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [confirmCommitOpen, setConfirmCommitOpen] = useState(false);

  // Clean up object URLs on change / unmount
  useEffect(() => {
    const nextUrls: Partial<Record<AssetSlot, string>> = {};
    const slots: AssetSlot[] = ['icon', 'coverImage', 'screenshot'];
    for (const slot of slots) {
      const f = attachedFiles[slot];
      if (f) {
        nextUrls[slot] = URL.createObjectURL(f);
      }
    }
    setObjectUrls(nextUrls);
    return () => {
      for (const u of Object.values(nextUrls)) {
        if (u) URL.revokeObjectURL(u);
      }
    };
  }, [attachedFiles]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmCommitOpen && !committing && !uploadingAssets) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, confirmCommitOpen, committing, uploadingAssets, onClose]);

  const parsedResult = useMemo(
    () => (committedText.trim() ? parseCmsImportJson(committedText, siteData) : null),
    [committedText, siteData]
  );

  const plan = parsedResult?.plan ?? null;
  const parseError = parsedResult?.parseError ?? null;

  const hasAnyUpdate = Boolean(
    plan?.appTarget?.mode === 'update' ||
      plan?.legalGroupTarget?.mode === 'update' ||
      plan?.studioLegalTarget?.mode === 'update'
  );

  const validation = useMemo(() => {
    if (!plan) return null;
    return validateImportPlan(plan, siteData, attachedFiles, uploadedUrls);
  }, [plan, siteData, attachedFiles, uploadedUrls]);

  const previewApp = useMemo<StoredAppProduct | null>(() => {
    if (!plan?.appTarget) return null;
    const baseApp = plan.appTarget.next;
    return {
      ...baseApp,
      icon: uploadedUrls.icon || objectUrls.icon || baseApp.icon,
      coverImage: uploadedUrls.coverImage || objectUrls.coverImage || baseApp.coverImage,
      screenshot:
        uploadedUrls.screenshot || objectUrls.screenshot || baseApp.screenshot,
    };
  }, [plan, uploadedUrls, objectUrls]);

  const previewSiteData = useMemo(() => {
    return buildPreviewSiteData(siteData, {
      app: previewApp,
      legalGroup: plan?.legalGroupTarget?.next ?? null,
      studioLegalPage: plan?.studioLegalTarget?.next ?? null,
      forcePublishPreviewTargets: true,
    });
  }, [siteData, previewApp, plan]);

  const initialPreviewTarget = useMemo<LivePreviewTarget>(() => {
    if (previewApp) {
      return {
        mode: 'app-card',
        appId: previewApp.id || 'preview-app',
        route: plan?.legalGroupTarget?.next.pages[0]?.route,
        isDraftHidden: previewApp.published === false,
      };
    }
    if (plan?.legalGroupTarget) {
      return {
        mode: 'legal',
        route: plan.legalGroupTarget.next.pages[0]?.route || '/',
        isDraftHidden: plan.legalGroupTarget.next.published === false,
      };
    }
    if (plan?.studioLegalTarget) {
      return {
        mode: 'legal',
        route: plan.studioLegalTarget.next.route || '/policy',
      };
    }
    return { mode: 'home', route: '/' };
  }, [previewApp, plan]);

  if (!open) return null;

  const resetAll = () => {
    setRawJson('');
    setCommittedText('');
    setAttachedFiles({});
    setUploadedUrls({});
    setReviewTab('summary');
    setConfirmCommitOpen(false);
  };

  const applyNewJsonText = (text: string, droppedFiles: File[] = []) => {
    setRawJson(text);
    setCommittedText(text);
    setUploadedUrls({});

    const nextParsed = parseCmsImportJson(text, siteData);
    if (nextParsed.plan) {
      const nextIsUpdate = Boolean(
        nextParsed.plan.appTarget?.mode === 'update' ||
          nextParsed.plan.legalGroupTarget?.mode === 'update' ||
          nextParsed.plan.studioLegalTarget?.mode === 'update'
      );
      setReviewTab(nextIsUpdate ? 'diff' : 'summary');

      if (droppedFiles.length > 0 && nextParsed.plan.pendingAssets.length > 0) {
        const matched = matchFilesToAssetSlots(droppedFiles, nextParsed.plan.pendingAssets);
        setAttachedFiles(matched);
        const count = Object.keys(matched).length;
        if (count > 0) {
          onNotify(`Đã tự động ghép ${count} ảnh cục bộ từ thư mục/danh sách tệp.`);
        }
      } else {
        setAttachedFiles({});
      }
    } else {
      setAttachedFiles({});
    }
  };

  const handleFilesSelected = async (fileList: FileList | File[] | null) => {
    if (!fileList) return;
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const jsonFiles = files.filter((f) => f.name.toLowerCase().endsWith('.json'));
    const preferredJson =
      jsonFiles.find((f) => f.name.toLowerCase() === 'cms-import.json') ?? jsonFiles[0];

    if (preferredJson) {
      try {
        const text = await preferredJson.text();
        applyNewJsonText(text, files);
      } catch {
        onNotify(`Không thể đọc tệp "${preferredJson.name}".`, true);
      }
      return;
    }

    if (plan) {
      const slotDefs =
        plan.pendingAssets.length > 0
          ? plan.pendingAssets
          : plan.appTarget
            ? getAllSlotsForApp(plan.appTarget.next, [])
            : [];
      const matched = matchFilesToAssetSlots(files, slotDefs);
      const count = Object.keys(matched).length;
      if (count === 0) {
        onNotify(
          'Không tìm thấy file JSON hoặc ảnh khớp tên (ví dụ: icon.webp, cover.webp, preview.webp).',
          true
        );
        return;
      }
      setAttachedFiles((prev) => ({ ...prev, ...matched }));
      onNotify(`Đã ghép ${count} ảnh cục bộ.`);
      return;
    }

    onNotify('Vui lòng chọn file .json (hoặc chọn cả thư mục chứa cms-import.json + ảnh).', true);
  };

  const handleAssignSlotFile = (slot: AssetSlot, file: File | null) => {
    if (!file) return;
    setAttachedFiles((prev) => ({ ...prev, [slot]: file }));
    setUploadedUrls((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  };

  const resolveAndUploadPendingAssets = async (): Promise<Partial<Record<AssetSlot, string>>> => {
    if (!plan) return {};
    const resolved: Partial<Record<AssetSlot, string>> = { ...uploadedUrls };
    const slotDefs =
      plan.pendingAssets.length > 0
        ? plan.pendingAssets
        : plan.appTarget
          ? getAllSlotsForApp(plan.appTarget.next, [])
          : [];

    const slotsToUpload = slotDefs.filter((s) => attachedFiles[s.slot] && !resolved[s.slot]);
    if (slotsToUpload.length === 0) return resolved;

    if (!r2Status?.configured && !isLocalDemo) {
      throw new Error(
        'Kho ảnh R2 chưa sẵn sàng (chưa kết nối hoặc chưa đăng nhập Firebase). Hãy upload R2 trước hoặc dán sẵn URL https:// trong JSON.'
      );
    }

    setUploadingAssets(true);
    try {
      for (const pending of slotsToUpload) {
        const file = attachedFiles[pending.slot]!;
        if (r2Status?.configured) {
          const res = await uploadToR2(file, {
            folder: pending.r2Folder,
            filename: pending.suggestedR2Filename,
            overwrite: overwriteR2,
            optimizeWebP,
          });
          resolved[pending.slot] = res.url;
        } else if (isLocalDemo) {
          resolved[pending.slot] = await fileToDataUrl(file);
        }
      }
      setUploadedUrls(resolved);
      return resolved;
    } finally {
      setUploadingAssets(false);
    }
  };

  const buildFinalEntities = (resolvedAssetUrls: Partial<Record<AssetSlot, string>>) => {
    if (!plan) return {};
    let finalApp = plan.appTarget ? structuredClone(plan.appTarget.next) : undefined;
    if (finalApp) {
      if (resolvedAssetUrls.icon) finalApp.icon = resolvedAssetUrls.icon;
      if (resolvedAssetUrls.coverImage) finalApp.coverImage = resolvedAssetUrls.coverImage;
      if (resolvedAssetUrls.screenshot) finalApp.screenshot = resolvedAssetUrls.screenshot;
    }

    return {
      app: finalApp,
      legalGroup: plan.legalGroupTarget ? structuredClone(plan.legalGroupTarget.next) : undefined,
      studioLegalPage: plan.studioLegalTarget
        ? structuredClone(plan.studioLegalTarget.next)
        : undefined,
    };
  };

  const executeConfirmImport = async () => {
    if (!plan) return;
    setCommitting(true);
    try {
      const resolvedUrls = await resolveAndUploadPendingAssets();
      const entities = buildFinalEntities(resolvedUrls);
      await onCommitBundle(entities);
      setConfirmCommitOpen(false);
      resetAll();
      onClose();
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Không thể hoàn tất import JSON.',
        true
      );
    } finally {
      setCommitting(false);
    }
  };

  const handleFillIntoFormClick = async (kind: 'app' | 'app-legal' | 'studio-legal') => {
    if (!plan) return;
    try {
      const resolvedUrls = kind === 'app' ? await resolveAndUploadPendingAssets() : uploadedUrls;
      const entities = buildFinalEntities(resolvedUrls);
      if (kind === 'app' && entities.app && plan.appTarget) {
        onFillIntoForm({
          kind: 'app',
          app: entities.app,
          isNew: plan.appTarget.mode === 'create',
        });
      } else if (kind === 'app-legal' && entities.legalGroup && plan.legalGroupTarget) {
        onFillIntoForm({
          kind: 'app-legal',
          group: entities.legalGroup,
          isNew: plan.legalGroupTarget.mode === 'create',
        });
      } else if (kind === 'studio-legal' && entities.studioLegalPage && plan.studioLegalTarget) {
        onFillIntoForm({
          kind: 'studio-legal',
          page: entities.studioLegalPage,
          isNew: plan.studioLegalTarget.mode === 'create',
        });
      }
      resetAll();
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể nạp vào form.', true);
    }
  };

  const downloadTemplate = () => {
    const sample = buildSampleCmsBundle(
      siteData.settings.company.name,
      siteData.settings.company.email
    );
    const blob = new Blob([JSON.stringify(sample, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cms-import-template.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Đã tải file mẫu cms-import-template.json.');
  };

  const copyTemplate = () => {
    const sample = buildSampleCmsBundle(
      siteData.settings.company.name,
      siteData.settings.company.email
    );
    void navigator.clipboard?.writeText(JSON.stringify(sample, null, 2));
    onNotify('Đã sao chép mẫu JSON chuẩn vào clipboard.');
  };

  const pendingToUploadCount = Object.entries(attachedFiles).filter(
    ([slot, file]) => Boolean(file) && !uploadedUrls[slot as AssetSlot]
  ).length;

  const assetRows =
    plan?.appTarget
      ? getAllSlotsForApp(plan.appTarget.next, plan.pendingAssets)
      : [];

  const totalDiffBadge =
    (plan?.appTarget?.diff?.changedCount ?? 0) +
    (plan?.legalGroupTarget?.diff
      ? plan.legalGroupTarget.diff.addedPages +
        plan.legalGroupTarget.diff.removedPages +
        plan.legalGroupTarget.diff.modifiedPages
      : 0) +
    (plan?.studioLegalTarget?.diff?.hasChanges ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={() => {
        if (!committing && !uploadingAssets && !confirmCommitOpen) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import nhanh bằng JSON"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[92vh] rounded-2xl border border-line bg-paper shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-line flex flex-wrap items-center justify-between gap-3 shrink-0 bg-paper">
          <div className="flex items-center gap-3 min-w-0">
            <span className="p-2 rounded-xl bg-paper-2 border border-line text-accent shrink-0">
              <FileCode2 className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-serif text-2xl sm:text-3xl leading-none">
                Import nhanh bằng JSON
              </h3>
              <p className="text-xs text-muted mt-1">
                Kéo thả file <code className="font-mono text-ink">cms-import.json</code> hoặc cả thư mục Release (JSON + ảnh) để xem trước, so sánh Trước/Sau và xác nhận lưu.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {plan && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line text-xs hover:border-ink transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Chọn JSON khác
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={committing || uploadingAssets}
              className="p-2 rounded-full border border-line text-muted hover:text-ink hover:border-ink transition-colors disabled:opacity-40"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Hidden File Inputs */}
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              void handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={folderInputRef}
            type="file"
            multiple
            className="hidden"
            {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
            onChange={(e) => {
              void handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={imagesInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />

          {/* Stage 1: Input JSON */}
          {!plan && (
            <div className="space-y-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  void handleFilesSelected(e.dataTransfer.files);
                }}
                className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
                  dragging
                    ? 'border-accent bg-accent/5'
                    : 'border-line bg-paper-2/35 hover:border-ink/40'
                }`}
              >
                <Upload className="w-8 h-8 mx-auto text-muted mb-3" />
                <p className="text-sm font-medium">
                  Kéo thả file <code className="font-mono">.json</code> (hoặc chọn cả file JSON + file ảnh cùng lúc) vào đây
                </p>
                <p className="text-xs text-muted mt-1">
                  Hỗ trợ gói tổng hợp từ skill <code className="font-mono text-ink">master-dev-cms</code> (bao gồm App, Legal App và/hoặc Pháp lý Studio).
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-paper text-xs font-medium hover:bg-accent transition-colors"
                  >
                    <FolderOpen className="w-4 h-4" />
                    Chọn thư mục Release (JSON + Ảnh)
                  </button>
                  <button
                    type="button"
                    onClick={() => jsonInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line bg-paper text-xs hover:border-ink transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Chọn file .JSON
                  </button>
                  <button
                    type="button"
                    onClick={downloadTemplate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line bg-paper text-xs hover:border-ink transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Tải mẫu JSON chuẩn
                  </button>
                  <button
                    type="button"
                    onClick={copyTemplate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line bg-paper text-xs hover:border-ink transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    Copy mẫu JSON
                  </button>
                </div>
              </div>

              {parseError && (
                <div className="rounded-xl border border-accent bg-accent/5 p-3.5 text-sm text-accent flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{parseError}</span>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium uppercase tracking-wider text-muted">
                    Hoặc dán trực tiếp nội dung JSON
                  </label>
                </div>
                <textarea
                  rows={11}
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  placeholder={`{\n  "schemaVersion": 1,\n  "app": { ... },\n  "legalGroup": { ... }\n}`}
                  className="w-full rounded-xl border border-line bg-paper p-3.5 text-xs font-mono leading-relaxed focus:outline-none focus:border-ink"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!rawJson.trim()}
                    onClick={() => applyNewJsonText(rawJson)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-ink text-paper text-sm font-medium hover:bg-accent transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    Phân tích &amp; Xem trước
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stage 2: Review, Assets, Diff, Preview */}
          {plan && (
            <>
              {/* Entity Mode Badges */}
              <div className="rounded-xl border border-line bg-paper-2/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {plan.sourceProject && (
                    <span className="px-2.5 py-1 rounded-full border border-line bg-paper font-mono text-muted">
                      Project: {plan.sourceProject}
                    </span>
                  )}

                  {plan.appTarget && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium ${
                        plan.appTarget.mode === 'update'
                          ? 'bg-amber-500/12 border-amber-500/35 text-amber-900'
                          : 'bg-emerald-500/12 border-emerald-500/35 text-emerald-900'
                      }`}
                    >
                      {plan.appTarget.mode === 'update' ? 'CẬP NHẬT APP' : 'TẠO APP MỚI'}:{' '}
                      {plan.appTarget.next.name || plan.appTarget.next.id}
                    </span>
                  )}

                  {plan.legalGroupTarget && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium ${
                        plan.legalGroupTarget.mode === 'update'
                          ? 'bg-amber-500/12 border-amber-500/35 text-amber-900'
                          : 'bg-emerald-500/12 border-emerald-500/35 text-emerald-900'
                      }`}
                    >
                      {plan.legalGroupTarget.mode === 'update'
                        ? 'CẬP NHẬT LEGAL'
                        : 'TẠO LEGAL MỚI'}
                      : {plan.legalGroupTarget.next.appName} ({plan.legalGroupTarget.next.pages.length} trang)
                    </span>
                  )}

                  {plan.studioLegalTarget && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium ${
                        plan.studioLegalTarget.mode === 'update'
                          ? 'bg-amber-500/12 border-amber-500/35 text-amber-900'
                          : 'bg-emerald-500/12 border-emerald-500/35 text-emerald-900'
                      }`}
                    >
                      {plan.studioLegalTarget.mode === 'update'
                        ? 'CẬP NHẬT STUDIO LEGAL'
                        : 'TẠO STUDIO LEGAL'}
                      : {plan.studioLegalTarget.next.route}
                    </span>
                  )}
                </div>

                {validation?.isValid ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Sẵn sàng áp dụng
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                    <AlertTriangle className="w-4 h-4" />
                    Cần bổ sung ảnh / sửa lỗi trước khi lưu
                  </span>
                )}
              </div>

              {plan.warnings.length > 0 && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-950 space-y-1">
                  {plan.warnings.map((w, idx) => (
                    <p key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </p>
                  ))}
                </div>
              )}

              {/* Local Asset Resolver Card */}
              {plan.appTarget && (plan.pendingAssets.length > 0 || Object.keys(attachedFiles).length > 0) && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    void handleFilesSelected(e.dataTransfer.files);
                  }}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                    dragging
                      ? 'border-accent bg-accent/5'
                      : validation && validation.missingAssets.length > 0
                        ? 'border-accent/50 bg-accent/[0.03]'
                        : 'border-line bg-paper'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        <ImagePlus className="w-4 h-4 text-accent" />
                        Hình ảnh &amp; Assets từ máy ({plan.pendingAssets.length} mục tham chiếu cục bộ)
                      </h4>
                      {plan.assets?.localDirectory && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                          <span>Thư mục ảnh trên máy:</span>
                          <code className="rounded bg-paper-2 px-2 py-0.5 font-mono text-ink">
                            {plan.assets.localDirectory}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(plan.assets?.localDirectory ?? '');
                              onNotify('Đã copy đường dẫn thư mục ảnh.');
                            }}
                            className="inline-flex items-center gap-1 text-[11px] underline hover:text-ink"
                          >
                            <ClipboardCopy className="w-3 h-3" />
                            Copy đường dẫn
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => folderInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink text-paper text-xs hover:bg-accent transition-colors"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        Chọn thư mục ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() => imagesInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line text-xs hover:border-ink transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Chọn nhiều file ảnh
                      </button>
                      {pendingToUploadCount > 0 && (
                        <button
                          type="button"
                          disabled={uploadingAssets}
                          onClick={() =>
                            void resolveAndUploadPendingAssets()
                              .then(() => onNotify(`Đã upload ${pendingToUploadCount} ảnh lên R2.`))
                              .catch((err) =>
                                onNotify(
                                  err instanceof Error ? err.message : 'Upload R2 thất bại.',
                                  true
                                )
                              )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-ink text-xs font-medium hover:bg-ink hover:text-paper transition-colors disabled:opacity-40"
                        >
                          {uploadingAssets ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CloudUpload className="w-3.5 h-3.5" />
                          )}
                          Upload {pendingToUploadCount} ảnh lên R2 ngay
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {assetRows.map((row) => {
                      const remoteUrl = uploadedUrls[row.slot];
                      const existingUrl =
                        !remoteUrl &&
                        !plan.pendingAssets.some((p) => p.slot === row.slot) &&
                        plan.appTarget?.next[row.slot]
                          ? plan.appTarget.next[row.slot]
                          : '';
                      const localFile = attachedFiles[row.slot];
                      const thumbSrc = remoteUrl || objectUrls[row.slot] || existingUrl;
                      const isMissing = validation?.missingAssets.some((m) => m.slot === row.slot);

                      return (
                        <div
                          key={row.slot}
                          className={`rounded-xl border p-3 space-y-2.5 bg-paper ${
                            isMissing ? 'border-accent' : 'border-line'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium">{row.label}</span>
                            {remoteUrl ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 text-[10px] font-medium">
                                Đã lên R2
                              </span>
                            ) : localFile ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-800 text-[10px] font-medium">
                                Chờ upload khi Confirm
                              </span>
                            ) : existingUrl ? (
                              <span className="px-2 py-0.5 rounded-full bg-paper-2 text-muted text-[10px]">
                                URL sẵn sàng
                              </span>
                            ) : row.rawRef ? (
                              <span className="px-2 py-0.5 rounded-full bg-accent/12 text-accent text-[10px] font-medium">
                                Thiếu file
                              </span>
                            ) : (
                              <span className="text-[10px] text-muted">Không có</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5">
                            {thumbSrc ? (
                              <img
                                src={thumbSrc}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-lg object-cover border border-line bg-paper-2 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg border border-dashed border-line bg-paper-2/50 flex items-center justify-center text-[10px] text-muted shrink-0">
                                Ảnh
                              </div>
                            )}
                            <div className="min-w-0 flex-1 text-[11px]">
                              <p className="font-mono truncate text-ink">
                                {localFile?.name || row.expectedFilename}
                              </p>
                              <p className="text-muted truncate">
                                R2: {row.r2Folder}/{row.suggestedR2Filename}
                              </p>
                            </div>
                          </div>

                          <label className="inline-flex items-center gap-1.5 text-[11px] underline hover:text-ink cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                handleAssignSlotFile(row.slot, e.target.files?.[0] ?? null);
                                e.target.value = '';
                              }}
                            />
                            Chọn file thay thế từ máy
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-5 text-xs text-muted pt-1">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={optimizeWebP}
                        onChange={(e) => setOptimizeWebP(e.target.checked)}
                        className="accent-ink"
                      />
                      Tự động tối ưu sang WebP
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={overwriteR2}
                        onChange={(e) => setOverwriteR2(e.target.checked)}
                        className="accent-ink"
                      />
                      Ghi đè nếu trùng tên trên R2 (<code className="font-mono">{plan.appTarget.next.id || 'app'}</code>)
                    </label>
                  </div>
                </div>
              )}

              {validation && Object.keys(validation.errors).length > 0 && (
                <ValidationSummaryBanner errors={validation.errors} />
              )}

              {/* 3 Review Tabs */}
              <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
                <button
                  type="button"
                  onClick={() => setReviewTab('summary')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    reviewTab === 'summary'
                      ? 'bg-ink text-paper'
                      : 'border border-line text-muted hover:text-ink'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Kiểm tra &amp; Trường dữ liệu
                </button>

                <button
                  type="button"
                  onClick={() => setReviewTab('diff')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    reviewTab === 'diff'
                      ? 'bg-ink text-paper'
                      : 'border border-line text-muted hover:text-ink'
                  }`}
                >
                  <GitCompareArrows className="w-3.5 h-3.5" />
                  So sánh Trước / Sau
                  {hasAnyUpdate && (
                    <span className="px-1.5 py-0.2 rounded-full bg-paper-2 text-ink text-[10px]">
                      {totalDiffBadge}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setReviewTab('preview')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    reviewTab === 'preview'
                      ? 'bg-ink text-paper'
                      : 'border border-line text-muted hover:text-ink'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Xem trước trang thực tế
                </button>
              </div>

              {/* Tab 1: Summary */}
              {reviewTab === 'summary' && (
                <div className="space-y-5">
                  {previewApp && plan.appTarget && (
                    <div className="rounded-xl border border-line bg-paper p-4 sm:p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {previewApp.icon && (
                            <img
                              src={previewApp.icon}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-xl object-cover border border-line bg-paper-2"
                            />
                          )}
                          <div>
                            <h4 className="font-serif text-2xl">{previewApp.name}</h4>
                            <p className="text-xs text-muted font-mono">
                              id: {previewApp.id} · {previewApp.category} · {previewApp.platforms.join(', ')}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs px-2.5 py-1 rounded-full border border-line">
                          {plan.appTarget.mode === 'update' ? 'Cập nhật App' : 'App mới'}
                        </span>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-t border-line pt-3">
                        <div>
                          <dt className="text-muted">Tagline</dt>
                          <dd className="mt-0.5">{previewApp.tagline || '—'}</dd>
                        </div>
                        <div>
                          <dt className="text-muted">Version / Updated</dt>
                          <dd className="mt-0.5">
                            {previewApp.version || '—'} · {previewApp.updatedOn || '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted">Store URLs</dt>
                          <dd className="mt-0.5 truncate">
                            {[
                              previewApp.appStoreUrl ? 'App Store' : null,
                              previewApp.googlePlayUrl ? 'Google Play' : null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || 'Chưa gắn link Store'}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  )}

                  {plan.legalGroupTarget && (
                    <div className="rounded-xl border border-line bg-paper p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="font-serif text-2xl">
                            Bộ Legal: {plan.legalGroupTarget.next.appName}
                          </h4>
                          <p className="text-xs text-muted font-mono">
                            id: {plan.legalGroupTarget.next.id} · appId: {plan.legalGroupTarget.next.appId} · slug: /{plan.legalGroupTarget.next.slug}
                          </p>
                        </div>
                        <span className="text-xs px-2.5 py-1 rounded-full border border-line">
                          {plan.legalGroupTarget.next.pages.length} trang
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {plan.legalGroupTarget.next.pages.map((p) => (
                          <div key={p.route} className="rounded-lg border border-line bg-paper-2/35 p-3 text-xs space-y-1">
                            <p className="font-medium">{p.title} ({p.label})</p>
                            <p className="font-mono text-muted">{p.route}</p>
                            <p className="text-muted">
                              {p.document.sections.length} mục · Updated: {p.document.lastUpdated || p.document.effectiveDate || '—'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {plan.studioLegalTarget && (
                    <div className="rounded-xl border border-line bg-paper p-4 sm:p-5 space-y-2 text-xs">
                      <h4 className="font-serif text-2xl">
                        Studio Legal: {plan.studioLegalTarget.next.title}
                      </h4>
                      <p className="font-mono text-muted">
                        Route: {plan.studioLegalTarget.next.route} · {plan.studioLegalTarget.next.document.sections.length} mục nội dung
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Diff */}
              {reviewTab === 'diff' && (
                <DiffViewer
                  appDiff={plan.appTarget?.diff ?? null}
                  appName={plan.appTarget?.next.name}
                  legalGroupDiff={plan.legalGroupTarget?.diff ?? null}
                  legalGroupName={plan.legalGroupTarget?.next.appName}
                  studioLegalDiff={plan.studioLegalTarget?.diff ?? null}
                  studioPageTitle={plan.studioLegalTarget?.next.title}
                />
              )}

              {/* Tab 3: Real Page Preview */}
              {reviewTab === 'preview' && (
                <PreviewSurface
                  previewData={previewSiteData}
                  initialTarget={initialPreviewTarget}
                  heightClass="h-[58vh]"
                />
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {plan && (
          <div className="px-5 py-4 border-t border-line bg-paper flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={committing || uploadingAssets}
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
              >
                Hủy
              </button>

              {plan.appTarget && (
                <button
                  type="button"
                  disabled={committing || uploadingAssets}
                  onClick={() => void handleFillIntoFormClick('app')}
                  className="px-4 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  {plan.legalGroupTarget ? 'Điền App vào form sửa tiếp' : 'Điền vào form để sửa tiếp'}
                </button>
              )}

              {plan.legalGroupTarget && (
                <button
                  type="button"
                  disabled={committing || uploadingAssets}
                  onClick={() => void handleFillIntoFormClick('app-legal')}
                  className="px-4 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  {plan.appTarget ? 'Điền Legal vào form sửa tiếp' : 'Điền vào form để sửa tiếp'}
                </button>
              )}

              {plan.studioLegalTarget && (
                <button
                  type="button"
                  disabled={committing || uploadingAssets}
                  onClick={() => void handleFillIntoFormClick('studio-legal')}
                  className="px-4 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  Điền Studio Legal vào form sửa tiếp
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={!validation?.isValid || committing || uploadingAssets}
              onClick={() => setConfirmCommitOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-ink text-paper text-sm font-medium hover:bg-accent transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
            >
              {(committing || uploadingAssets) && <Loader2 className="w-4 h-4 animate-spin" />}
              {hasAnyUpdate ? 'Xác nhận cập nhật ngay' : 'Xác nhận tạo mới'}
            </button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmCommitOpen}
        title={hasAnyUpdate ? 'Xác nhận cập nhật dữ liệu từ JSON?' : 'Xác nhận tạo mới từ JSON?'}
        description={[
          pendingToUploadCount > 0
            ? `Hệ thống sẽ upload ${pendingToUploadCount} ảnh lên Cloudflare R2`
            : null,
          plan?.appTarget
            ? `${plan.appTarget.mode === 'update' ? 'Cập nhật App' : 'Tạo mới App'} "${plan.appTarget.next.name}"`
            : null,
          plan?.legalGroupTarget
            ? `${plan.legalGroupTarget.mode === 'update' ? 'Cập nhật Legal' : 'Tạo mới Legal'} "${plan.legalGroupTarget.next.appName}" (${plan.legalGroupTarget.next.pages.length} trang)`
            : null,
          plan?.studioLegalTarget
            ? `${plan.studioLegalTarget.mode === 'update' ? 'Cập nhật' : 'Tạo mới'} "${plan.studioLegalTarget.next.route}"`
            : null,
        ]
          .filter(Boolean)
          .join(' · ') + ' lên cơ sở dữ liệu live.'}
        confirmLabel={hasAnyUpdate ? 'Xác nhận cập nhật' : 'Xác nhận tạo mới'}
        loading={committing || uploadingAssets}
        onCancel={() => setConfirmCommitOpen(false)}
        onConfirm={() => void executeConfirmImport()}
      />
    </div>
  );
};
