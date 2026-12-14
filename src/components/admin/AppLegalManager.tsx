import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, FileCode2, Loader2, Plus, RotateCcw, Save, Search, Trash2, X } from 'lucide-react';
import type {
  PageRoute,
  SiteData,
  StoredAppDocumentPage,
  StoredAppLegalGroup,
  StoredAppProduct,
} from '../../types';
import { ConfirmDialog } from './ConfirmDialog';
import { isDeepEqualJson } from './dirtyUtils';
import { FieldError, ValidationSummaryBanner, inputBorderClass } from './FieldFeedback';
import { buildPreviewSiteData } from './jsonImport';
import { LegalDocumentEditor } from './LegalDocumentEditor';
import { LivePreviewModal } from './LivePreviewModal';
import {
  createStarterDocument,
  createStarterLegalGroup,
  slugify,
  type StarterPageKind,
} from './markdownUtils';
import {
  validateAppLegalGroup,
  validateSlug,
  type ValidationErrors,
} from './validation';

interface AppLegalManagerProps {
  siteData: SiteData;
  groups: StoredAppLegalGroup[];
  apps: StoredAppProduct[];
  studioRoutes?: string[];
  defaultCompany: string;
  defaultContactEmail: string;
  requestedAppForWizard?: StoredAppProduct | null;
  onClearRequestedApp?: () => void;
  externalDraft?: { group: StoredAppLegalGroup; isNew: boolean; token: number } | null;
  onClearExternalDraft?: () => void;
  onOpenJsonImport?: () => void;
  onSaveGroup: (group: StoredAppLegalGroup) => Promise<void>;
  onDeleteGroup: (groupId: string) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  navigate: (route: PageRoute, anchor?: string) => void;
}

export const AppLegalManager: React.FC<AppLegalManagerProps> = ({
  siteData,
  groups,
  apps,
  studioRoutes = [],
  defaultCompany,
  defaultContactEmail,
  requestedAppForWizard,
  onClearRequestedApp,
  externalDraft,
  onClearExternalDraft,
  onOpenJsonImport,
  onSaveGroup,
  onDeleteGroup,
  onDirtyChange,
  onNotify,
  navigate,
}) => {
  const skipNextSyncRef = useRef(false);
  const sortedGroups = [...groups].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [search, setSearch] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(sortedGroups[0]?.id ?? '');
  const [isNewGroup, setIsNewGroup] = useState(false);
  const [baselineGroup, setBaselineGroup] = useState<StoredAppLegalGroup | null>(() =>
    sortedGroups[0] ? structuredClone(sortedGroups[0]) : null
  );
  const [draftGroup, setDraftGroup] = useState<StoredAppLegalGroup | null>(() =>
    sortedGroups[0] ? structuredClone(sortedGroups[0]) : null
  );
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [pendingSaveGroup, setPendingSaveGroup] = useState<StoredAppLegalGroup | null>(null);
  const [confirmDeleteGroupOpen, setConfirmDeleteGroupOpen] = useState(false);
  const [confirmDeletePageOpen, setConfirmDeletePageOpen] = useState(false);
  const [pendingDiscardAction, setPendingDiscardAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    run: () => void;
  } | null>(null);

  const isDirty = Boolean(
    draftGroup &&
      (isNewGroup || (baselineGroup && !isDeepEqualJson(draftGroup, baselineGroup)))
  );

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

  // Wizard state
  const [wizAppName, setWizAppName] = useState('');
  const [wizAppId, setWizAppId] = useState('');
  const [wizSlug, setWizSlug] = useState('');
  const [wizKinds, setWizKinds] = useState<StarterPageKind[]>(['policy', 'terms', 'support']);
  const [wizErrors, setWizErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (!externalDraft) return;
    if (externalDraft.isNew) {
      setIsNewGroup(true);
      setSelectedGroupId('__new__');
      setBaselineGroup(null);
      setDraftGroup(structuredClone(externalDraft.group));
    } else {
      const existing = groups.find((g) => g.id === externalDraft.group.id) ?? null;
      skipNextSyncRef.current = true;
      setIsNewGroup(false);
      setSelectedGroupId(externalDraft.group.id);
      setBaselineGroup(existing ? structuredClone(existing) : null);
      setDraftGroup(structuredClone(externalDraft.group));
    }
    setActivePageIndex(0);
    setErrors({});
    setSubmittedOnce(false);
    onClearExternalDraft?.();
  }, [externalDraft, groups, onClearExternalDraft]);

  useEffect(() => {
    if (!requestedAppForWizard) return;
    const existing = groups.find((g) => g.appId === requestedAppForWizard.id);
    if (existing) {
      const cloned = structuredClone(existing);
      setIsNewGroup(false);
      setSelectedGroupId(existing.id);
      setBaselineGroup(cloned);
      setDraftGroup(structuredClone(cloned));
      setActivePageIndex(0);
    } else {
      setWizAppName(requestedAppForWizard.name);
      setWizAppId(requestedAppForWizard.id);
      setWizSlug(slugify(requestedAppForWizard.id || requestedAppForWizard.name));
      setWizKinds(['policy', 'terms', 'support']);
      setWizErrors({});
      setWizardOpen(true);
    }
    onClearRequestedApp?.();
  }, [requestedAppForWizard, groups, onClearRequestedApp]);

  useEffect(() => {
    if (isNewGroup) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    const found = sortedGroups.find((g) => g.id === selectedGroupId);
    if (found) {
      const cloned = structuredClone(found);
      setBaselineGroup(cloned);
      setDraftGroup(structuredClone(cloned));
      setActivePageIndex((prev) => (prev < found.pages.length ? prev : 0));
      setErrors({});
      setSubmittedOnce(false);
    } else if (sortedGroups[0]) {
      const cloned = structuredClone(sortedGroups[0]);
      setSelectedGroupId(sortedGroups[0].id);
      setBaselineGroup(cloned);
      setDraftGroup(structuredClone(cloned));
      setActivePageIndex(0);
      setErrors({});
      setSubmittedOnce(false);
    } else {
      setBaselineGroup(null);
      setDraftGroup(null);
      setErrors({});
      setSubmittedOnce(false);
    }
  }, [groups, selectedGroupId, isNewGroup]);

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

  const getOtherGroupRoutes = (currentId: string): string[] => [
    ...studioRoutes,
    ...groups.filter((g) => g.id !== currentId).flatMap((g) => g.pages.map((p) => p.route)),
  ];

  const updateDraftGroup = (next: StoredAppLegalGroup) => {
    setDraftGroup(next);
    if (submittedOnce) {
      setErrors(
        validateAppLegalGroup(next, {
          otherGroupRoutes: getOtherGroupRoutes(next.id),
        })
      );
    }
  };

  const selectGroup = (group: StoredAppLegalGroup) => {
    if (!isNewGroup && draftGroup?.id === group.id) return;
    guardSwitch(
      `Bạn đang có chỉnh sửa chưa lưu ở "${draftGroup?.appName ?? 'bộ Legal hiện tại'}". Nếu chuyển sang "${group.appName}", thay đổi chưa lưu sẽ bị mất.`,
      () => {
        const cloned = structuredClone(group);
        setIsNewGroup(false);
        setSelectedGroupId(group.id);
        setBaselineGroup(cloned);
        setDraftGroup(structuredClone(cloned));
        setActivePageIndex(0);
        setErrors({});
        setSubmittedOnce(false);
      }
    );
  };

  const filteredGroups = sortedGroups.filter(
    (g) =>
      g.appName.toLowerCase().includes(search.toLowerCase()) ||
      g.slug.toLowerCase().includes(search.toLowerCase())
  );

  const activePage = draftGroup?.pages[activePageIndex] ?? null;

  const updateActivePage = (patch: Partial<StoredAppDocumentPage>) => {
    if (!draftGroup || !activePage) return;
    const nextPages = [...draftGroup.pages];
    nextPages[activePageIndex] = { ...activePage, ...patch };
    updateDraftGroup({ ...draftGroup, pages: nextPages });
  };

  const addCustomPage = () => {
    if (!draftGroup) return;
    const slug = slugify(draftGroup.slug || draftGroup.appName);
    const num = draftGroup.pages.length + 1;
    const pageId = `custom-${num}`;
    const newPage: StoredAppDocumentPage = {
      id: pageId,
      label: `Page ${num}`,
      title: `Additional Page ${num}`,
      route: `/${slug}/${pageId}`,
      document: createStarterDocument(
        'support',
        draftGroup.appName,
        slug,
        defaultCompany,
        defaultContactEmail
      ),
    };
    const nextPages = [...draftGroup.pages, newPage];
    updateDraftGroup({ ...draftGroup, pages: nextPages });
    setActivePageIndex(nextPages.length - 1);
  };

  const executeDeleteActivePage = () => {
    if (!draftGroup || draftGroup.pages.length <= 1) return;
    const nextPages = draftGroup.pages.filter((_, idx) => idx !== activePageIndex);
    updateDraftGroup({ ...draftGroup, pages: nextPages });
    setActivePageIndex(Math.max(0, activePageIndex - 1));
    setConfirmDeletePageOpen(false);
  };

  const handleSaveClick = () => {
    if (!draftGroup || !isDirty) return;
    const cleanSlug = draftGroup.slug.trim().toLowerCase();
    const normalizedPages = draftGroup.pages.map((page) => {
      const trimmed = page.route.trim().toLowerCase().replace(/\/+/g, '/');
      const withLeading = trimmed ? (trimmed.startsWith('/') ? trimmed : `/${trimmed}`) : '';
      const cleanRoute = withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : withLeading;
      return {
        ...page,
        route: cleanRoute,
      };
    });
    const normalizedGroup: StoredAppLegalGroup = {
      ...draftGroup,
      slug: cleanSlug,
      pages: normalizedPages,
    };

    const nextErrors = validateAppLegalGroup(normalizedGroup, {
      otherGroupRoutes: getOtherGroupRoutes(normalizedGroup.id),
    });
    setSubmittedOnce(true);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const activePrefix = `pages.${activePageIndex}.`;
      const activeHasErr = Object.keys(nextErrors).some((k) => k.startsWith(activePrefix));
      if (!activeHasErr) {
        const firstErrTab = normalizedGroup.pages.findIndex((_, idx) =>
          Object.keys(nextErrors).some((k) => k.startsWith(`pages.${idx}.`))
        );
        if (firstErrTab >= 0) setActivePageIndex(firstErrTab);
      }
      onNotify('Vui lòng kiểm tra các trường báo đỏ trước khi lưu.', true);
      return;
    }

    setPendingSaveGroup(normalizedGroup);
  };

  const executeConfirmedSave = async () => {
    if (!pendingSaveGroup) return;
    const target = pendingSaveGroup;
    setSaving(true);
    try {
      await onSaveGroup(target);
      setPendingSaveGroup(null);
      setIsNewGroup(false);
      setSelectedGroupId(target.id);
      setBaselineGroup(structuredClone(target));
      setDraftGroup(structuredClone(target));
      setErrors({});
      setSubmittedOnce(false);
    } finally {
      setSaving(false);
    }
  };

  const executeConfirmedDeleteGroup = async () => {
    if (!draftGroup) return;
    setSaving(true);
    try {
      await onDeleteGroup(draftGroup.id);
      setConfirmDeleteGroupOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateWizardGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = wizAppName.trim();
    const cleanSlug = (wizSlug || slugify(cleanName)).trim().toLowerCase();
    const cleanId = (wizAppId || cleanSlug).trim().toLowerCase();

    const nextWizErrors: ValidationErrors = {};
    if (!cleanName) nextWizErrors.wizAppName = 'Tên App không được để trống.';
    const slugErr = validateSlug(cleanSlug, { required: true, disallowReserved: true });
    if (slugErr) nextWizErrors.wizSlug = slugErr;
    const idErr = validateSlug(cleanId, { required: true });
    if (idErr) nextWizErrors.wizAppId = idErr;
    if (groups.some((g) => g.id === cleanId || g.slug === cleanSlug)) {
      nextWizErrors.wizSlug = `App Legal với ID "${cleanId}" hoặc slug "${cleanSlug}" đã tồn tại.`;
    }
    if (wizKinds.length === 0) {
      nextWizErrors.wizKinds = 'Hãy chọn ít nhất 1 loại trang khởi tạo.';
    }

    setWizErrors(nextWizErrors);
    if (Object.keys(nextWizErrors).length > 0) return;

    const newGroup = createStarterLegalGroup({
      appId: cleanId,
      appName: cleanName,
      slug: cleanSlug,
      company: defaultCompany,
      contactEmail: defaultContactEmail,
      order: groups.length,
      pageKinds: wizKinds,
    });

    setSaving(true);
    try {
      await onSaveGroup(newGroup);
      setSelectedGroupId(newGroup.id);
      setBaselineGroup(structuredClone(newGroup));
      setDraftGroup(structuredClone(newGroup));
      setActivePageIndex(0);
      setWizardOpen(false);
      setWizErrors({});
    } finally {
      setSaving(false);
    }
  };

  const toggleWizKind = (kind: StarterPageKind) => {
    setWizKinds((prev) =>
      prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind]
    );
  };

  const previewData = useMemo(
    () =>
      buildPreviewSiteData(siteData, {
        legalGroup: draftGroup,
        forcePublishPreviewTargets: true,
      }),
    [siteData, draftGroup]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)] gap-6 items-start">
      {/* Left sidebar */}
      <div className="rounded-2xl border border-line bg-paper p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium text-sm">Legal theo App ({sortedGroups.length})</h2>
          <div className="flex items-center gap-1.5">
            {onOpenJsonImport && (
              <button
                type="button"
                onClick={onOpenJsonImport}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-line text-xs hover:border-ink transition-colors"
                title="Tạo hoặc cập nhật bộ Legal bằng JSON"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                JSON
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                guardSwitch(
                  'Bạn đang có thay đổi chưa lưu. Tạo Legal App mới sẽ mở form mới và bỏ các thay đổi chưa lưu.',
                  () => {
                    setWizAppName('');
                    setWizAppId('');
                    setWizSlug('');
                    setWizKinds(['policy', 'terms', 'support']);
                    setWizErrors({});
                    setWizardOpen(true);
                  }
                );
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ink text-paper text-xs hover:bg-accent transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm Legal App
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm app hoặc slug..."
            className="w-full rounded-lg border border-line bg-paper pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-ink"
          />
        </div>

        <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
          {filteredGroups.map((group) => {
            const active = draftGroup?.id === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => selectGroup(group)}
                className={`w-full text-left rounded-xl border p-3 transition-colors ${
                  active ? 'border-ink bg-paper-2/70' : 'border-line bg-paper hover:border-ink/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium truncate">{group.appName}</span>
                  <span className="text-[11px] text-muted shrink-0">
                    {group.pages.length} trang
                  </span>
                </div>
                <p className="text-[11px] text-muted font-mono truncate mt-0.5">
                  /{group.slug}/* · {group.published === false ? 'Ẩn' : 'Công khai'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main editor */}
      <div className="rounded-2xl border border-line bg-paper p-5 sm:p-7 space-y-6">
        {!draftGroup ? (
          <div className="py-12 text-center text-sm text-muted">
            Chọn một app ở cột trái hoặc nhấn &ldquo;+ Thêm Legal App&rdquo; để tạo bộ tài liệu pháp lý mới.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-accent font-medium">
                  App Legal Group
                </p>
                <h2 className="font-serif text-3xl mt-1">{draftGroup.appName}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs hover:border-ink transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Xem trước toàn trang
                </button>
                {!isNewGroup && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteGroupOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs text-accent hover:border-accent transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa bộ Legal
                  </button>
                )}
                {isDirty && !isNewGroup && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingDiscardAction({
                        title: 'Hoàn tác thay đổi?',
                        description: 'Mọi chỉnh sửa chưa lưu trên bộ Legal này sẽ được khôi phục về bản đang lưu.',
                        confirmLabel: 'Hoàn tác',
                        run: () => {
                          if (!baselineGroup) return;
                          setDraftGroup(structuredClone(baselineGroup));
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
                  type="button"
                  disabled={saving || !isDirty}
                  title={!isDirty ? 'Chưa có thay đổi nào để lưu' : undefined}
                  onClick={handleSaveClick}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-ink text-paper text-sm font-medium hover:bg-accent transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-ink"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {saving ? 'Đang lưu...' : 'Lưu bộ Legal'}
                </button>
              </div>
            </div>

            <ValidationSummaryBanner errors={errors} />

            {/* Group metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs text-muted">Tên App hiển thị *</span>
                <input
                  type="text"
                  value={draftGroup.appName}
                  onChange={(e) => updateDraftGroup({ ...draftGroup, appName: e.target.value })}
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(errors.appName))}`}
                />
                <FieldError message={errors.appName} />
              </label>

              <label className="block">
                <span className="text-xs text-muted">Liên kết App ID *</span>
                <input
                  type="text"
                  list="existing-app-ids"
                  value={draftGroup.appId}
                  onChange={(e) =>
                    updateDraftGroup({ ...draftGroup, appId: e.target.value.toLowerCase().trim() })
                  }
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors.appId))}`}
                />
                <datalist id="existing-app-ids">
                  {apps.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </datalist>
                <FieldError message={errors.appId} />
              </label>

              <label className="block">
                <span className="text-xs text-muted">Slug URL chính *</span>
                <input
                  type="text"
                  value={draftGroup.slug}
                  onChange={(e) =>
                    updateDraftGroup({ ...draftGroup, slug: e.target.value.toLowerCase().trim() })
                  }
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors.slug))}`}
                />
                <FieldError message={errors.slug} />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs text-muted">
                  Route Aliases (phân cách bằng dấu phẩy, ví dụ: /conduit-bend)
                </span>
                <input
                  type="text"
                  value={(draftGroup.routeAliases ?? []).join(', ')}
                  onChange={(e) =>
                    updateDraftGroup({
                      ...draftGroup,
                      routeAliases: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="/old-slug"
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors.routeAliases))}`}
                />
                <FieldError message={errors.routeAliases} />
              </label>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftGroup.published !== false}
                    onChange={(e) =>
                      updateDraftGroup({ ...draftGroup, published: e.target.checked })
                    }
                    className="accent-ink"
                  />
                  Công khai các trang Legal này
                </label>
              </div>
            </div>

            {/* Page tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
              <div className="flex flex-wrap items-center gap-1.5">
                {draftGroup.pages.map((page, idx) => {
                  const tabHasErr = Object.keys(errors).some((k) => k.startsWith(`pages.${idx}.`));
                  return (
                    <button
                      key={`${page.id}-${idx}`}
                      type="button"
                      onClick={() => setActivePageIndex(idx)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        idx === activePageIndex
                          ? 'bg-ink text-paper'
                          : tabHasErr
                            ? 'border border-accent text-accent'
                            : 'border border-line text-muted hover:border-ink hover:text-ink'
                      }`}
                    >
                      {page.label || page.title}
                      {tabHasErr && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            idx === activePageIndex ? 'bg-accent' : 'bg-accent'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={addCustomPage}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-line text-xs text-muted hover:text-ink hover:border-ink"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm trang
                </button>
              </div>

              {draftGroup.pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => setConfirmDeletePageOpen(true)}
                  className="inline-flex items-center gap-1 text-xs text-muted hover:text-accent"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa trang đang chọn
                </button>
              )}
            </div>

            {activePage && (
              <LegalDocumentEditor
                title={activePage.title}
                label={activePage.label}
                route={activePage.route}
                eyebrow={draftGroup.appName}
                document={activePage.document}
                hideInDirectory={activePage.hideInDirectory}
                showHideInDirectory
                errors={errors}
                errorPrefix={`pages.${activePageIndex}.`}
                onChangeMeta={(patch) => updateActivePage(patch)}
                onChangeDocument={(document) => updateActivePage({ document })}
                onNotify={onNotify}
                navigate={navigate}
              />
            )}
          </>
        )}
      </div>

      {/* Wizard modal */}
      {wizardOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4"
          onClick={() => setWizardOpen(false)}
        >
          <form
            noValidate
            onSubmit={handleCreateWizardGroup}
            onClick={(e) => e.stopPropagation()}
            className="bg-paper rounded-2xl border border-line w-full max-w-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-3xl">Thêm Legal cho App mới</h3>
              <button
                type="button"
                onClick={() => setWizardOpen(false)}
                className="p-1.5 text-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {apps.length > 0 && (
              <label className="block">
                <span className="text-xs text-muted">Chọn nhanh từ danh sách App (tùy chọn)</span>
                <select
                  value=""
                  onChange={(e) => {
                    const app = apps.find((a) => a.id === e.target.value);
                    if (app) {
                      setWizAppName(app.name);
                      setWizAppId(app.id);
                      setWizSlug(slugify(app.id));
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm focus:outline-none focus:border-ink"
                >
                  <option value="">-- Nhập thủ công hoặc chọn App có sẵn --</option>
                  {apps.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.name} ({app.id})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block">
              <span className="text-xs font-medium text-muted">Tên App *</span>
              <input
                type="text"
                value={wizAppName}
                onChange={(e) => {
                  const name = e.target.value;
                  setWizAppName(name);
                  if (!wizAppId) setWizSlug(slugify(name));
                }}
                placeholder="Ví dụ: Focus Timer"
                className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(wizErrors.wizAppName))}`}
              />
              <FieldError message={wizErrors.wizAppName} />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-muted">Slug URL *</span>
                <input
                  type="text"
                  value={wizSlug}
                  onChange={(e) => setWizSlug(e.target.value.toLowerCase().trim())}
                  placeholder="focus-timer"
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(wizErrors.wizSlug))}`}
                />
                <FieldError message={wizErrors.wizSlug} />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-muted">App ID (slug hoặc id)</span>
                <input
                  type="text"
                  value={wizAppId}
                  onChange={(e) => setWizAppId(e.target.value.toLowerCase().trim())}
                  placeholder={wizSlug || 'focus-timer'}
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(wizErrors.wizAppId))}`}
                />
                <FieldError message={wizErrors.wizAppId} />
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-muted block">
                Các trang khởi tạo mẫu
              </span>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {(
                  [
                    { id: 'policy', label: 'Privacy Policy (/policy)' },
                    { id: 'terms', label: 'Terms of Use (/terms)' },
                    { id: 'support', label: 'Support (/support)' },
                    { id: 'overview', label: 'Overview (/<slug>)' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-line p-2.5 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={wizKinds.includes(item.id)}
                      onChange={() => toggleWizKind(item.id)}
                      className="accent-ink"
                    />
                    <span className="text-xs">{item.label}</span>
                  </label>
                ))}
              </div>
              <FieldError message={wizErrors.wizKinds} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setWizardOpen(false)}
                className="px-4 py-2 rounded-full border border-line text-sm hover:border-ink"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors disabled:opacity-50"
              >
                {saving ? 'Đang tạo...' : 'Tạo bộ Legal'}
              </button>
            </div>
          </form>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingSaveGroup)}
        title="Lưu bộ Legal?"
        description={`Xác nhận cập nhật ${pendingSaveGroup?.pages.length ?? 0} trang Legal của "${pendingSaveGroup?.appName ?? ''}" lên cơ sở dữ liệu live.`}
        confirmLabel="Xác nhận lưu"
        loading={saving}
        onCancel={() => setPendingSaveGroup(null)}
        onConfirm={() => void executeConfirmedSave()}
      />

      <ConfirmDialog
        open={confirmDeleteGroupOpen}
        title="Xóa toàn bộ bộ Legal?"
        description={`Bộ Legal của "${draftGroup?.appName ?? ''}" (${draftGroup?.pages.length ?? 0} trang) sẽ bị xóa vĩnh viễn.`}
        confirmLabel="Xóa bộ Legal"
        variant="danger"
        loading={saving}
        onCancel={() => setConfirmDeleteGroupOpen(false)}
        onConfirm={() => void executeConfirmedDeleteGroup()}
      />

      <ConfirmDialog
        open={confirmDeletePageOpen}
        title="Xóa trang đang chọn?"
        description={`Trang "${activePage?.title ?? ''}" (${activePage?.route ?? ''}) sẽ bị gỡ khỏi bộ Legal này.`}
        confirmLabel="Xóa trang"
        variant="danger"
        onCancel={() => setConfirmDeletePageOpen(false)}
        onConfirm={executeDeleteActivePage}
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

      {draftGroup && (
        <LivePreviewModal
          open={previewOpen}
          title={`Xem trước trang Legal: ${draftGroup.appName}`}
          previewData={previewData}
          initialTarget={{
            mode: 'legal',
            appId: draftGroup.appId,
            route: activePage?.route || draftGroup.pages[0]?.route || '/policy',
            isDraftHidden: draftGroup.published === false,
          }}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
};
