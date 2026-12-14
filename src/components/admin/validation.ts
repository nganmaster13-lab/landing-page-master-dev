import type {
  SiteSettings,
  StoredAppLegalGroup,
  StoredAppProduct,
  StoredLegalDocument,
  StoredStudioLegalPage,
} from '../../types';

export type ValidationErrors = Record<string, string>;

const MONTH_INDEX_BY_NAME: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

function isValidCalendarDate(year: number, monthIndex: number, day: number): boolean {
  if (year < 1990 || year > 2100 || monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return false;
  }
  const d = new Date(Date.UTC(year, monthIndex, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === monthIndex &&
    d.getUTCDate() === day
  );
}

function toIsoString(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function parseDisplayDateToIso(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    return isValidCalendarDate(year, monthIndex, day) ? trimmed : '';
  }

  const displayMatch = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(trimmed);
  if (displayMatch) {
    const monthIndex = MONTH_INDEX_BY_NAME[displayMatch[1].toLowerCase()];
    const day = Number(displayMatch[2]);
    const year = Number(displayMatch[3]);
    if (monthIndex !== undefined && isValidCalendarDate(year, monthIndex, day)) {
      return toIsoString(year, monthIndex, day);
    }
  }

  return '';
}

export function formatIsoToDisplayDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (!isValidCalendarDate(year, monthIndex, day)) return '';
  return new Date(Date.UTC(year, monthIndex, day)).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTodayDisplayDate(): string {
  const now = new Date();
  return formatIsoToDisplayDate(
    toIsoString(now.getFullYear(), now.getMonth(), now.getDate())
  );
}

export function validateDisplayDate(
  value: string | undefined,
  options: { required?: boolean; allowMonthYear?: boolean } = {}
): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return options.required ? 'Ngày không được để trống.' : null;
  }

  if (parseDisplayDateToIso(trimmed)) {
    return null;
  }

  if (options.allowMonthYear) {
    const monthYearMatch = /^([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
    if (monthYearMatch) {
      const monthIndex = MONTH_INDEX_BY_NAME[monthYearMatch[1].toLowerCase()];
      const year = Number(monthYearMatch[2]);
      if (monthIndex !== undefined && year >= 1990 && year <= 2100) {
        return null;
      }
    }
    return 'Ngày không hợp lệ. Dùng định dạng "December 14, 2026", "September 2026" hoặc "YYYY-MM-DD".';
  }

  return 'Ngày không hợp lệ. Dùng định dạng "December 14, 2026" hoặc "YYYY-MM-DD".';
}

export function validateYear(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Năm thành lập không được để trống.';
  if (!/^\d{4}$/.test(trimmed)) return 'Năm phải gồm đúng 4 chữ số (ví dụ: 2021).';
  const year = Number(trimmed);
  const maxYear = new Date().getFullYear() + 1;
  if (year < 1990 || year > maxYear) {
    return `Năm phải nằm trong khoảng 1990 – ${maxYear}.`;
  }
  return null;
}

export function validateWorkingHours(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Giờ làm việc không được để trống.';
  if (trimmed.length > 120) return 'Giờ làm việc tối đa 120 ký tự.';

  const timePattern = /\b(\d{1,2}):(\d{2})(?:\s*(AM|PM))?\b/gi;
  let match: RegExpExecArray | null;
  while ((match = timePattern.exec(trimmed)) !== null) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3]?.toUpperCase();
    if (minute < 0 || minute > 59) {
      return `Phút không hợp lệ trong "${match[0]}" (phải từ 00 đến 59).`;
    }
    if (period) {
      if (hour < 1 || hour > 12) {
        return `Giờ 12h không hợp lệ trong "${match[0]}" (phải từ 1 đến 12 ${period}).`;
      }
    } else if (hour < 0 || hour > 23) {
      return `Giờ 24h không hợp lệ trong "${match[0]}" (phải từ 00 đến 23).`;
    }
  }

  return null;
}

export function validateSemver(value?: string): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return null;
  if (!/^\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?$/.test(trimmed)) {
    return 'Phiên bản phải theo dạng số như 1.0.0 hoặc 2.1.0-beta.1.';
  }
  return null;
}

export function validateDownloads(value?: string): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return null;
  if (!/^(?:\d{1,3}(?:,\d{3})*|\d+(?:\.\d+)?[KMBkmb])\+?\s*$/.test(trimmed)) {
    return 'Lượt tải nên theo dạng số như "1,000+", "50+", hoặc "1.2M+".';
  }
  return null;
}

export function validateRating(value?: number): string | null {
  if (value === undefined || value === null || Number.isNaN(value)) return null;
  if (!Number.isFinite(value) || value < 0 || value > 5) {
    return 'Rating phải là số từ 0 đến 5.';
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(String(value))) {
    return 'Rating tối đa 2 chữ số thập phân (ví dụ: 4.9).';
  }
  return null;
}

export function validateFileSizeText(value?: string): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return null;
  if (!/^\d+(?:\.\d+)?\s*(?:KB|MB|GB)$/i.test(trimmed)) {
    return 'Dung lượng nên theo dạng "25.0 MB" hoặc "850 KB".';
  }
  return null;
}

export function validateHexColor(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Mã màu không được để trống.';
  if (!/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) {
    return 'Mã màu phải là mã Hex hợp lệ (ví dụ: #c8462a).';
  }
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Email không được để trống.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return 'Địa chỉ email không đúng định dạng.';
  }
  return null;
}

export function validateSlug(
  value: string,
  options: { required?: boolean; disallowReserved?: boolean } = {}
): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return options.required ? 'Slug / ID không được để trống.' : null;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmed)) {
    return 'Chỉ được chứa chữ thường a-z, số 0-9 và dấu gạch ngang (-), không có khoảng trắng.';
  }
  if (options.disallowReserved && (trimmed === 'admin' || trimmed === 'api')) {
    return `"${trimmed}" là đường dẫn hệ thống, vui lòng chọn tên khác.`;
  }
  return null;
}

export function validateRoutePath(value: string): string | null {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return 'Đường dẫn URL không được để trống.';
  if (!trimmed.startsWith('/')) return 'Đường dẫn URL phải bắt đầu bằng dấu "/".';
  if (trimmed.includes('//')) return 'Đường dẫn URL không được chứa dấu "//".';
  if (trimmed === '/') return 'Không thể dùng route trang chủ "/" cho trang pháp lý.';
  if (trimmed === '/admin' || trimmed.startsWith('/admin/') || trimmed === '/api' || trimmed.startsWith('/api/')) {
    return 'Không thể dùng route hệ thống (/admin hoặc /api).';
  }
  if (!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?$/.test(trimmed)) {
    return 'Route chỉ được chứa chữ thường a-z, số 0-9, dấu "-" và "/" (ví dụ: /my-app/policy).';
  }
  return null;
}

export function validateUrl(
  value: string | undefined,
  options: { required?: boolean; allowedHosts?: string[]; label?: string } = {}
): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return options.required ? `${options.label ?? 'URL'} không được để trống.` : null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return `${options.label ?? 'URL'} không đúng định dạng (cần bắt đầu bằng https://).`;
  }

  const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(isLocalhost && parsed.protocol === 'http:')) {
    return `${options.label ?? 'URL'} phải dùng giao thức https://.`;
  }

  if (options.allowedHosts && options.allowedHosts.length > 0) {
    const hostOk = options.allowedHosts.some(
      (allowed) => parsed.hostname === allowed || parsed.hostname.endsWith(`.${allowed}`)
    );
    if (!hostOk) {
      return `${options.label ?? 'URL'} phải thuộc tên miền ${options.allowedHosts.join(' hoặc ')}.`;
    }
  }

  return null;
}

export function validateImageUrl(
  value: string | undefined,
  options: { required?: boolean; label?: string } = {}
): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return options.required ? `${options.label ?? 'Ảnh'} không được để trống.` : null;
  }
  if (trimmed.startsWith('data:image/')) {
    return null;
  }
  if (/^\/(?:apps|brand)\/[a-zA-Z0-9._/-]+$/.test(trimmed) && !trimmed.includes('..')) {
    return null;
  }
  return validateUrl(trimmed, { required: options.required, label: options.label ?? 'URL ảnh' });
}

export function validateR2Folder(value: string): string | null {
  const trimmed = value.trim().replace(/^\/+|\/+$/g, '');
  if (!trimmed) return 'Thư mục R2 không được để trống.';
  if (trimmed.includes('..') || trimmed.includes('\\') || trimmed.includes('//')) {
    return 'Thư mục R2 không được chứa "..", "\\\\" hoặc "//".';
  }
  if (!/^[a-z0-9][a-z0-9/_-]*$/i.test(trimmed)) {
    return 'Thư mục R2 chỉ được chứa chữ, số, "_", "-" và "/".';
  }
  return null;
}

export function validateAppProduct(
  app: StoredAppProduct,
  options: { isNew: boolean; existingIds: string[] }
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!app.name.trim()) {
    errors.name = 'Tên ứng dụng không được để trống.';
  }

  const idErr = validateSlug(app.id, { required: true, disallowReserved: true });
  if (idErr) {
    errors.id = idErr;
  } else if (options.isNew && options.existingIds.includes(app.id.trim())) {
    errors.id = `ID "${app.id}" đã tồn tại. Vui lòng chọn ID khác.`;
  }

  if (!app.tagline.trim()) {
    errors.tagline = 'Tagline không được để trống.';
  }
  if (!app.category.trim()) {
    errors.category = 'Danh mục không được để trống.';
  }
  if (app.platforms.length === 0) {
    errors.platforms = 'Vui lòng chọn ít nhất 1 nền tảng.';
  }

  const versionErr = validateSemver(app.version);
  if (versionErr) errors.version = versionErr;

  const downloadsErr = validateDownloads(app.downloads);
  if (downloadsErr) errors.downloads = downloadsErr;

  const ratingErr = validateRating(app.rating);
  if (ratingErr) errors.rating = ratingErr;

  const sizeErr = validateFileSizeText(app.size);
  if (sizeErr) errors.size = sizeErr;

  const updatedOnErr = validateDisplayDate(app.updatedOn, { required: false });
  if (updatedOnErr) errors.updatedOn = updatedOnErr;

  const colorErr = validateHexColor(app.accentColor);
  if (colorErr) errors.accentColor = colorErr;

  const appStoreErr = validateUrl(app.appStoreUrl, {
    allowedHosts: ['apple.com'],
    label: 'App Store URL',
  });
  if (appStoreErr) errors.appStoreUrl = appStoreErr;

  const playErr = validateUrl(app.googlePlayUrl, {
    allowedHosts: ['play.google.com'],
    label: 'Google Play URL',
  });
  if (playErr) errors.googlePlayUrl = playErr;

  const isPublished = app.published !== false;
  const iconErr = validateImageUrl(app.icon, { required: isPublished, label: 'App Icon' });
  if (iconErr) errors.icon = iconErr;

  const coverErr = validateImageUrl(app.coverImage, {
    required: isPublished,
    label: 'Cover Image',
  });
  if (coverErr) errors.coverImage = coverErr;

  const screenshotErr = validateImageUrl(app.screenshot, {
    required: false,
    label: 'Screenshot',
  });
  if (screenshotErr) errors.screenshot = screenshotErr;

  if (isPublished && !app.description.trim()) {
    errors.description = 'Mô tả chi tiết không được để trống khi đang bật hiển thị công khai.';
  }

  return errors;
}

function normalizeRouteKey(route: string): string {
  return route.trim().toLowerCase().replace(/\/+$/, '') || '/';
}

export function validateLegalDocument(
  doc: StoredLegalDocument,
  meta: { title: string; label: string; route: string },
  options: { otherRoutes?: string[]; prefix?: string } = {}
): ValidationErrors {
  const errors: ValidationErrors = {};
  const p = options.prefix ?? '';

  if (!meta.title.trim()) errors[`${p}title`] = 'Tiêu đề trang không được để trống.';
  if (!meta.label.trim()) errors[`${p}label`] = 'Nhãn hiển thị không được để trống.';

  const routeErr = validateRoutePath(meta.route);
  if (routeErr) {
    errors[`${p}route`] = routeErr;
  } else if (options.otherRoutes) {
    const normalized = normalizeRouteKey(meta.route);
    if (options.otherRoutes.some((r) => normalizeRouteKey(r) === normalized)) {
      errors[`${p}route`] = `Route "${normalized}" bị trùng với một trang khác.`;
    }
  }

  if (!doc.company.trim()) errors[`${p}company`] = 'Tên đơn vị / Company không được để trống.';

  const emailErr = validateEmail(doc.contactEmail);
  if (emailErr) errors[`${p}contactEmail`] = emailErr;

  const lastUpdatedErr = validateDisplayDate(doc.lastUpdated, { allowMonthYear: true });
  if (lastUpdatedErr) errors[`${p}lastUpdated`] = lastUpdatedErr;

  const effectiveDateErr = validateDisplayDate(doc.effectiveDate, { allowMonthYear: true });
  if (effectiveDateErr) errors[`${p}effectiveDate`] = effectiveDateErr;

  if (!doc.introduction.trim() && doc.sections.length === 0) {
    errors[`${p}introduction`] = 'Tài liệu cần có Phần mở đầu hoặc ít nhất 1 mục nội dung.';
  }

  const seenSectionIds = new Set<string>();
  doc.sections.forEach((sec, idx) => {
    const sp = `${p}sections.${idx}.`;
    if (!sec.title.trim()) {
      errors[`${sp}title`] = `Mục #${idx + 1}: Tiêu đề mục không được để trống.`;
    }
    const secIdErr = validateSlug(sec.id, { required: true });
    if (secIdErr) {
      errors[`${sp}id`] = `Mục #${idx + 1}: ${secIdErr}`;
    } else if (seenSectionIds.has(sec.id.trim())) {
      errors[`${sp}id`] = `Mục #${idx + 1}: Anchor ID "${sec.id}" bị trùng trong cùng tài liệu.`;
    } else {
      seenSectionIds.add(sec.id.trim());
    }

    if (!sec.content.trim()) {
      errors[`${sp}content`] = `Mục #${idx + 1}: Nội dung không được để trống.`;
    }
  });

  return errors;
}

export function validateAppLegalGroup(
  group: StoredAppLegalGroup,
  options: { otherGroupRoutes: string[] }
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!group.appName.trim()) {
    errors.appName = 'Tên App hiển thị không được để trống.';
  }

  const appIdErr = validateSlug(group.appId, { required: true });
  if (appIdErr) errors.appId = appIdErr;

  const slugErr = validateSlug(group.slug, { required: true, disallowReserved: true });
  if (slugErr) errors.slug = slugErr;

  for (const alias of group.routeAliases ?? []) {
    const aliasErr = validateRoutePath(alias.startsWith('/') ? alias : `/${alias}`);
    if (aliasErr) {
      errors.routeAliases = `Route alias "${alias}": ${aliasErr}`;
      break;
    }
  }

  if (group.pages.length === 0) {
    errors.pages = 'Bộ Legal phải có ít nhất 1 trang.';
    return errors;
  }

  group.pages.forEach((page, idx) => {
    const siblingRoutes = group.pages
      .filter((_, j) => j !== idx)
      .map((p) => p.route);
    const pageErrors = validateLegalDocument(
      page.document,
      { title: page.title, label: page.label, route: page.route },
      {
        otherRoutes: [...options.otherGroupRoutes, ...siblingRoutes],
        prefix: `pages.${idx}.`,
      }
    );
    Object.assign(errors, pageErrors);
  });

  return errors;
}

export function validateStudioLegalPage(
  page: StoredStudioLegalPage,
  options: { otherRoutes: string[] }
): ValidationErrors {
  const errors = validateLegalDocument(
    page.document,
    { title: page.title, label: page.label, route: page.route },
    { otherRoutes: options.otherRoutes }
  );

  if (page.linkedAppId) {
    const linkedErr = validateSlug(page.linkedAppId, { required: false });
    if (linkedErr) errors.linkedAppId = linkedErr;
  }

  return errors;
}

export function validateSiteSettings(settings: SiteSettings): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!settings.company.name.trim()) errors['company.name'] = 'Tên Studio không được để trống.';
  if (!settings.company.legalName.trim()) {
    errors['company.legalName'] = 'Tên pháp lý không được để trống.';
  }
  if (!settings.company.tagline.trim()) errors['company.tagline'] = 'Tagline chính không được để trống.';
  if (!settings.company.subtagline.trim()) {
    errors['company.subtagline'] = 'Sub-tagline không được để trống.';
  }
  if (!settings.company.badge.trim()) errors['company.badge'] = 'Badge không được để trống.';
  if (!settings.company.location.trim()) errors['company.location'] = 'Location không được để trống.';

  const emailErr = validateEmail(settings.company.email);
  if (emailErr) errors['company.email'] = emailErr;

  const foundedErr = validateYear(settings.company.founded);
  if (foundedErr) errors['company.founded'] = foundedErr;

  const hoursErr = validateWorkingHours(settings.company.workingHours);
  if (hoursErr) errors['company.workingHours'] = hoursErr;

  const logoErr = validateImageUrl(settings.brandLogoUrl, {
    required: true,
    label: 'Logo thương hiệu',
  });
  if (logoErr) errors.brandLogoUrl = logoErr;

  const appStoreErr = validateUrl(settings.stores.appStore.url, {
    required: settings.stores.appStore.isConfigured,
    allowedHosts: settings.stores.appStore.isConfigured ? ['apple.com'] : undefined,
    label: 'Apple App Store URL',
  });
  if (appStoreErr) errors['stores.appStore.url'] = appStoreErr;

  const googlePlayErr = validateUrl(settings.stores.googlePlay.url, {
    required: settings.stores.googlePlay.isConfigured,
    allowedHosts: settings.stores.googlePlay.isConfigured ? ['play.google.com'] : undefined,
    label: 'Google Play URL',
  });
  if (googlePlayErr) errors['stores.googlePlay.url'] = googlePlayErr;

  settings.metrics.forEach((m, idx) => {
    if (!m.value.trim()) errors[`metrics.${idx}.value`] = `Chỉ số #${idx + 1}: Giá trị không được để trống.`;
    if (!m.label.trim()) errors[`metrics.${idx}.label`] = `Chỉ số #${idx + 1}: Nhãn không được để trống.`;
  });

  settings.pillars.forEach((p, idx) => {
    if (!p.title.trim()) errors[`pillars.${idx}.title`] = `Nguyên tắc #${idx + 1}: Tiêu đề không được để trống.`;
    if (!p.description.trim()) {
      errors[`pillars.${idx}.description`] = `Nguyên tắc #${idx + 1}: Mô tả không được để trống.`;
    }
  });

  settings.faq.forEach((f, idx) => {
    if (!f.question.trim()) errors[`faq.${idx}.question`] = `FAQ #${idx + 1}: Câu hỏi không được để trống.`;
    if (!f.answer.trim()) errors[`faq.${idx}.answer`] = `FAQ #${idx + 1}: Câu trả lời không được để trống.`;
  });

  return errors;
}
