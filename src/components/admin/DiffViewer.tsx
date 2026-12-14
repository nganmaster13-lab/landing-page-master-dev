import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type {
  AppDiffResult,
  DiffLine,
  DiffStatus,
  FieldDiffItem,
  LegalDocumentDiffResult,
  LegalGroupDiffResult,
  PageDiffItem,
  SectionDiffItem,
  StudioLegalDiffResult,
} from './diffUtils';

interface DiffViewerProps {
  appDiff?: AppDiffResult | null;
  legalGroupDiff?: LegalGroupDiffResult | null;
  studioLegalDiff?: StudioLegalDiffResult | null;
  appName?: string;
  legalGroupName?: string;
  studioPageTitle?: string;
}

const STATUS_BADGE: Record<DiffStatus, { label: string; cls: string }> = {
  added: {
    label: 'THÊM MỚI',
    cls: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/30',
  },
  removed: {
    label: 'XÓA BỎ',
    cls: 'bg-red-500/12 text-red-700 border-red-500/30',
  },
  modified: {
    label: 'THAY ĐỔI',
    cls: 'bg-amber-500/15 text-amber-800 border-amber-500/35',
  },
  unchanged: {
    label: 'KHÔNG ĐỔI',
    cls: 'bg-paper-2 text-muted border-line',
  },
};

function LineDiffBlock({ lines }: { lines: DiffLine[] }) {
  return (
    <div className="rounded-lg border border-line bg-paper overflow-x-auto font-mono text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const rowCls =
          line.type === 'added'
            ? 'bg-emerald-500/10 text-emerald-900'
            : line.type === 'removed'
              ? 'bg-red-500/10 text-red-900'
              : 'text-muted';
        const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
        return (
          <div key={idx} className={`px-3 py-0.5 whitespace-pre-wrap break-words flex gap-2 ${rowCls}`}>
            <span className="select-none shrink-0 w-3 opacity-70">{prefix}</span>
            <span className="min-w-0 flex-1">{line.text || '\u00A0'}</span>
          </div>
        );
      })}
    </div>
  );
}

function renderScalarValue(item: FieldDiffItem, side: 'before' | 'after') {
  const val = side === 'before' ? item.before : item.after;

  if (item.kind === 'boolean') {
    const flag = Boolean(val);
    return (
      <span
        className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
          flag ? 'bg-ink/8 text-ink' : 'bg-paper-2 text-muted'
        }`}
      >
        {flag ? 'Bật (true)' : 'Tắt (false)'}
      </span>
    );
  }

  if (item.kind === 'color') {
    const hex = typeof val === 'string' && val ? val : '—';
    return (
      <span className="inline-flex items-center gap-2 font-mono text-xs">
        {hex !== '—' && (
          <span
            className="w-4 h-4 rounded border border-line shrink-0"
            style={{ backgroundColor: hex }}
          />
        )}
        <span>{hex}</span>
      </span>
    );
  }

  if (item.kind === 'image') {
    const src = typeof val === 'string' ? val : '';
    if (!src) return <span className="text-xs text-muted italic">Trống</span>;
    return (
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          className="w-12 h-12 rounded-lg object-cover border border-line bg-paper-2 shrink-0"
        />
        <span className="text-[11px] font-mono break-all text-muted">{src}</span>
      </div>
    );
  }

  if (item.kind === 'list') {
    const arr = Array.isArray(val) ? (val as string[]) : [];
    const addedSet = new Set(item.listAdded ?? []);
    const removedSet = new Set(item.listRemoved ?? []);
    if (arr.length === 0) return <span className="text-xs text-muted italic">Trống</span>;
    return (
      <ul className="space-y-1 text-xs">
        {arr.map((entry, idx) => {
          const isRemoved = side === 'before' && removedSet.has(entry);
          const isAdded = side === 'after' && addedSet.has(entry);
          return (
            <li
              key={`${entry}-${idx}`}
              className={`rounded px-2 py-1 ${
                isRemoved
                  ? 'bg-red-500/12 text-red-900 line-through'
                  : isAdded
                    ? 'bg-emerald-500/12 text-emerald-900 font-medium'
                    : ''
              }`}
            >
              {isAdded ? '+ ' : isRemoved ? '- ' : '• '}
              {entry}
            </li>
          );
        })}
      </ul>
    );
  }

  if (val === undefined || val === null || val === '') {
    return <span className="text-xs text-muted italic">Trống</span>;
  }

  return <span className="text-xs break-words whitespace-pre-wrap">{String(val)}</span>;
}

function FieldDiffTable({
  fields,
  onlyChanged,
}: {
  fields: FieldDiffItem[];
  onlyChanged: boolean;
}) {
  const visible = onlyChanged ? fields.filter((f) => f.status !== 'unchanged') : fields;
  if (visible.length === 0) {
    return (
      <p className="text-xs text-muted italic py-2">Không có trường nào thay đổi.</p>
    );
  }

  return (
    <div className="divide-y divide-line rounded-xl border border-line overflow-hidden bg-paper">
      {visible.map((field) => {
        const badge = STATUS_BADGE[field.status];
        return (
          <div key={field.key} className="p-3 sm:p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink">{field.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${badge.cls}`}
              >
                {badge.label}
              </span>
            </div>

            {field.kind === 'multiline' && field.lineDiff ? (
              <LineDiffBlock lines={field.lineDiff} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-line bg-red-500/[0.03] p-2.5 min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
                    Trước (hiện tại)
                  </p>
                  {renderScalarValue(field, 'before')}
                </div>
                <div className="rounded-lg border border-line bg-emerald-500/[0.03] p-2.5 min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
                    Sau (JSON mới)
                  </p>
                  {renderScalarValue(field, 'after')}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function DocumentDiffView({
  docDiff,
  onlyChanged,
}: {
  docDiff: LegalDocumentDiffResult;
  onlyChanged: boolean;
}) {
  const visibleMeta = onlyChanged
    ? docDiff.metaFields.filter((f) => f.status !== 'unchanged')
    : docDiff.metaFields;

  const visibleSections: SectionDiffItem[] = onlyChanged
    ? docDiff.sections.filter((s) => s.status !== 'unchanged' || s.moved)
    : docDiff.sections;

  return (
    <div className="space-y-4">
      {visibleMeta.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-wider text-muted font-medium">
            Thông tin tài liệu
          </p>
          <FieldDiffTable fields={visibleMeta} onlyChanged={false} />
        </div>
      )}

      {(docDiff.introductionChanged || !onlyChanged) && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-wider text-muted font-medium">
              Phần mở đầu (Introduction)
            </p>
            {docDiff.introductionChanged ? (
              <span className="px-2 py-0.5 rounded-full border text-[10px] font-medium bg-amber-500/15 text-amber-800 border-amber-500/35">
                THAY ĐỔI
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full border text-[10px] font-medium bg-paper-2 text-muted border-line">
                KHÔNG ĐỔI
              </span>
            )}
          </div>
          {docDiff.introductionChanged ? (
            <LineDiffBlock lines={docDiff.introductionDiff} />
          ) : (
            <p className="text-xs text-muted italic">Không có thay đổi ở phần mở đầu.</p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-[11px] uppercase tracking-wider text-muted font-medium">
          Các mục nội dung ({visibleSections.length})
        </p>

        {visibleSections.length === 0 ? (
          <p className="text-xs text-muted italic">Không có mục nào thay đổi.</p>
        ) : (
          <div className="space-y-2.5">
            {visibleSections.map((sec, idx) => {
              const badge = STATUS_BADGE[sec.status];
              return (
                <div
                  key={`${sec.id}-${idx}`}
                  className="rounded-xl border border-line bg-paper p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-medium truncate">
                        {sec.afterTitle || sec.beforeTitle || sec.id}
                      </span>
                      <span className="text-[11px] font-mono text-muted">#{sec.id}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {sec.moved && (
                        <span className="px-2 py-0.5 rounded-full border border-line bg-paper-2 text-[10px] text-muted">
                          ĐỔI VỊ TRÍ
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  {sec.titleChanged && sec.beforeTitle && sec.afterTitle && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="rounded bg-red-500/10 px-2.5 py-1 text-red-900">
                        Tiêu đề cũ: {sec.beforeTitle}
                      </div>
                      <div className="rounded bg-emerald-500/10 px-2.5 py-1 text-emerald-900">
                        Tiêu đề mới: {sec.afterTitle}
                      </div>
                    </div>
                  )}

                  {sec.contentDiff && <LineDiffBlock lines={sec.contentDiff} />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PageDiffCard({
  page,
  onlyChanged,
}: {
  page: PageDiffItem;
  onlyChanged: boolean;
}) {
  const [expanded, setExpanded] = useState(page.status !== 'unchanged');
  const badge = STATUS_BADGE[page.status];

  return (
    <div className="rounded-xl border border-line bg-paper overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-3 bg-paper-2/45 flex items-center justify-between gap-3 text-left hover:bg-paper-2/75 transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-muted shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted shrink-0" />
          )}
          <span className="text-sm font-medium truncate">{page.title}</span>
          <span className="text-xs font-mono text-muted truncate">{page.route}</span>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full border text-[10px] font-medium shrink-0 ${badge.cls}`}
        >
          {badge.label}
        </span>
      </button>

      {expanded && (
        <div className="p-4 border-t border-line space-y-4">
          {page.status === 'added' && page.afterPage && (
            <p className="text-xs text-emerald-800 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-3">
              Trang mới với {page.afterPage.document.sections.length} mục nội dung sẽ được thêm vào{' '}
              <code className="font-mono">{page.route}</code>.
            </p>
          )}
          {page.status === 'removed' && page.beforePage && (
            <p className="text-xs text-red-800 bg-red-500/10 border border-red-500/25 rounded-lg p-3">
              Trang <code className="font-mono">{page.route}</code> ({page.beforePage.document.sections.length} mục) sẽ bị gỡ khỏi bộ Legal này.
            </p>
          )}
          {page.documentDiff && (
            <>
              {(onlyChanged
                ? page.metaFields.some((f) => f.status !== 'unchanged')
                : page.metaFields.length > 0) && (
                <FieldDiffTable fields={page.metaFields} onlyChanged={onlyChanged} />
              )}
              <DocumentDiffView docDiff={page.documentDiff} onlyChanged={onlyChanged} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  appDiff,
  legalGroupDiff,
  studioLegalDiff,
  appName,
  legalGroupName,
  studioPageTitle,
}) => {
  const [onlyChanged, setOnlyChanged] = useState(true);

  if (!appDiff && !legalGroupDiff && !studioLegalDiff) {
    return (
      <div className="rounded-xl border border-line bg-paper-2/40 p-6 text-center text-sm text-muted">
        Tất cả dữ liệu trong JSON đều là <strong>tạo mới hoàn toàn</strong>, chưa có bản cũ để so sánh.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          So sánh trực tiếp giữa dữ liệu đang lưu và nội dung JSON sắp áp dụng.
        </p>
        <div className="inline-flex rounded-lg border border-line bg-paper-2/50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setOnlyChanged(true)}
            className={`px-3 py-1 rounded-md transition-colors ${
              onlyChanged ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
            }`}
          >
            Chỉ hiện phần thay đổi
          </button>
          <button
            type="button"
            onClick={() => setOnlyChanged(false)}
            className={`px-3 py-1 rounded-md transition-colors ${
              !onlyChanged ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
            }`}
          >
            Hiện tất cả
          </button>
        </div>
      </div>

      {appDiff && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-serif text-2xl">
              Ứng dụng: {appName || 'App'}
            </h4>
            <span className="text-xs px-2.5 py-1 rounded-full border border-line bg-paper-2/60">
              {appDiff.hasChanges
                ? `${appDiff.changedCount} trường thay đổi`
                : 'Không có thay đổi so với bản hiện tại'}
            </span>
          </div>
          <FieldDiffTable fields={appDiff.fields} onlyChanged={onlyChanged} />
        </section>
      )}

      {legalGroupDiff && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-serif text-2xl">
              Legal theo App: {legalGroupName || 'App Legal'}
            </h4>
            <span className="text-xs px-2.5 py-1 rounded-full border border-line bg-paper-2/60">
              {legalGroupDiff.hasChanges
                ? `+${legalGroupDiff.addedPages} / -${legalGroupDiff.removedPages} / ~${legalGroupDiff.modifiedPages} trang · ${legalGroupDiff.changedSectionsTotal} mục đổi`
                : 'Không có thay đổi so với bản hiện tại'}
            </span>
          </div>

          {(onlyChanged
            ? legalGroupDiff.metaFields.some((f) => f.status !== 'unchanged')
            : legalGroupDiff.metaFields.length > 0) && (
            <FieldDiffTable fields={legalGroupDiff.metaFields} onlyChanged={onlyChanged} />
          )}

          <div className="space-y-3">
            {(onlyChanged
              ? legalGroupDiff.pages.filter((p) => p.status !== 'unchanged')
              : legalGroupDiff.pages
            ).map((page) => (
              <PageDiffCard key={page.key} page={page} onlyChanged={onlyChanged} />
            ))}
          </div>
        </section>
      )}

      {studioLegalDiff && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-serif text-2xl">
              Pháp lý Studio: {studioPageTitle || 'Studio Page'}
            </h4>
            <span className="text-xs px-2.5 py-1 rounded-full border border-line bg-paper-2/60">
              {studioLegalDiff.metaFields.some((f) => f.status !== 'unchanged') ||
              studioLegalDiff.documentDiff.hasChanges
                ? 'Có thay đổi'
                : 'Không có thay đổi'}
            </span>
          </div>
          <FieldDiffTable fields={studioLegalDiff.metaFields} onlyChanged={onlyChanged} />
          <DocumentDiffView docDiff={studioLegalDiff.documentDiff} onlyChanged={onlyChanged} />
        </section>
      )}
    </div>
  );
};
