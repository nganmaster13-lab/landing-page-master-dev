import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatIsoToDisplayDate,
  parseDisplayDateToIso,
  validateAppLegalGroup,
  validateAppProduct,
  validateDisplayDate,
  validateDownloads,
  validateEmail,
  validateFileSizeText,
  validateHexColor,
  validateR2Folder,
  validateRating,
  validateRoutePath,
  validateSemver,
  validateSiteSettings,
  validateSlug,
  validateStudioLegalPage,
  validateUrl,
  validateWorkingHours,
  validateYear,
} from '../src/components/admin/validation';
import { defaultSiteData } from '../src/data/defaultSiteData';

test('date and time validators handle calendar dates, leap years, Month YYYY, and clock times', () => {
  assert.equal(formatIsoToDisplayDate('2026-12-14'), 'December 14, 2026');
  assert.equal(parseDisplayDateToIso('December 14, 2026'), '2026-12-14');
  assert.equal(parseDisplayDateToIso('February 29, 2024'), '2024-02-29');
  assert.equal(parseDisplayDateToIso('February 30, 2026'), '');

  assert.equal(validateDisplayDate('December 14, 2026'), null);
  assert.equal(validateDisplayDate('2026-12-14'), null);
  assert.ok(validateDisplayDate('February 30, 2026'));
  assert.ok(validateDisplayDate('September 2026', { allowMonthYear: false }));
  assert.equal(validateDisplayDate('September 2026', { allowMonthYear: true }), null);

  assert.equal(validateYear('2021'), null);
  assert.ok(validateYear('21'));
  assert.ok(validateYear('1800'));

  assert.equal(validateWorkingHours('Monday – Friday: 9:00 AM – 6:00 PM UTC'), null);
  assert.equal(validateWorkingHours('Mon - Fri: 09:00 - 18:00'), null);
  assert.ok(validateWorkingHours('Monday 25:00 - 18:00'));
  assert.ok(validateWorkingHours('Monday 13:00 PM - 6:00 PM'));
  assert.ok(validateWorkingHours('Monday 09:75 AM'));
});

test('numeric and format validators reject malformed values cleanly', () => {
  assert.equal(validateSemver('1.0.0'), null);
  assert.equal(validateSemver('2.1.0-beta.1'), null);
  assert.ok(validateSemver('v1'));

  assert.equal(validateDownloads('1,000+'), null);
  assert.equal(validateDownloads('50+'), null);
  assert.equal(validateDownloads('1.2M+'), null);
  assert.ok(validateDownloads('many users'));

  assert.equal(validateRating(4.9), null);
  assert.ok(validateRating(5.5));
  assert.ok(validateRating(-1));
  assert.ok(validateRating(4.123));

  assert.equal(validateFileSizeText('25.0 MB'), null);
  assert.ok(validateFileSizeText('25 megabytes'));

  assert.equal(validateHexColor('#c8462a'), null);
  assert.equal(validateHexColor('#fff'), null);
  assert.ok(validateHexColor('red'));

  assert.equal(validateEmail('nganmaster13@gmail.com'), null);
  assert.ok(validateEmail('invalid-email'));

  assert.equal(validateSlug('my-new-app', { required: true, disallowReserved: true }), null);
  assert.ok(validateSlug('admin', { required: true, disallowReserved: true }));
  assert.ok(validateSlug('My App', { required: true }));

  assert.equal(validateRoutePath('/my-app/policy'), null);
  assert.ok(validateRoutePath('/admin/test'));
  assert.ok(validateRoutePath('no-leading-slash'));

  assert.equal(
    validateUrl('https://apps.apple.com/us/app/test/id123', { allowedHosts: ['apple.com'] }),
    null
  );
  assert.ok(validateUrl('https://evil.com/app', { allowedHosts: ['apple.com'] }));
  assert.ok(validateUrl('http://example.com'));

  assert.equal(validateR2Folder('apps/my-app'), null);
  assert.ok(validateR2Folder('../secret'));
});

test('100% of defaultSiteData passes all entity validators with zero errors', () => {
  const settingsErrors = validateSiteSettings(defaultSiteData.settings);
  assert.deepEqual(settingsErrors, {});

  for (const app of defaultSiteData.apps) {
    const appErrors = validateAppProduct(app, {
      isNew: false,
      existingIds: defaultSiteData.apps.map((a) => a.id),
    });
    assert.deepEqual(appErrors, {}, `Unexpected errors on app ${app.id}`);
  }

  for (const group of defaultSiteData.appLegalGroups) {
    const otherGroupRoutes = [
      ...defaultSiteData.studioLegalPages.map((p) => p.route),
      ...defaultSiteData.appLegalGroups
        .filter((g) => g.id !== group.id)
        .flatMap((g) => g.pages.map((p) => p.route)),
    ];
    const groupErrors = validateAppLegalGroup(group, { otherGroupRoutes });
    assert.deepEqual(groupErrors, {}, `Unexpected errors on legal group ${group.id}`);
  }

  for (const page of defaultSiteData.studioLegalPages) {
    const otherRoutes = [
      ...defaultSiteData.appLegalGroups.flatMap((g) => g.pages.map((p) => p.route)),
      ...defaultSiteData.studioLegalPages.filter((p) => p.id !== page.id).map((p) => p.route),
    ];
    const pageErrors = validateStudioLegalPage(page, { otherRoutes });
    assert.deepEqual(pageErrors, {}, `Unexpected errors on studio legal ${page.id}`);
  }
});

test('entity validators catch duplicate routes and duplicate section IDs', () => {
  const sampleGroup = structuredClone(defaultSiteData.appLegalGroups[0]);
  sampleGroup.pages[1].route = sampleGroup.pages[0].route;
  sampleGroup.pages[0].document.sections[1].id = sampleGroup.pages[0].document.sections[0].id;

  const errs = validateAppLegalGroup(sampleGroup, { otherGroupRoutes: ['/policy'] });
  assert.ok(errs['pages.0.route']);
  assert.ok(errs['pages.1.route']);
  assert.ok(errs['pages.0.sections.1.id']);
});
