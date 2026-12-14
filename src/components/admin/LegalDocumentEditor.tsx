import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Columns2,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { PageRoute, StoredLegalDocument, StoredPolicySection } from '../../types';
import { LegalPage } from '../LegalPage';
import { DateInputField } from './DateInputField';
import { FieldError, inputBorderClass } from './FieldFeedback';
import { parseMarkdownIntoDocument, slugify } from './markdownUtils';
import type { ValidationErrors } from './validation';

interface LegalDocumentEditorProps {
  title: string;
  label: string;
  route: string;
  eyebrow?: string;
  document: StoredLegalDocument;
  hideInDirectory?: boolean;
  showHideInDirectory?: boolean;
  errors?: ValidationErrors;
  errorPrefix?: string;
  onChangeMeta: (patch: {
    title?: string;
    label?: string;
    route?: string;
    hideInDirectory?: boolean;
  }) => void;
  onChangeDocument: (doc: StoredLegalDocument) => void;
  onNotify?: (msg: string, isError?: boolean) => void;
  navigate: (route: PageRoute, anchor?: string) => void;
}

type EditorViewMode = 'edit' | 'split' | 'preview';

const SNIPPETS: Array<{ label: string; snippet: string }> = [
  { label: 'Đậm', snippet: '**văn bản đậm**' },
  { label: 'Code', snippet: '`code`' },
  { label: 'Link', snippet: '[tên liên kết](https://example.com)' },
  { label: 'Email', snippet: '[nganmaster13@gmail.com](mailto:nganmaster13@gmail.com)' },
  { label: 'Danh sách', snippet: '\n- Mục 1\n- Mục 2\n' },
  { label: 'Ghi chú', snippet: '\n> **Lưu ý:** Nội dung nổi bật.\n' },
  {
    label: 'Bảng',
    snippet:
      '\n| Dịch vụ | Mục đích | Dữ liệu nhận |\n| --- | --- | --- |\n| Tên | Mô tả | Dữ liệu |\n',
  },
];

export const LegalDocumentEditor: React.FC<LegalDocumentEditorProps> = ({
  title,
  label,
  route,
  eyebrow,
  document: doc,
  hideInDirectory,
  showHideInDirectory = false,
  errors = {},
  errorPrefix = '',
  onChangeMeta,
  onChangeDocument,
  onNotify,
  navigate,
}) => {
  const err = (field: string): string | undefined => errors[`${errorPrefix}${field}`];
  const [viewMode, setViewMode] = useState<EditorViewMode>('edit');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [rawMarkdown, setRawMarkdown] = useState('');

  const updateDoc = (patch: Partial<StoredLegalDocument>) => {
    onChangeDocument({ ...doc, ...patch });
  };

  const updateSection = (index: number, patch: Partial<StoredPolicySection>) => {
    const next = [...doc.sections];
    next[index] = { ...next[index], ...patch };
    updateDoc({ sections: next });
  };

  const addSection = () => {
    const num = doc.sections.length + 1;
    const newSec: StoredPolicySection = {
      id: `section-${num}-${Date.now().toString().slice(-4)}`,
      title: `${num}. New Section`,
      content: 'Write section content here in Markdown...',
    };
    updateDoc({ sections: [...doc.sections, newSec] });
  };

  const removeSection = (index: number) => {
    const next = doc.sections.filter((_, idx) => idx !== index);
    updateDoc({ sections: next });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= doc.sections.length) return;
    const next = [...doc.sections];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    updateDoc({ sections: next });
  };

  const appendSnippet = (target: 'intro' | number, snippet: string) => {
    if (target === 'intro') {
      updateDoc({ introduction: `${doc.introduction}${doc.introduction ? '\n' : ''}${snippet}` });
      return;
    }
    const sec = doc.sections[target];
    if (!sec) return;
    updateSection(target, {
      content: `${sec.content}${sec.content ? '\n' : ''}${snippet}`,
    });
  };

  const handleImportMarkdown = () => {
    if (!rawMarkdown.trim()) return;
    const parsed = parseMarkdownIntoDocument(rawMarkdown);
    updateDoc({
      introduction: parsed.introduction,
      sections: parsed.sections,
    });
    setImportModalOpen(false);
    setRawMarkdown('');
    onNotify?.(`Đã tách Markdown thành ${parsed.sections.length} mục.`);
  };

  const copyLiveUrl = () => {
    const fullUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${route}` : route;
    void navigator.clipboard?.writeText(fullUrl);
    onNotify?.(`Đã sao chép đường dẫn: ${fullUrl}`);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-xl border border-line bg-paper p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-line bg-paper-2/50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                viewMode === 'edit' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              Chỉnh sửa
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                viewMode === 'split' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              Chia đôi
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                viewMode === 'preview' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Xem trước
            </button>
          </div>

          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line text-xs hover:border-ink transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Nhập nhanh từ Markdown
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={copyLiveUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line hover:border-ink transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy URL ({route})
          </button>
          <a
            href={route}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line hover:border-ink transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Mở trang live
          </a>
        </div>
      </div>

      <div
        className={
          viewMode === 'split' ? 'grid grid-cols-1 xl:grid-cols-2 gap-6 items-start' : 'space-y-6'
        }
      >
        {viewMode !== 'preview' && (
          <div className="space-y-5">
            {/* Page & Document Metadata */}
            <div className="rounded-xl border border-line bg-paper p-4 space-y-4">
              <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
                Thông tin trang &amp; tài liệu
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-muted">Tiêu đề trang (Title) *</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => onChangeMeta({ title: e.target.value })}
                    className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(err('title')))}`}
                  />
                  <FieldError message={err('title')} />
                </label>

                <label className="block">
                  <span className="text-xs text-muted">Nhãn hiển thị (Tab / Link) *</span>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => onChangeMeta({ label: e.target.value })}
                    className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(err('label')))}`}
                  />
                  <FieldError message={err('label')} />
                </label>

                <label className="block">
                  <span className="text-xs text-muted">Đường dẫn URL (Route) *</span>
                  <input
                    type="text"
                    value={route}
                    onChange={(e) => onChangeMeta({ route: e.target.value })}
                    placeholder="/my-app/policy"
                    className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono ${inputBorderClass(Boolean(err('route')))}`}
                  />
                  <FieldError message={err('route')} />
                </label>

                <label className="block">
                  <span className="text-xs text-muted">Email liên hệ *</span>
                  <input
                    type="email"
                    value={doc.contactEmail}
                    onChange={(e) => updateDoc({ contactEmail: e.target.value })}
                    className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(err('contactEmail')))}`}
                  />
                  <FieldError message={err('contactEmail')} />
                </label>

                <label className="block">
                  <span className="text-xs text-muted">Tên đơn vị / Company *</span>
                  <input
                    type="text"
                    value={doc.company}
                    onChange={(e) => updateDoc({ company: e.target.value })}
                    className={`mt-1 w-full rounded-lg border bg-paper px-3 py-2 text-sm ${inputBorderClass(Boolean(err('company')))}`}
                  />
                  <FieldError message={err('company')} />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <DateInputField
                    label="Last updated"
                    value={doc.lastUpdated ?? ''}
                    onChange={(val) => updateDoc({ lastUpdated: val || undefined })}
                    error={err('lastUpdated')}
                    allowMonthYear
                    placeholder="December 14, 2026"
                  />
                  <DateInputField
                    label="Effective date"
                    value={doc.effectiveDate ?? ''}
                    onChange={(val) => updateDoc({ effectiveDate: val || undefined })}
                    error={err('effectiveDate')}
                    allowMonthYear
                    placeholder="Optional"
                  />
                </div>
              </div>

              {showHideInDirectory && (
                <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(hideInDirectory)}
                    onChange={(e) => onChangeMeta({ hideInDirectory: e.target.checked })}
                    className="accent-ink"
                  />
                  Ẩn link trang này khỏi mục lục chân trang (ví dụ trang Overview)
                </label>
              )}
            </div>

            {/* Introduction */}
            <div className="rounded-xl border border-line bg-paper p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                  Phần mở đầu (Introduction · Markdown)
                </span>
                <div className="flex flex-wrap gap-1">
                  {SNIPPETS.slice(0, 5).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => appendSnippet('intro', item.snippet)}
                      className="px-2 py-0.5 rounded border border-line text-[11px] text-muted hover:text-ink hover:border-ink"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={4}
                value={doc.introduction}
                onChange={(e) => updateDoc({ introduction: e.target.value })}
                className={`w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono leading-relaxed ${inputBorderClass(Boolean(err('introduction')))}`}
              />
              <FieldError message={err('introduction')} />
            </div>

            {/* Sections */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
                  Các mục nội dung ({doc.sections.length})
                </h4>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink text-paper text-xs hover:bg-accent transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm mục mới
                </button>
              </div>

              {doc.sections.map((section, index) => {
                const secTitleErr = err(`sections.${index}.title`);
                const secIdErr = err(`sections.${index}.id`);
                const secContentErr = err(`sections.${index}.content`);
                const hasSectionError = Boolean(secTitleErr || secIdErr || secContentErr);
                const isCollapsed = !hasSectionError && Boolean(collapsedIds[section.id]);
                return (
                  <div
                    key={`${section.id}-${index}`}
                    className={`rounded-xl border bg-paper overflow-hidden ${
                      hasSectionError ? 'border-accent' : 'border-line'
                    }`}
                  >
                    <div className="px-4 py-2.5 bg-paper-2/40 border-b border-line flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedIds((prev) => ({
                            ...prev,
                            [section.id]: !prev[section.id],
                          }))
                        }
                        className="flex items-center gap-2 text-left min-w-0 flex-1"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-4 h-4 shrink-0 text-muted" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0 text-muted" />
                        )}
                        <span className="text-sm font-medium truncate">
                          {section.title || `Mục ${index + 1}`}
                        </span>
                        <span className="text-[11px] text-muted font-mono hidden sm:inline">
                          #{section.id}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveSection(index, -1)}
                          className="p-1 text-muted hover:text-ink disabled:opacity-30"
                          title="Lên"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === doc.sections.length - 1}
                          onClick={() => moveSection(index, 1)}
                          className="p-1 text-muted hover:text-ink disabled:opacity-30"
                          title="Xuống"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(index)}
                          className="p-1 text-muted hover:text-accent"
                          title="Xóa mục"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div className="p-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="block">
                            <span className="text-xs text-muted">Tiêu đề mục *</span>
                            <input
                              type="text"
                              value={section.title}
                              onChange={(e) => updateSection(index, { title: e.target.value })}
                              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-1.5 text-sm ${inputBorderClass(Boolean(secTitleErr))}`}
                            />
                            <FieldError message={secTitleErr} />
                          </label>
                          <label className="block">
                            <span className="text-xs text-muted flex items-center justify-between">
                              <span>Anchor ID *</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSection(index, {
                                    id: slugify(section.title) || `section-${index + 1}`,
                                  })
                                }
                                className="text-[11px] underline hover:text-ink"
                              >
                                Tạo từ tiêu đề
                              </button>
                            </span>
                            <input
                              type="text"
                              value={section.id}
                              onChange={(e) => updateSection(index, { id: e.target.value })}
                              className={`mt-1 w-full rounded-lg border bg-paper px-3 py-1.5 text-sm font-mono ${inputBorderClass(Boolean(secIdErr))}`}
                            />
                            <FieldError message={secIdErr} />
                          </label>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs text-muted">Nội dung (Markdown) *</span>
                            <div className="flex flex-wrap gap-1">
                              {SNIPPETS.map((item) => (
                                <button
                                  key={item.label}
                                  type="button"
                                  onClick={() => appendSnippet(index, item.snippet)}
                                  className="px-2 py-0.5 rounded border border-line text-[11px] text-muted hover:text-ink hover:border-ink"
                                >
                                  + {item.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <textarea
                            rows={6}
                            value={section.content}
                            onChange={(e) => updateSection(index, { content: e.target.value })}
                            className={`w-full rounded-lg border bg-paper px-3 py-2 text-sm font-mono leading-relaxed ${inputBorderClass(Boolean(secContentErr))}`}
                          />
                          <FieldError message={secContentErr} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {viewMode !== 'edit' && (
          <div className="rounded-xl border border-line bg-paper p-5 sm:p-6 overflow-x-auto">
            <div className="mb-3 pb-2 border-b border-line text-xs text-muted uppercase tracking-wider">
              Xem trước giao diện thật
            </div>
            <LegalPage
              title={title || 'Untitled'}
              eyebrow={eyebrow}
              document={doc}
              navigate={navigate}
              isPreview
            />
          </div>
        )}
      </div>

      {/* Quick Markdown Import Modal */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            className="bg-paper rounded-2xl border border-line w-full max-w-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">Nhập nhanh từ Markdown</h3>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="p-1.5 text-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-muted">
              Dán toàn bộ tài liệu Markdown vào đây. Phần trước dòng <code className="font-mono text-ink">## Tiêu đề</code> đầu tiên sẽ trở thành phần mở đầu, mỗi dòng <code className="font-mono text-ink">## ...</code> sẽ tự động tách thành một mục riêng.
            </p>
            <textarea
              rows={12}
              value={rawMarkdown}
              onChange={(e) => setRawMarkdown(e.target.value)}
              placeholder={`Đoạn giới thiệu...\n\n## 1. Information We Collect\nNội dung mục 1...\n\n## 2. Contact\nEmail: [nganmaster13@gmail.com](mailto:nganmaster13@gmail.com)`}
              className="w-full rounded-xl border border-line bg-paper p-3 text-sm font-mono focus:outline-none focus:border-ink"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 rounded-full border border-line text-sm hover:border-ink"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleImportMarkdown}
                className="px-5 py-2 rounded-full bg-ink text-paper text-sm hover:bg-accent transition-colors"
              >
                Áp dụng nội dung
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
