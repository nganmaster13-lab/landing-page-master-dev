import type {
  StoredAppDocumentPage,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredLegalDocument,
  StoredPolicySection,
  StoredStudioLegalPage,
} from '../../types';
import { isDeepEqualJson } from './dirtyUtils';

export type DiffStatus = 'added' | 'removed' | 'modified' | 'unchanged';

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

export interface FieldDiffItem {
  key: string;
  label: string;
  kind: 'text' | 'multiline' | 'image' | 'list' | 'boolean' | 'color';
  status: DiffStatus;
  before?: unknown;
  after?: unknown;
  lineDiff?: DiffLine[];
  listAdded?: string[];
  listRemoved?: string[];
}

export interface AppDiffResult {
  hasChanges: boolean;
  changedCount: number;
  fields: FieldDiffItem[];
}

export interface SectionDiffItem {
  id: string;
  status: DiffStatus;
  beforeTitle?: string;
  afterTitle?: string;
  titleChanged: boolean;
  beforeContent?: string;
  afterContent?: string;
  contentDiff?: DiffLine[];
  moved?: boolean;
}

export interface LegalDocumentDiffResult {
  hasChanges: boolean;
  metaFields: FieldDiffItem[];
  introductionChanged: boolean;
  introductionDiff: DiffLine[];
  sections: SectionDiffItem[];
  addedSections: number;
  removedSections: number;
  modifiedSections: number;
}

export interface PageDiffItem {
  key: string;
  id: string;
  route: string;
  title: string;
  status: DiffStatus;
  metaFields: FieldDiffItem[];
  documentDiff?: LegalDocumentDiffResult;
  beforePage?: StoredAppDocumentPage;
  afterPage?: StoredAppDocumentPage;
}

export interface LegalGroupDiffResult {
  hasChanges: boolean;
  metaFields: FieldDiffItem[];
  pages: PageDiffItem[];
  addedPages: number;
  removedPages: number;
  modifiedPages: number;
  changedSectionsTotal: number;
}

export interface StudioLegalDiffResult {
  hasChanges: boolean;
  metaFields: FieldDiffItem[];
  documentDiff: LegalDocumentDiffResult;
}

function normalizeOptionalString(val: unknown): string {
  if (val === undefined || val === null) return '';
  return String(val);
}

function normalizeRouteKey(route: string): string {
  const cleaned = route.trim().toLowerCase().replace(/\/+/g, '/');
  if (!cleaned) return '';
  if (cleaned === '/') return '/';
  return cleaned.replace(/\/+$/, '');
}

/**
 * Computes a readable line-by-line diff between two strings using DP LCS,
 * with a fallback when total cell count exceeds 250,000 so large documents stay fast.
 */
export function computeLineDiff(beforeText: string, afterText: string): DiffLine[] {
  const beforeLines = beforeText.replace(/\r\n/g, '\n').split('\n');
  const afterLines = afterText.replace(/\r\n/g, '\n').split('\n');

  if (beforeText === afterText) {
    return beforeLines.map((text) => ({ type: 'same', text }));
  }

  let prefixLen = 0;
  while (
    prefixLen < beforeLines.length &&
    prefixLen < afterLines.length &&
    beforeLines[prefixLen] === afterLines[prefixLen]
  ) {
    prefixLen += 1;
  }

  let suffixLen = 0;
  while (
    suffixLen < beforeLines.length - prefixLen &&
    suffixLen < afterLines.length - prefixLen &&
    beforeLines[beforeLines.length - 1 - suffixLen] ===
      afterLines[afterLines.length - 1 - suffixLen]
  ) {
    suffixLen += 1;
  }

  const midBefore = beforeLines.slice(prefixLen, beforeLines.length - suffixLen);
  const midAfter = afterLines.slice(prefixLen, afterLines.length - suffixLen);

  const prefixDiff: DiffLine[] = beforeLines
    .slice(0, prefixLen)
    .map((text) => ({ type: 'same', text }));
  const suffixDiff: DiffLine[] =
    suffixLen > 0
      ? beforeLines.slice(beforeLines.length - suffixLen).map((text) => ({ type: 'same', text }))
      : [];

  const m = midBefore.length;
  const n = midAfter.length;

  let middleDiff: DiffLine[];
  if (m === 0 && n === 0) {
    middleDiff = [];
  } else if (m === 0) {
    middleDiff = midAfter.map((text) => ({ type: 'added', text }));
  } else if (n === 0) {
    middleDiff = midBefore.map((text) => ({ type: 'removed', text }));
  } else if (m * n > 250_000) {
    middleDiff = [
      ...midBefore.map((text) => ({ type: 'removed' as const, text })),
      ...midAfter.map((text) => ({ type: 'added' as const, text })),
    ];
  } else {
    const cols = n + 1;
    const dp = new Uint32Array((m + 1) * cols);

    for (let i = m - 1; i >= 0; i -= 1) {
      const rowOffset = i * cols;
      const nextRowOffset = (i + 1) * cols;
      for (let j = n - 1; j >= 0; j -= 1) {
        if (midBefore[i] === midAfter[j]) {
          dp[rowOffset + j] = dp[nextRowOffset + (j + 1)] + 1;
        } else {
          const down = dp[nextRowOffset + j];
          const right = dp[rowOffset + (j + 1)];
          dp[rowOffset + j] = down >= right ? down : right;
        }
      }
    }

    middleDiff = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (midBefore[i] === midAfter[j]) {
        middleDiff.push({ type: 'same', text: midBefore[i] });
        i += 1;
        j += 1;
      } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
        middleDiff.push({ type: 'removed', text: midBefore[i] });
        i += 1;
      } else {
        middleDiff.push({ type: 'added', text: midAfter[j] });
        j += 1;
      }
    }
    while (i < m) {
      middleDiff.push({ type: 'removed', text: midBefore[i] });
      i += 1;
    }
    while (j < n) {
      middleDiff.push({ type: 'added', text: midAfter[j] });
      j += 1;
    }
  }

  return [...prefixDiff, ...middleDiff, ...suffixDiff];
}

function diffScalarField(
  key: string,
  label: string,
  kind: 'text' | 'image' | 'boolean' | 'color',
  beforeVal: unknown,
  afterVal: unknown,
  options?: { optionalString?: boolean; booleanDefault?: boolean }
): FieldDiffItem {
  if (kind === 'boolean') {
    const def = options?.booleanDefault ?? false;
    const b = beforeVal === undefined ? def : Boolean(beforeVal);
    const a = afterVal === undefined ? def : Boolean(afterVal);
    return {
      key,
      label,
      kind,
      status: b === a ? 'unchanged' : 'modified',
      before: b,
      after: a,
    };
  }

  const bStr = options?.optionalString ? normalizeOptionalString(beforeVal) : beforeVal ?? '';
  const aStr = options?.optionalString ? normalizeOptionalString(afterVal) : afterVal ?? '';
  const same = String(bStr) === String(aStr);

  let status: DiffStatus = 'unchanged';
  if (!same) {
    if (!bStr && aStr) status = 'added';
    else if (bStr && !aStr) status = 'removed';
    else status = 'modified';
  }

  return {
    key,
    label,
    kind,
    status,
    before: bStr === '' ? undefined : bStr,
    after: aStr === '' ? undefined : aStr,
  };
}

function diffListField(
  key: string,
  label: string,
  beforeList: string[] = [],
  afterList: string[] = []
): FieldDiffItem {
  const bNorm = beforeList.filter(Boolean);
  const aNorm = afterList.filter(Boolean);
  const same = isDeepEqualJson(bNorm, aNorm);

  const bSet = new Set(bNorm);
  const aSet = new Set(aNorm);
  const listAdded = aNorm.filter((item) => !bSet.has(item));
  const listRemoved = bNorm.filter((item) => !aSet.has(item));

  let status: DiffStatus = 'unchanged';
  if (!same) {
    if (bNorm.length === 0 && aNorm.length > 0) status = 'added';
    else if (bNorm.length > 0 && aNorm.length === 0) status = 'removed';
    else status = 'modified';
  }

  return {
    key,
    label,
    kind: 'list',
    status,
    before: bNorm,
    after: aNorm,
    listAdded,
    listRemoved,
  };
}

function diffMultilineField(
  key: string,
  label: string,
  beforeVal?: string,
  afterVal?: string
): FieldDiffItem {
  const b = (beforeVal ?? '').replace(/\r\n/g, '\n');
  const a = (afterVal ?? '').replace(/\r\n/g, '\n');
  if (b === a) {
    return {
      key,
      label,
      kind: 'multiline',
      status: 'unchanged',
      before: b,
      after: a,
    };
  }
  const status: DiffStatus = !b && a ? 'added' : b && !a ? 'removed' : 'modified';
  return {
    key,
    label,
    kind: 'multiline',
    status,
    before: b,
    after: a,
    lineDiff: computeLineDiff(b, a),
  };
}

export function computeAppDiff(
  before: StoredAppProduct,
  after: StoredAppProduct
): AppDiffResult {
  const fields: FieldDiffItem[] = [
    diffScalarField('name', 'Tên ứng dụng', 'text', before.name, after.name),
    diffScalarField('tagline', 'Tagline', 'text', before.tagline, after.tagline),
    diffScalarField('category', 'Danh mục', 'text', before.category, after.category),
    diffListField('platforms', 'Nền tảng', before.platforms, after.platforms),
    diffScalarField('version', 'Phiên bản', 'text', before.version, after.version, {
      optionalString: true,
    }),
    diffScalarField('downloads', 'Lượt tải', 'text', before.downloads, after.downloads, {
      optionalString: true,
    }),
    diffScalarField('rating', 'Rating', 'text', before.rating, after.rating, {
      optionalString: true,
    }),
    diffScalarField('reviewsCount', 'Số đánh giá', 'text', before.reviewsCount, after.reviewsCount, {
      optionalString: true,
    }),
    diffScalarField('size', 'Dung lượng', 'text', before.size, after.size, {
      optionalString: true,
    }),
    diffScalarField('updatedOn', 'Ngày cập nhật', 'text', before.updatedOn, after.updatedOn, {
      optionalString: true,
    }),
    diffScalarField('accentColor', 'Màu nhấn', 'color', before.accentColor, after.accentColor),
    diffScalarField('isFlagship', 'Flagship', 'boolean', before.isFlagship, after.isFlagship, {
      booleanDefault: false,
    }),
    diffScalarField('published', 'Hiển thị công khai', 'boolean', before.published, after.published, {
      booleanDefault: true,
    }),
    diffScalarField('appStoreUrl', 'App Store URL', 'text', before.appStoreUrl, after.appStoreUrl, {
      optionalString: true,
    }),
    diffScalarField(
      'googlePlayUrl',
      'Google Play URL',
      'text',
      before.googlePlayUrl,
      after.googlePlayUrl,
      { optionalString: true }
    ),
    diffScalarField('icon', 'App Icon', 'image', before.icon, after.icon, { optionalString: true }),
    diffScalarField('coverImage', 'Cover Image', 'image', before.coverImage, after.coverImage, {
      optionalString: true,
    }),
    diffScalarField('screenshot', 'Screenshot Preview', 'image', before.screenshot, after.screenshot, {
      optionalString: true,
    }),
    diffMultilineField('description', 'Mô tả chi tiết', before.description, after.description),
    diffListField('highlights', 'Điểm nổi bật', before.highlights, after.highlights),
  ];

  const changedCount = fields.filter((f) => f.status !== 'unchanged').length;
  return {
    hasChanges: changedCount > 0,
    changedCount,
    fields,
  };
}

export function computeLegalDocumentDiff(
  before: StoredLegalDocument,
  after: StoredLegalDocument
): LegalDocumentDiffResult {
  const metaFields: FieldDiffItem[] = [
    diffScalarField('company', 'Đơn vị / Company', 'text', before.company, after.company),
    diffScalarField('contactEmail', 'Email liên hệ', 'text', before.contactEmail, after.contactEmail),
    diffScalarField('lastUpdated', 'Last updated', 'text', before.lastUpdated, after.lastUpdated, {
      optionalString: true,
    }),
    diffScalarField('effectiveDate', 'Effective date', 'text', before.effectiveDate, after.effectiveDate, {
      optionalString: true,
    }),
  ];

  const normBeforeIntro = before.introduction.replace(/\r\n/g, '\n');
  const normAfterIntro = after.introduction.replace(/\r\n/g, '\n');
  const introductionChanged = normBeforeIntro !== normAfterIntro;
  const introductionDiff = introductionChanged
    ? computeLineDiff(normBeforeIntro, normAfterIntro)
    : [];

  const beforeSections = before.sections ?? [];
  const afterSections = after.sections ?? [];

  const beforeById = new Map<string, { index: number; section: StoredPolicySection }>();
  const beforeByTitle = new Map<string, { index: number; section: StoredPolicySection }>();

  beforeSections.forEach((sec, idx) => {
    if (sec.id) beforeById.set(sec.id, { index: idx, section: sec });
    const titleKey = sec.title.trim().toLowerCase();
    if (titleKey && !beforeByTitle.has(titleKey)) {
      beforeByTitle.set(titleKey, { index: idx, section: sec });
    }
  });

  const matchedBeforeIndices = new Set<number>();
  const sections: SectionDiffItem[] = [];

  afterSections.forEach((afterSec, afterIdx) => {
    let matched: { index: number; section: StoredPolicySection } | undefined;
    if (afterSec.id && beforeById.has(afterSec.id)) {
      const candidate = beforeById.get(afterSec.id)!;
      if (!matchedBeforeIndices.has(candidate.index)) matched = candidate;
    }
    if (!matched) {
      const titleKey = afterSec.title.trim().toLowerCase();
      const candidate = beforeByTitle.get(titleKey);
      if (candidate && !matchedBeforeIndices.has(candidate.index)) {
        matched = candidate;
      }
    }

    if (!matched) {
      sections.push({
        id: afterSec.id || `added-${afterIdx}`,
        status: 'added',
        afterTitle: afterSec.title,
        titleChanged: true,
        afterContent: afterSec.content,
        contentDiff: afterSec.content.replace(/\r\n/g, '\n').split('\n').map((text) => ({
          type: 'added',
          text,
        })),
      });
      return;
    }

    matchedBeforeIndices.add(matched.index);
    const bSec = matched.section;
    const titleChanged = bSec.title !== afterSec.title;
    const normB = bSec.content.replace(/\r\n/g, '\n');
    const normA = afterSec.content.replace(/\r\n/g, '\n');
    const contentChanged = normB !== normA;
    const moved = matched.index !== afterIdx;

    sections.push({
      id: afterSec.id || bSec.id,
      status: titleChanged || contentChanged ? 'modified' : 'unchanged',
      beforeTitle: bSec.title,
      afterTitle: afterSec.title,
      titleChanged,
      beforeContent: normB,
      afterContent: normA,
      contentDiff: contentChanged ? computeLineDiff(normB, normA) : undefined,
      moved,
    });
  });

  beforeSections.forEach((bSec, idx) => {
    if (matchedBeforeIndices.has(idx)) return;
    sections.push({
      id: bSec.id || `removed-${idx}`,
      status: 'removed',
      beforeTitle: bSec.title,
      titleChanged: true,
      beforeContent: bSec.content,
      contentDiff: bSec.content.replace(/\r\n/g, '\n').split('\n').map((text) => ({
        type: 'removed',
        text,
      })),
    });
  });

  const addedSections = sections.filter((s) => s.status === 'added').length;
  const removedSections = sections.filter((s) => s.status === 'removed').length;
  const modifiedSections = sections.filter((s) => s.status === 'modified').length;

  const hasChanges =
    metaFields.some((f) => f.status !== 'unchanged') ||
    introductionChanged ||
    addedSections > 0 ||
    removedSections > 0 ||
    modifiedSections > 0;

  return {
    hasChanges,
    metaFields,
    introductionChanged,
    introductionDiff,
    sections,
    addedSections,
    removedSections,
    modifiedSections,
  };
}

export function computeLegalGroupDiff(
  before: StoredAppLegalGroup,
  after: StoredAppLegalGroup
): LegalGroupDiffResult {
  const metaFields: FieldDiffItem[] = [
    diffScalarField('appName', 'Tên App hiển thị', 'text', before.appName, after.appName),
    diffScalarField('appId', 'App ID liên kết', 'text', before.appId, after.appId),
    diffScalarField('slug', 'Slug URL', 'text', before.slug, after.slug),
    diffListField('routeAliases', 'Route Aliases', before.routeAliases ?? [], after.routeAliases ?? []),
    diffScalarField('published', 'Công khai', 'boolean', before.published, after.published, {
      booleanDefault: true,
    }),
  ];

  const beforePages = before.pages ?? [];
  const afterPages = after.pages ?? [];

  const beforeById = new Map<string, { index: number; page: StoredAppDocumentPage }>();
  const beforeByRoute = new Map<string, { index: number; page: StoredAppDocumentPage }>();

  beforePages.forEach((page, idx) => {
    if (page.id) beforeById.set(page.id, { index: idx, page });
    const rk = normalizeRouteKey(page.route);
    if (rk && !beforeByRoute.has(rk)) {
      beforeByRoute.set(rk, { index: idx, page });
    }
  });

  const matchedBeforeIndices = new Set<number>();
  const pages: PageDiffItem[] = [];

  afterPages.forEach((afterPage, idx) => {
    let matched: { index: number; page: StoredAppDocumentPage } | undefined;
    if (afterPage.id && beforeById.has(afterPage.id)) {
      const candidate = beforeById.get(afterPage.id)!;
      if (!matchedBeforeIndices.has(candidate.index)) matched = candidate;
    }
    if (!matched) {
      const rk = normalizeRouteKey(afterPage.route);
      const candidate = beforeByRoute.get(rk);
      if (candidate && !matchedBeforeIndices.has(candidate.index)) {
        matched = candidate;
      }
    }

    if (!matched) {
      pages.push({
        key: `${afterPage.id || afterPage.route}-${idx}`,
        id: afterPage.id,
        route: afterPage.route,
        title: afterPage.title || afterPage.label,
        status: 'added',
        metaFields: [],
        afterPage,
      });
      return;
    }

    matchedBeforeIndices.add(matched.index);
    const beforePage = matched.page;
    const pageMetaFields: FieldDiffItem[] = [
      diffScalarField('title', 'Tiêu đề trang', 'text', beforePage.title, afterPage.title),
      diffScalarField('label', 'Nhãn tab/link', 'text', beforePage.label, afterPage.label),
      diffScalarField('route', 'Route', 'text', beforePage.route, afterPage.route),
      diffScalarField(
        'hideInDirectory',
        'Ẩn ở mục lục Footer',
        'boolean',
        beforePage.hideInDirectory,
        afterPage.hideInDirectory,
        { booleanDefault: false }
      ),
    ];

    const documentDiff = computeLegalDocumentDiff(beforePage.document, afterPage.document);
    const pageModified =
      pageMetaFields.some((f) => f.status !== 'unchanged') || documentDiff.hasChanges;

    pages.push({
      key: `${afterPage.id || afterPage.route}-${idx}`,
      id: afterPage.id,
      route: afterPage.route,
      title: afterPage.title || afterPage.label,
      status: pageModified ? 'modified' : 'unchanged',
      metaFields: pageMetaFields,
      documentDiff,
      beforePage,
      afterPage,
    });
  });

  beforePages.forEach((beforePage, idx) => {
    if (matchedBeforeIndices.has(idx)) return;
    pages.push({
      key: `removed-${beforePage.id || beforePage.route}-${idx}`,
      id: beforePage.id,
      route: beforePage.route,
      title: beforePage.title || beforePage.label,
      status: 'removed',
      metaFields: [],
      beforePage,
    });
  });

  const addedPages = pages.filter((p) => p.status === 'added').length;
  const removedPages = pages.filter((p) => p.status === 'removed').length;
  const modifiedPages = pages.filter((p) => p.status === 'modified').length;

  let changedSectionsTotal = 0;
  pages.forEach((p) => {
    if (p.documentDiff) {
      changedSectionsTotal +=
        p.documentDiff.addedSections +
        p.documentDiff.removedSections +
        p.documentDiff.modifiedSections;
    } else if (p.status === 'added' && p.afterPage) {
      changedSectionsTotal += p.afterPage.document.sections.length;
    } else if (p.status === 'removed' && p.beforePage) {
      changedSectionsTotal += p.beforePage.document.sections.length;
    }
  });

  const hasChanges =
    metaFields.some((f) => f.status !== 'unchanged') ||
    addedPages > 0 ||
    removedPages > 0 ||
    modifiedPages > 0;

  return {
    hasChanges,
    metaFields,
    pages,
    addedPages,
    removedPages,
    modifiedPages,
    changedSectionsTotal,
  };
}

export function computeStudioLegalDiff(
  before: StoredStudioLegalPage,
  after: StoredStudioLegalPage
): StudioLegalDiffResult {
  const metaFields: FieldDiffItem[] = [
    diffScalarField('title', 'Tiêu đề trang', 'text', before.title, after.title),
    diffScalarField('label', 'Nhãn link', 'text', before.label, after.label),
    diffScalarField('route', 'Route URL', 'text', before.route, after.route),
    diffScalarField('linkedAppId', 'App ID gắn kèm', 'text', before.linkedAppId, after.linkedAppId, {
      optionalString: true,
    }),
    diffScalarField(
      'linkedAppName',
      'Tên App gắn kèm',
      'text',
      before.linkedAppName,
      after.linkedAppName,
      { optionalString: true }
    ),
    diffScalarField(
      'showInFooter',
      'Hiển thị ở Footer',
      'boolean',
      before.showInFooter,
      after.showInFooter,
      { booleanDefault: true }
    ),
  ];

  const documentDiff = computeLegalDocumentDiff(before.document, after.document);
  const hasChanges =
    metaFields.some((f) => f.status !== 'unchanged') || documentDiff.hasChanges;
  return {
    hasChanges,
    metaFields,
    documentDiff,
  };
}
