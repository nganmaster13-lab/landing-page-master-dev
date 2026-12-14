import React, { useEffect, useState } from 'react';
import { Loader2, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { PageRoute, StoredAppProduct, StoredStudioLegalPage } from '../../types';
import { ConfirmDialog } from './ConfirmDialog';
import { isDeepEqualJson } from './dirtyUtils';
import { FieldError, ValidationSummaryBanner, inputBorderClass } from './FieldFeedback';
import { LegalDocumentEditor } from './LegalDocumentEditor';
import { createStarterDocument } from './markdownUtils';
import { validateStudioLegalPage, type ValidationErrors } from './validation';

interface StudioLegalManagerProps {
  pages: StoredStudioLegalPage[];
  apps: StoredAppProduct[];
  appLegalRoutes?: string[];
  defaultCompany: string;
  defaultContactEmail: string;
  onSavePage: (page: StoredStudioLegalPage) => Promise<void>;
  onDeletePage: (pageId: string) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  navigate: (route: PageRoute, anchor?: string) => void;
}

export const StudioLegalManager: React.FC<StudioLegalManagerProps> = ({
  pages,
  apps,
  appLegalRoutes = [],
  defaultCompany,
  defaultContactEmail,
  onSavePage,
  onDeletePage,
  onDirtyChange,
  onNotify,
  navigate,
}) => {
  const sorted = [...pages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id ?? '');
  const [baseline, setBaseline] = useState<StoredStudioLegalPage | null>(() =>
    sorted[0] ? structuredClone(sorted[0]) : null
  );
  const [draft, setDraft] = useState<StoredStudioLegalPage | null>(() =>
    sorted[0] ? structuredClone(sorted[0]) : null
  );
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [pendingSavePage, setPendingSavePage] = useState<StoredStudioLegalPage | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [pendingDiscardAction, setPendingDiscardAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    run: () => void;
  } | null>(null);

  const isDirty = Boolean(draft && baseline && !isDeepEqualJson(draft, baseline));

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);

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

  const getOtherRoutes = (currentId: string): string[] => [
    ...appLegalRoutes,
    ...pages.filter((p) => p.id !== currentId).map((p) => p.route),
  ];

  useEffect(() => {
    const found = sorted.find((p) => p.id === selectedId);
    if (found) {
      const cloned = structuredClone(found);
      setBaseline(cloned);
      setDraft(structuredClone(cloned));
      setErrors({});
      setSubmittedOnce(false);
    } else if (sorted[0]) {
      const cloned = structuredClone(sorted[0]);
      setSelectedId(sorted[0].id);
      setBaseline(cloned);
      setDraft(structuredClone(cloned));
      setErrors({});
      setSubmittedOnce(false);
    } else {
      setBaseline(null);
      setDraft(null);
      setErrors({});
      setSubmittedOnce(false);
    }
  }, [pages, selectedId]);

  const updateDraft = (next: StoredStudioLegalPage) => {
    setDraft(next);
    if (submittedOnce) {
      setErrors(
        validateStudioLegalPage(next, {
          otherRoutes: getOtherRoutes(next.id),
        })
      );
    }
  };

  const handleAddStudioPage = async () => {
    const slug = `legal-page-${pages.length + 1}`;
    const newPage: StoredStudioLegalPage = {
      id: slug,
      route: `/${slug}`,
      title: `Studio Legal Page ${pages.length + 1}`,
      label: `Legal Page ${pages.length + 1}`,
      showInFooter: true,
      order: pages.length,
      document: createStarterDocument(
        'policy',
        defaultCompany,
        slug,
        defaultCompany,
        defaultContactEmail
      ),
    };
    setSaving(true);
    try {
      await onSavePage(newPage);
      setSelectedId(newPage.id);
      setBaseline(structuredClone(newPage));
      setDraft(structuredClone(newPage));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (!draft || !isDirty) return;
    const trimmed = draft.route.trim().toLowerCase().replace(/\/+/g, '/');
    const withLeading = trimmed ? (trimmed.startsWith('/') ? trimmed : `/${trimmed}`) : '';
    const cleanRoute = withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : withLeading;
    const next: StoredStudioLegalPage = {
      ...draft,
      route: cleanRoute,
      linkedAppId: draft.linkedAppId?.trim() || undefined,
      linkedAppName: draft.linkedAppName?.trim() || undefined,
    };

    const nextErrors = validateStudioLegalPage(next, {
      otherRoutes: getOtherRoutes(next.id),
    });
    setSubmittedOnce(true);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      onNotify('Vui lòng kiểm tra các trường báo đỏ trước khi lưu.', true);
      return;
    }

    setPendingSavePage(next);
  };

  const executeConfirmedSave = async () => {
    if (!pendingSavePage) return;
    const target = pendingSavePage;
    setSaving(true);
    try {
      await onSavePage(target);
      setPendingSavePage(null);
      setBaseline(structuredClone(target));
      setDraft(structuredClone(target));
      setErrors({});
      setSubmittedOnce(false);
    } finally {
      setSaving(false);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await onDeletePage(draft.id);
      setConfirmDeleteOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)] gap-6 items-start">
      <div className="rounded-2xl border border-line bg-paper p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-medium text-sm">Trang pháp lý Studio ({sorted.length})</h2>
          <button
            type="button"
            onClick={() =>
              guardSwitch(
                'Bạn đang có thay đổi chưa lưu. Thêm trang mới sẽ bỏ các chỉnh sửa hiện tại.',
                () => void handleAddStudioPage()
              )
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-ink text-paper text-xs hover:bg-accent transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm trang
          </button>
        </div>

        <div className="space-y-2">
          {sorted.map((page) => {
            const active = draft?.id === page.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => {
                  if (draft?.id === page.id) return;
                  guardSwitch(
                    `Bạn đang có chỉnh sửa chưa lưu ở "${draft?.title ?? 'trang hiện tại'}". Nếu chuyển sang "${page.title}", thay đổi chưa lưu sẽ bị mất.`,
                    () => {
                      const cloned = structuredClone(page);
                      setSelectedId(page.id);
                      setBaseline(cloned);
                      setDraft(structuredClone(cloned));
                      setErrors({});
                      setSubmittedOnce(false);
                    }
                  );
                }}
                className={`w-full text-left rounded-xl border p-3 transition-colors ${
                  active ? 'border-ink bg-paper-2/70' : 'border-line bg-paper hover:border-ink/40'
                }`}
              >
                <p className="text-sm font-medium truncate">{page.title}</p>
                <p className="text-[11px] text-muted font-mono truncate mt-0.5">{page.route}</p>
                {page.linkedAppName && (
                  <p className="text-[11px] text-accent truncate mt-0.5">
                    Gắn với app: {page.linkedAppName}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-paper p-5 sm:p-7 space-y-6">
        {!draft ? (
          <div className="py-12 text-center text-sm text-muted">Chọn một trang để chỉnh sửa.</div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-accent font-medium">
                  Studio Legal Page
                </p>
                <h2 className="font-serif text-3xl mt-1">{draft.title}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!['policy', 'terms'].includes(draft.id) && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-line text-xs text-accent hover:border-accent transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa trang
                  </button>
                )}
                {isDirty && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingDiscardAction({
                        title: 'Hoàn tác thay đổi?',
                        description: 'Mọi chỉnh sửa chưa lưu trên trang này sẽ được khôi phục về bản đang lưu.',
                        confirmLabel: 'Hoàn tác',
                        run: () => {
                          if (!baseline) return;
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
                  {saving ? 'Đang lưu...' : 'Lưu trang pháp lý'}
                </button>
              </div>
            </div>

            <ValidationSummaryBanner errors={errors} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs text-muted">Gắn vào App ID (tùy chọn)</span>
                <input
                  type="text"
                  list="studio-linked-app-ids"
                  value={draft.linkedAppId ?? ''}
                  onChange={(e) => {
                    const val = e.target.value.toLowerCase().trim();
                    const matchedApp = apps.find((a) => a.id === val);
                    updateDraft({
                      ...draft,
                      linkedAppId: val || undefined,
                      linkedAppName: matchedApp?.name ?? draft.linkedAppName,
                    });
                  }}
                  placeholder="reports-unfollowers-followers"
                  className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(errors.linkedAppId))}`}
                />
                <datalist id="studio-linked-app-ids">
                  {apps.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </datalist>
                <FieldError message={errors.linkedAppId} />
              </label>

              <label className="block">
                <span className="text-xs text-muted">Tên App gắn kèm</span>
                <input
                  type="text"
                  value={draft.linkedAppName ?? ''}
                  onChange={(e) =>
                    updateDraft({ ...draft, linkedAppName: e.target.value || undefined })
                  }
                  placeholder="Reports Unfollowers Followers"
                  className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm focus:outline-none focus:border-ink"
                />
              </label>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showInFooter !== false}
                    onChange={(e) => updateDraft({ ...draft, showInFooter: e.target.checked })}
                    className="accent-ink"
                  />
                  Hiển thị trong Footer
                </label>
              </div>
            </div>

            <LegalDocumentEditor
              title={draft.title}
              label={draft.label}
              route={draft.route}
              document={draft.document}
              errors={errors}
              onChangeMeta={(patch) => updateDraft({ ...draft, ...patch })}
              onChangeDocument={(document) => updateDraft({ ...draft, document })}
              onNotify={onNotify}
              navigate={navigate}
            />
          </>
        )}
      </div>
      <ConfirmDialog
        open={Boolean(pendingSavePage)}
        title="Lưu trang pháp lý?"
        description={`Xác nhận cập nhật trang "${pendingSavePage?.title ?? ''}" (${pendingSavePage?.route ?? ''}) lên cơ sở dữ liệu live.`}
        confirmLabel="Xác nhận lưu"
        loading={saving}
        onCancel={() => setPendingSavePage(null)}
        onConfirm={() => void executeConfirmedSave()}
      />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Xóa trang pháp lý?"
        description={`Trang "${draft?.title ?? ''}" (${draft?.route ?? ''}) sẽ bị xóa khỏi website.`}
        confirmLabel="Xóa trang"
        variant="danger"
        loading={saving}
        onCancel={() => setConfirmDeleteOpen(false)}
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
    </div>
  );
};
