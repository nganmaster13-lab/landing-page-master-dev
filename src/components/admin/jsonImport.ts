import type {
  SiteData,
  SiteSettings,
  StoredAppDocumentPage,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredLegalDocument,
  StoredPolicySection,
  StoredStudioLegalPage,
} from '../../types';
import {
  computeAppDiff,
  computeLegalGroupDiff,
  computeStudioLegalDiff,
  type AppDiffResult,
  type LegalGroupDiffResult,
  type StudioLegalDiffResult,
} from './diffUtils';
import { slugify } from './markdownUtils';
import {
  getTodayDisplayDate,
  validateAppLegalGroup,
  validateAppProduct,
  validateStudioLegalPage,
  type ValidationErrors,
} from './validation';

export const CMS_SCHEMA_ID = 'master-dev-cms-bundle/v1';
export const CMS_SCHEMA_VERSION = 1;

export type AssetSlot = 'icon' | 'coverImage' | 'screenshot';

export interface CmsAssetManifest {
  localDirectory?: string;
  r2Folder?: string;
  files?: Partial<Record<AssetSlot, string>>;
}

export interface CmsImportBundle {
  $schema?: string;
  schemaVersion?: number;
  generatedAt?: string;
  sourceProject?: string;
  mode?: 'auto' | 'create' | 'update';
  assets?: CmsAssetManifest;
  app?: Partial<StoredAppProduct>;
  legalGroup?: Partial<StoredAppLegalGroup>;
  studioLegalPage?: Partial<StoredStudioLegalPage>;
}

export interface PendingLocalAsset {
  slot: AssetSlot;
  label: string;
  required: boolean;
  rawRef: string;
  expectedFilename: string;
  localDirectory?: string;
  r2Folder: string;
  suggestedR2Filename: string;
}

export interface ResolvedAppTarget {
  mode: 'create' | 'update';
  existing: StoredAppProduct | null;
  next: StoredAppProduct;
  diff: AppDiffResult | null;
}

export interface ResolvedLegalGroupTarget {
  mode: 'create' | 'update';
  existing: StoredAppLegalGroup | null;
  next: StoredAppLegalGroup;
  diff: LegalGroupDiffResult | null;
}

export interface ResolvedStudioLegalTarget {
  mode: 'create' | 'update';
  existing: StoredStudioLegalPage | null;
  next: StoredStudioLegalPage;
  diff: StudioLegalDiffResult | null;
}

export interface ResolvedImportPlan {
  sourceProject?: string;
  generatedAt?: string;
  assets?: CmsAssetManifest;
  appTarget?: ResolvedAppTarget;
  legalGroupTarget?: ResolvedLegalGroupTarget;
  studioLegalTarget?: ResolvedStudioLegalTarget;
  pendingAssets: PendingLocalAsset[];
  warnings: string[];
}

export interface ValidateImportResult {
  errors: ValidationErrors;
  missingAssets: PendingLocalAsset[];
  isValid: boolean;
}

const IMAGE_EXT_REGEX = /\.(webp|png|jpe?g|svg|gif|avif|ico)$/i;

export function isRemoteOrValidAssetUrl(value?: string): boolean {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (/^\/(?:apps|brand)\/[a-zA-Z0-9._/-]+$/.test(trimmed) && !trimmed.includes('..')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    return parsed.protocol === 'https:' || (isLocalhost && parsed.protocol === 'http:');
  } catch {
    return false;
  }
}

export function extractFilenameFromRef(ref: string): string {
  const cleaned = ref.trim().replace(/\\/g, '/').replace(/\/+$/, '');
  if (!cleaned) return '';
  const parts = cleaned.split('/');
  return parts[parts.length - 1] ?? '';
}

function normalizeRouteString(route: string): string {
  const trimmed = route.trim().toLowerCase().replace(/\/+/g, '/');
  if (!trimmed) return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : withLeading;
}

function normalizeOptionalStr(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeSections(rawSections: unknown): StoredPolicySection[] {
  if (!Array.isArray(rawSections)) return [];
  const usedIds = new Set<string>();
  return rawSections.map((raw, idx) => {
    const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<StoredPolicySection>;
    const title = typeof obj.title === 'string' ? obj.title : '';
    const content = typeof obj.content === 'string' ? obj.content : '';
    const baseId = slugify(typeof obj.id === 'string' && obj.id ? obj.id : title) || `section-${idx + 1}`;
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    usedIds.add(id);
    return { id, title, content };
  });
}

function normalizeLegalDocument(
  rawDoc: unknown,
  fallbackCompany: string,
  fallbackEmail: string
): StoredLegalDocument {
  const obj = (rawDoc && typeof rawDoc === 'object' ? rawDoc : {}) as Partial<StoredLegalDocument>;
  return {
    lastUpdated: normalizeOptionalStr(obj.lastUpdated),
    effectiveDate: normalizeOptionalStr(obj.effectiveDate),
    company:
      typeof obj.company === 'string' && obj.company.trim()
        ? obj.company.trim()
        : fallbackCompany,
    contactEmail:
      typeof obj.contactEmail === 'string' && obj.contactEmail.trim()
        ? obj.contactEmail.trim()
        : fallbackEmail,
    introduction: typeof obj.introduction === 'string' ? obj.introduction : '',
    sections: normalizeSections(obj.sections),
  };
}

function normalizeAppProduct(
  rawApp: Partial<StoredAppProduct>,
  existing: StoredAppProduct | null,
  defaultOrder: number
): StoredAppProduct {
  const name =
    typeof rawApp.name === 'string'
      ? rawApp.name.trim()
      : existing?.name ?? '';
  const rawId = typeof rawApp.id === 'string' && rawApp.id.trim() ? rawApp.id : existing?.id || name;
  const id = slugify(rawId);

  const pickStr = (incoming: unknown, prev: string | undefined, fallback = ''): string => {
    if (typeof incoming === 'string') return incoming.trim();
    return prev ?? fallback;
  };

  const pickOptionalStr = (incoming: unknown, prev: string | undefined): string | undefined => {
    if (incoming === '') return undefined;
    if (typeof incoming === 'string') return incoming.trim() || undefined;
    return prev;
  };

  const platforms = Array.isArray(rawApp.platforms)
    ? rawApp.platforms.map((p) => String(p).trim()).filter(Boolean)
    : existing?.platforms ?? ['iOS'];

  const highlights = Array.isArray(rawApp.highlights)
    ? rawApp.highlights.map((h) => String(h).trim()).filter(Boolean)
    : existing?.highlights ?? [];

  const rating =
    rawApp.rating === null
      ? undefined
      : typeof rawApp.rating === 'number'
        ? rawApp.rating
        : existing?.rating;

  return {
    id,
    name,
    tagline: pickStr(rawApp.tagline, existing?.tagline, ''),
    category: pickStr(rawApp.category, existing?.category, 'Utilities'),
    rating,
    reviewsCount: pickOptionalStr(rawApp.reviewsCount, existing?.reviewsCount),
    downloads: pickOptionalStr(rawApp.downloads, existing?.downloads),
    platforms,
    accentColor: pickStr(rawApp.accentColor, existing?.accentColor, '#c8462a'),
    isFlagship:
      typeof rawApp.isFlagship === 'boolean'
        ? rawApp.isFlagship
        : existing?.isFlagship ?? false,
    icon: pickStr(rawApp.icon, existing?.icon, ''),
    coverImage: pickStr(rawApp.coverImage, existing?.coverImage, ''),
    screenshot: pickOptionalStr(rawApp.screenshot, existing?.screenshot),
    description: pickStr(rawApp.description, existing?.description, ''),
    highlights,
    appStoreUrl: pickOptionalStr(rawApp.appStoreUrl, existing?.appStoreUrl),
    googlePlayUrl: pickOptionalStr(rawApp.googlePlayUrl, existing?.googlePlayUrl),
    version: pickOptionalStr(rawApp.version, existing?.version),
    size: pickOptionalStr(rawApp.size, existing?.size),
    updatedOn: pickOptionalStr(rawApp.updatedOn, existing?.updatedOn),
    order: typeof rawApp.order === 'number' ? rawApp.order : existing?.order ?? defaultOrder,
    published:
      typeof rawApp.published === 'boolean'
        ? rawApp.published
        : existing?.published ?? true,
  };
}

function collectPendingAssets(
  nextApp: StoredAppProduct,
  bundleAssets?: CmsAssetManifest
): PendingLocalAsset[] {
  const cleanId = nextApp.id || slugify(nextApp.name) || 'new-app';
  const r2Folder =
    bundleAssets?.r2Folder?.trim().replace(/^\/+|\/+$/g, '') || `apps/${cleanId}`;
  const isPublished = nextApp.published !== false;

  const slotMeta: Array<{
    slot: AssetSlot;
    label: string;
    required: boolean;
    suggestedR2Filename: string;
  }> = [
    { slot: 'icon', label: 'App Icon', required: isPublished, suggestedR2Filename: 'icon.webp' },
    {
      slot: 'coverImage',
      label: 'Cover Image (Card)',
      required: isPublished,
      suggestedR2Filename: 'cover.webp',
    },
    {
      slot: 'screenshot',
      label: 'Screenshot Preview',
      required: false,
      suggestedR2Filename: 'preview.webp',
    },
  ];

  const pending: PendingLocalAsset[] = [];

  for (const meta of slotMeta) {
    const fieldVal = (nextApp[meta.slot] ?? '').trim();
    const manifestRef = (bundleAssets?.files?.[meta.slot] ?? '').trim();

    if (fieldVal && isRemoteOrValidAssetUrl(fieldVal)) {
      continue;
    }

    const rawRef = fieldVal || manifestRef;
    if (!rawRef) {
      continue;
    }

    pending.push({
      slot: meta.slot,
      label: meta.label,
      required: meta.required || Boolean(rawRef),
      rawRef,
      expectedFilename: extractFilenameFromRef(rawRef) || meta.suggestedR2Filename,
      localDirectory: bundleAssets?.localDirectory?.trim() || undefined,
      r2Folder,
      suggestedR2Filename: meta.suggestedR2Filename,
    });
  }

  return pending;
}

function normalizeAppLegalGroup(
  rawGroup: Partial<StoredAppLegalGroup>,
  existing: StoredAppLegalGroup | null,
  currentSiteData: SiteData,
  fallbackAppName?: string,
  fallbackAppId?: string
): StoredAppLegalGroup {
  const defaultCompany = currentSiteData.settings.company.name;
  const defaultEmail = currentSiteData.settings.company.email;

  const appName =
    typeof rawGroup.appName === 'string' && rawGroup.appName.trim()
      ? rawGroup.appName.trim()
      : existing?.appName ?? fallbackAppName ?? '';

  const slugSource =
    (typeof rawGroup.slug === 'string' && rawGroup.slug.trim()) ||
    existing?.slug ||
    (typeof rawGroup.appId === 'string' && rawGroup.appId.trim()) ||
    fallbackAppId ||
    appName;
  const slug = slugify(slugSource);

  const appId = slugify(
    (typeof rawGroup.appId === 'string' && rawGroup.appId.trim()) ||
      existing?.appId ||
      fallbackAppId ||
      slug
  );

  const id =
    existing?.id ||
    slugify((typeof rawGroup.id === 'string' && rawGroup.id.trim()) || appId || slug);

  const routeAliases = Array.isArray(rawGroup.routeAliases)
    ? rawGroup.routeAliases
        .map((r) => normalizeRouteString(String(r)))
        .filter(Boolean)
    : existing?.routeAliases;

  const rawPages = Array.isArray(rawGroup.pages) ? rawGroup.pages : existing?.pages ?? [];
  const pages: StoredAppDocumentPage[] = rawPages.map((rawPage, idx) => {
    const p = (rawPage && typeof rawPage === 'object' ? rawPage : {}) as Partial<StoredAppDocumentPage>;
    const route = normalizeRouteString(typeof p.route === 'string' ? p.route : '');
    const routeLast = route.split('/').filter(Boolean).pop() ?? '';
    const title = typeof p.title === 'string' ? p.title.trim() : '';
    const label = typeof p.label === 'string' ? p.label.trim() : title;
    const pageId =
      (typeof p.id === 'string' && slugify(p.id)) ||
      (route === `/${slug}` ? 'overview' : slugify(routeLast || label || title)) ||
      `page-${idx + 1}`;

    return {
      id: pageId,
      label,
      title,
      route,
      ...(p.hideInDirectory ? { hideInDirectory: true } : {}),
      document: normalizeLegalDocument(
        p.document,
        existing?.pages[idx]?.document.company || defaultCompany,
        existing?.pages[idx]?.document.contactEmail || defaultEmail
      ),
    };
  });

  return {
    id,
    appId,
    appName,
    slug,
    ...(routeAliases && routeAliases.length > 0 ? { routeAliases } : {}),
    order:
      typeof rawGroup.order === 'number'
        ? rawGroup.order
        : existing?.order ?? currentSiteData.appLegalGroups.length,
    published:
      typeof rawGroup.published === 'boolean'
        ? rawGroup.published
        : existing?.published ?? true,
    pages,
  };
}

function normalizeStudioLegalPage(
  rawPage: Partial<StoredStudioLegalPage>,
  existing: StoredStudioLegalPage | null,
  currentSiteData: SiteData
): StoredStudioLegalPage {
  const defaultCompany = currentSiteData.settings.company.name;
  const defaultEmail = currentSiteData.settings.company.email;

  const route = normalizeRouteString(
    typeof rawPage.route === 'string' ? rawPage.route : existing?.route ?? ''
  );
  const title =
    typeof rawPage.title === 'string' ? rawPage.title.trim() : existing?.title ?? '';
  const label =
    typeof rawPage.label === 'string' && rawPage.label.trim()
      ? rawPage.label.trim()
      : existing?.label || title;

  const routeSegment = route.split('/').filter(Boolean).join('-');
  const id =
    existing?.id ||
    slugify((typeof rawPage.id === 'string' && rawPage.id.trim()) || routeSegment || title);

  const linkedAppId =
    rawPage.linkedAppId === ''
      ? undefined
      : normalizeOptionalStr(rawPage.linkedAppId) ?? existing?.linkedAppId;
  const linkedAppName =
    rawPage.linkedAppName === ''
      ? undefined
      : normalizeOptionalStr(rawPage.linkedAppName) ?? existing?.linkedAppName;

  return {
    id,
    route,
    title,
    label,
    ...(linkedAppId ? { linkedAppId } : {}),
    ...(linkedAppName ? { linkedAppName } : {}),
    showInFooter:
      typeof rawPage.showInFooter === 'boolean'
        ? rawPage.showInFooter
        : existing?.showInFooter ?? true,
    order:
      typeof rawPage.order === 'number'
        ? rawPage.order
        : existing?.order ?? currentSiteData.studioLegalPages.length,
    document: normalizeLegalDocument(
      rawPage.document,
      existing?.document.company || defaultCompany,
      existing?.document.contactEmail || defaultEmail
    ),
  };
}

function findExistingLegalGroup(
  rawGroup: Partial<StoredAppLegalGroup>,
  groups: StoredAppLegalGroup[]
): StoredAppLegalGroup | null {
  const rawId = typeof rawGroup.id === 'string' ? slugify(rawGroup.id) : '';
  const rawAppId = typeof rawGroup.appId === 'string' ? slugify(rawGroup.appId) : '';
  const rawSlug = typeof rawGroup.slug === 'string' ? slugify(rawGroup.slug) : '';

  return (
    (rawId && groups.find((g) => g.id === rawId)) ||
    (rawAppId && groups.find((g) => g.appId === rawAppId)) ||
    (rawSlug && groups.find((g) => g.slug === rawSlug)) ||
    null
  );
}

function findExistingStudioPage(
  rawPage: Partial<StoredStudioLegalPage>,
  pages: StoredStudioLegalPage[]
): StoredStudioLegalPage | null {
  const rawId = typeof rawPage.id === 'string' ? slugify(rawPage.id) : '';
  const rawRoute = typeof rawPage.route === 'string' ? normalizeRouteString(rawPage.route) : '';

  return (
    (rawId && pages.find((p) => p.id === rawId)) ||
    (rawRoute && pages.find((p) => normalizeRouteString(p.route) === rawRoute)) ||
    null
  );
}

function detectRawBundle(parsed: Record<string, unknown>): CmsImportBundle | null {
  if ('app' in parsed || 'legalGroup' in parsed || 'studioLegalPage' in parsed) {
    return parsed as CmsImportBundle;
  }

  // Raw single App object
  if (
    (typeof parsed.name === 'string' || typeof parsed.id === 'string') &&
    ('tagline' in parsed ||
      'platforms' in parsed ||
      'coverImage' in parsed ||
      'icon' in parsed ||
      'version' in parsed ||
      'updatedOn' in parsed ||
      'description' in parsed ||
      'highlights' in parsed ||
      'appStoreUrl' in parsed ||
      'googlePlayUrl' in parsed)
  ) {
    return {
      schemaVersion: CMS_SCHEMA_VERSION,
      app: parsed as Partial<StoredAppProduct>,
    };
  }

  // Raw single AppLegalGroup object
  if (Array.isArray(parsed.pages) && ('slug' in parsed || 'appName' in parsed)) {
    return {
      schemaVersion: CMS_SCHEMA_VERSION,
      legalGroup: parsed as Partial<StoredAppLegalGroup>,
    };
  }

  // Raw single StudioLegalPage object
  if (typeof parsed.route === 'string' && parsed.document && typeof parsed.document === 'object') {
    return {
      schemaVersion: CMS_SCHEMA_VERSION,
      studioLegalPage: parsed as Partial<StoredStudioLegalPage>,
    };
  }

  return null;
}

export function parseCmsImportJson(
  rawText: string,
  currentSiteData: SiteData
): { plan?: ResolvedImportPlan; parseError?: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { parseError: 'Nội dung JSON đang trống.' };
  }

  let rawParsed: unknown;
  try {
    rawParsed = JSON.parse(trimmed);
  } catch (err) {
    return {
      parseError: `JSON không hợp lệ: ${err instanceof Error ? err.message : 'Lỗi cú pháp'}`,
    };
  }

  if (!rawParsed || typeof rawParsed !== 'object' || Array.isArray(rawParsed)) {
    return { parseError: 'JSON gốc phải là một object ({ ... }).' };
  }

  const record = rawParsed as Record<string, unknown>;
  if ('settings' in record && Array.isArray(record.apps)) {
    return {
      parseError:
        'Đây là file JSON Backup toàn bộ website. Hãy dùng mục "Import JSON Backup" ở tab Cài đặt & Đồng bộ, hoặc nhập bundle cho từng App / Legal.',
    };
  }

  if (
    typeof record.schemaVersion === 'number' &&
    record.schemaVersion > CMS_SCHEMA_VERSION
  ) {
    return {
      parseError: `schemaVersion ${record.schemaVersion} chưa được hỗ trợ (hệ thống hỗ trợ tối đa v${CMS_SCHEMA_VERSION}).`,
    };
  }

  const bundle = detectRawBundle(record);
  if (!bundle || (!bundle.app && !bundle.legalGroup && !bundle.studioLegalPage)) {
    return {
      parseError:
        'Không nhận diện được dữ liệu App hoặc Legal trong JSON. Cần có ít nhất một trường "app", "legalGroup" hoặc "studioLegalPage".',
    };
  }

  const warnings: string[] = [];
  let appTarget: ResolvedAppTarget | undefined;
  let legalGroupTarget: ResolvedLegalGroupTarget | undefined;
  let studioLegalTarget: ResolvedStudioLegalTarget | undefined;
  let pendingAssets: PendingLocalAsset[] = [];

  if (bundle.app) {
    const cleanAppId = slugify(
      (typeof bundle.app.id === 'string' && bundle.app.id) ||
        (typeof bundle.app.name === 'string' ? bundle.app.name : '')
    );
    const existing = cleanAppId
      ? currentSiteData.apps.find((a) => a.id === cleanAppId) ?? null
      : null;
    const next = normalizeAppProduct(
      bundle.app,
      existing,
      currentSiteData.apps.length
    );
    const mode: 'create' | 'update' = existing ? 'update' : 'create';

    if (bundle.mode === 'create' && existing) {
      warnings.push(
        `JSON ghi mode="create" nhưng App ID "${next.id}" đã tồn tại — hệ thống chuyển sang chế độ Cập nhật & hiện bảng so sánh.`
      );
    } else if (bundle.mode === 'update' && !existing) {
      warnings.push(
        `JSON ghi mode="update" nhưng chưa có App ID "${next.id}" — hệ thống sẽ tạo mới ứng dụng này.`
      );
    }

    pendingAssets = collectPendingAssets(next, bundle.assets);

    appTarget = {
      mode,
      existing,
      next,
      diff: existing ? computeAppDiff(existing, next) : null,
    };
  }

  if (bundle.legalGroup) {
    const existing = findExistingLegalGroup(bundle.legalGroup, currentSiteData.appLegalGroups);
    const next = normalizeAppLegalGroup(
      bundle.legalGroup,
      existing,
      currentSiteData,
      appTarget?.next.name,
      appTarget?.next.id
    );
    const mode: 'create' | 'update' = existing ? 'update' : 'create';

    if (bundle.mode === 'create' && existing) {
      warnings.push(
        `Bộ Legal "${next.appName}" (id: "${existing.id}", slug: "/${existing.slug}") đã tồn tại — hệ thống hiện so sánh Trước / Sau để cập nhật.`
      );
    } else if (bundle.mode === 'update' && !existing) {
      warnings.push(
        `JSON ghi mode="update" nhưng chưa tìm thấy bộ Legal cho "${next.appName || next.slug}" — hệ thống sẽ tạo bộ Legal mới.`
      );
    }

    legalGroupTarget = {
      mode,
      existing,
      next,
      diff: existing ? computeLegalGroupDiff(existing, next) : null,
    };
  }

  if (bundle.studioLegalPage) {
    const existing = findExistingStudioPage(
      bundle.studioLegalPage,
      currentSiteData.studioLegalPages
    );
    const next = normalizeStudioLegalPage(bundle.studioLegalPage, existing, currentSiteData);
    const mode: 'create' | 'update' = existing ? 'update' : 'create';

    if (bundle.mode === 'create' && existing) {
      warnings.push(
        `Trang Studio Legal "${existing.route}" đã tồn tại — hệ thống hiện so sánh Trước / Sau để cập nhật.`
      );
    } else if (bundle.mode === 'update' && !existing) {
      warnings.push(
        `JSON ghi mode="update" nhưng chưa có trang Studio Legal "${next.route}" — hệ thống sẽ tạo trang mới.`
      );
    }

    studioLegalTarget = {
      mode,
      existing,
      next,
      diff: existing ? computeStudioLegalDiff(existing, next) : null,
    };
  }

  return {
    plan: {
      sourceProject: bundle.sourceProject,
      generatedAt: bundle.generatedAt,
      assets: bundle.assets,
      appTarget,
      legalGroupTarget,
      studioLegalTarget,
      pendingAssets,
      warnings,
    },
  };
}

export function matchFilesToAssetSlots(
  files: File[],
  pendingAssets: PendingLocalAsset[]
): Partial<Record<AssetSlot, File>> {
  const imageFiles = files.filter(
    (f) => f.type.startsWith('image/') || IMAGE_EXT_REGEX.test(f.name)
  );
  if (imageFiles.length === 0 || pendingAssets.length === 0) {
    return {};
  }

  const matched: Partial<Record<AssetSlot, File>> = {};
  const usedFiles = new Set<File>();

  // Pass 1: exact basename match against expectedFilename
  for (const pending of pendingAssets) {
    const targetName = pending.expectedFilename.trim().toLowerCase();
    if (!targetName) continue;
    const hit = imageFiles.find(
      (f) => !usedFiles.has(f) && f.name.toLowerCase() === targetName
    );
    if (hit) {
      matched[pending.slot] = hit;
      usedFiles.add(hit);
    }
  }

  // Pass 2: stem heuristic fallback
  const stemPatterns: Record<AssetSlot, RegExp> = {
    icon: /(^|[-_/])icon/i,
    coverImage: /(^|[-_/])(cover|feature)/i,
    screenshot: /(^|[-_/])(preview|screenshot|screen)/i,
  };

  for (const pending of pendingAssets) {
    if (matched[pending.slot]) continue;
    const pattern = stemPatterns[pending.slot];
    const hit = imageFiles.find((f) => !usedFiles.has(f) && pattern.test(f.name));
    if (hit) {
      matched[pending.slot] = hit;
      usedFiles.add(hit);
    }
  }

  return matched;
}

export function validateImportPlan(
  plan: ResolvedImportPlan,
  currentSiteData: SiteData,
  attachedFiles: Partial<Record<AssetSlot, File>>,
  resolvedUploadedUrls: Partial<Record<AssetSlot, string>> = {}
): ValidateImportResult {
  const errors: ValidationErrors = {};
  const missingAssets: PendingLocalAsset[] = [];

  if (plan.appTarget) {
    const appCandidate: StoredAppProduct = { ...plan.appTarget.next };

    for (const pending of plan.pendingAssets) {
      const uploadedUrl = resolvedUploadedUrls[pending.slot];
      if (uploadedUrl) {
        appCandidate[pending.slot] = uploadedUrl;
      } else if (attachedFiles[pending.slot]) {
        appCandidate[pending.slot] = `https://pending-r2-upload.local/${pending.suggestedR2Filename}`;
      } else if (pending.required) {
        missingAssets.push(pending);
      }
    }

    const appErrors = validateAppProduct(appCandidate, {
      isNew: plan.appTarget.mode === 'create',
      existingIds: currentSiteData.apps.map((a) => a.id),
    });

    for (const pending of missingAssets) {
      appErrors[pending.slot] =
        `Chưa có file ảnh "${pending.expectedFilename}" (tham chiếu "${pending.rawRef}"). Hãy kéo thả hoặc chọn ảnh từ máy để upload lên R2.`;
    }

    for (const [key, msg] of Object.entries(appErrors)) {
      errors[`app.${key}`] = msg;
    }
  }

  const incomingStudioRoute = plan.studioLegalTarget
    ? [plan.studioLegalTarget.next.route]
    : [];
  const updatingStudioId = plan.studioLegalTarget?.existing?.id;

  if (plan.legalGroupTarget) {
    const updatingGroupId = plan.legalGroupTarget.existing?.id;
    const otherGroupRoutes = [
      ...currentSiteData.studioLegalPages
        .filter((p) => p.id !== updatingStudioId)
        .map((p) => p.route),
      ...incomingStudioRoute,
      ...currentSiteData.appLegalGroups
        .filter((g) => g.id !== updatingGroupId)
        .flatMap((g) => g.pages.map((p) => p.route)),
    ];

    const groupErrors = validateAppLegalGroup(plan.legalGroupTarget.next, {
      otherGroupRoutes,
    });
    for (const [key, msg] of Object.entries(groupErrors)) {
      errors[`legalGroup.${key}`] = msg;
    }
  }

  if (plan.studioLegalTarget) {
    const updatingGroupId = plan.legalGroupTarget?.existing?.id;
    const incomingGroupRoutes = plan.legalGroupTarget
      ? plan.legalGroupTarget.next.pages.map((p) => p.route)
      : [];
    const otherRoutes = [
      ...currentSiteData.appLegalGroups
        .filter((g) => g.id !== updatingGroupId)
        .flatMap((g) => g.pages.map((p) => p.route)),
      ...incomingGroupRoutes,
      ...currentSiteData.studioLegalPages
        .filter((p) => p.id !== updatingStudioId)
        .map((p) => p.route),
    ];

    const studioErrors = validateStudioLegalPage(plan.studioLegalTarget.next, {
      otherRoutes,
    });
    for (const [key, msg] of Object.entries(studioErrors)) {
      errors[`studioLegalPage.${key}`] = msg;
    }
  }

  return {
    errors,
    missingAssets,
    isValid: Object.keys(errors).length === 0 && missingAssets.length === 0,
  };
}

export function buildPreviewSiteData(
  base: SiteData,
  overrides: {
    settings?: SiteSettings;
    app?: StoredAppProduct | null;
    legalGroup?: StoredAppLegalGroup | null;
    studioLegalPage?: StoredStudioLegalPage | null;
    forcePublishPreviewTargets?: boolean;
  }
): SiteData {
  const forcePublish = overrides.forcePublishPreviewTargets ?? true;
  let nextApps = base.apps;
  let nextGroups = base.appLegalGroups;
  let nextStudioPages = base.studioLegalPages;

  if (overrides.app) {
    const previewApp: StoredAppProduct = forcePublish
      ? { ...overrides.app, published: true }
      : { ...overrides.app };
    const exists = base.apps.some((a) => a.id === previewApp.id);
    nextApps = exists
      ? base.apps.map((a) => (a.id === previewApp.id ? previewApp : a))
      : [...base.apps, previewApp];
  }

  if (overrides.legalGroup) {
    const previewGroup: StoredAppLegalGroup = forcePublish
      ? { ...overrides.legalGroup, published: true }
      : { ...overrides.legalGroup };
    const exists = base.appLegalGroups.some((g) => g.id === previewGroup.id);
    nextGroups = exists
      ? base.appLegalGroups.map((g) => (g.id === previewGroup.id ? previewGroup : g))
      : [...base.appLegalGroups, previewGroup];
  }

  if (overrides.studioLegalPage) {
    const previewPage = { ...overrides.studioLegalPage };
    const exists = base.studioLegalPages.some((p) => p.id === previewPage.id);
    nextStudioPages = exists
      ? base.studioLegalPages.map((p) => (p.id === previewPage.id ? previewPage : p))
      : [...base.studioLegalPages, previewPage];
  }

  return {
    settings: overrides.settings ?? base.settings,
    apps: nextApps,
    appLegalGroups: nextGroups,
    studioLegalPages: nextStudioPages,
  };
}

export function buildSampleCmsBundle(
  companyName = 'Master Dev',
  contactEmail = 'nganmaster13@gmail.com'
): CmsImportBundle {
  const today = getTodayDisplayDate();
  return {
    $schema: CMS_SCHEMA_ID,
    schemaVersion: CMS_SCHEMA_VERSION,
    mode: 'auto',
    sourceProject: 'example-app',
    assets: {
      localDirectory: './master-dev-release/example-app/assets',
      r2Folder: 'apps/example-app',
      files: {
        icon: 'icon.webp',
        coverImage: 'cover.webp',
        screenshot: 'preview.webp',
      },
    },
    app: {
      id: 'example-app',
      name: 'Example App: Smart Utility',
      tagline: 'A fast, offline-first utility app built for everyday work.',
      category: 'Utilities',
      platforms: ['iPhone', 'iPad'],
      accentColor: '#308b84',
      isFlagship: false,
      published: true,
      icon: './assets/icon.webp',
      coverImage: './assets/cover.webp',
      screenshot: './assets/preview.webp',
      description:
        'Example App keeps all your preferences and work offline on your device without accounts or ads.',
      highlights: [
        'Fast offline tools with zero account sign-in',
        'Clean, responsive interface designed for phones and tablets',
        'Privacy-first design with data stored locally on your device',
      ],
      version: '1.0.0',
      updatedOn: today,
    },
    legalGroup: {
      id: 'example-app',
      appId: 'example-app',
      appName: 'Example App',
      slug: 'example-app',
      published: true,
      pages: [
        {
          id: 'policy',
          label: 'Privacy',
          title: 'Privacy Policy',
          route: '/example-app/policy',
          document: {
            company: companyName,
            contactEmail,
            lastUpdated: today,
            introduction: `This Privacy Policy explains how **Example App**, developed by ${companyName}, handles information on your device.`,
            sections: [
              {
                id: 'summary',
                title: '1. Summary',
                content: `- Works offline without an account.\n- Contains no ads or third-party tracking SDKs.\n- Email [${contactEmail}](mailto:${contactEmail}) if you need help.`,
              },
              {
                id: 'contact',
                title: '2. Contact',
                content: `${companyName}\nEmail: [${contactEmail}](mailto:${contactEmail})`,
              },
            ],
          },
        },
        {
          id: 'terms',
          label: 'Terms',
          title: 'Terms of Use',
          route: '/example-app/terms',
          document: {
            company: companyName,
            contactEmail,
            lastUpdated: today,
            introduction: `These Terms of Use govern your use of **Example App**, developed by ${companyName}. Read our [Privacy Policy](/example-app/policy) for privacy details.`,
            sections: [
              {
                id: 'licence',
                title: '1. Licence',
                content:
                  'We grant you a limited, personal, non-exclusive, revocable licence to use Example App on compatible devices you own or control.',
              },
              {
                id: 'contact',
                title: '2. Contact',
                content: `Questions? Contact [${contactEmail}](mailto:${contactEmail}).`,
              },
            ],
          },
        },
        {
          id: 'support',
          label: 'Support',
          title: 'Support',
          route: '/example-app/support',
          document: {
            company: companyName,
            contactEmail,
            lastUpdated: today,
            introduction: `Need help with **Example App**? Email [${contactEmail}](mailto:${contactEmail}) with your device model and app version.`,
            sections: [
              {
                id: 'faq',
                title: 'Frequently Asked Questions',
                content: `- **Does Example App work offline?** Yes, all core tools run locally on your device.\n- **How do I delete my data?** Clear app data or uninstall the app.`,
              },
            ],
          },
        },
      ],
    },
  };
}
