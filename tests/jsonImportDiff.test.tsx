import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToString } from 'react-dom/server';
import { Footer } from '../src/components/Footer';
import { LegalPage } from '../src/components/LegalPage';
import { Navbar } from '../src/components/Navbar';
import { AppCard, AppDetailBody } from '../src/components/ProductSection';
import {
  computeAppDiff,
  computeLegalGroupDiff,
  computeLineDiff,
  computeStudioLegalDiff,
} from '../src/components/admin/diffUtils';
import {
  buildPreviewSiteData,
  buildSampleCmsBundle,
  matchFilesToAssetSlots,
  parseCmsImportJson,
  validateImportPlan,
} from '../src/components/admin/jsonImport';
import { SiteDataPreviewProvider } from '../src/context/SiteDataContext';
import { defaultSiteData } from '../src/data/defaultSiteData';
import { mergeCollectionWithDefaults } from '../src/lib/firestoreStore';

test('computeLineDiff and computeAppDiff report added, removed, and modified changes accurately', () => {
  const lineDiff = computeLineDiff('Line 1\nLine 2\nLine 3', 'Line 1\nLine 2 edited\nLine 3\nLine 4');
  assert.ok(lineDiff.some((l) => l.type === 'removed' && l.text === 'Line 2'));
  assert.ok(lineDiff.some((l) => l.type === 'added' && l.text === 'Line 2 edited'));
  assert.ok(lineDiff.some((l) => l.type === 'added' && l.text === 'Line 4'));

  const beforeApp = defaultSiteData.apps.find((a) => a.id === 'yestero')!;
  const afterApp = {
    ...beforeApp,
    version: '1.0.2',
    updatedOn: 'December 14, 2026',
    highlights: [beforeApp.highlights[0], 'New LUT pack in Studio'],
  };

  const diff = computeAppDiff(beforeApp, afterApp);
  assert.equal(diff.hasChanges, true);
  assert.equal(diff.changedCount, 3);
  const versionDiff = diff.fields.find((f) => f.key === 'version')!;
  assert.equal(versionDiff.status, 'modified');
  assert.equal(versionDiff.before, '1.0.1');
  assert.equal(versionDiff.after, '1.0.2');

  const hlDiff = diff.fields.find((f) => f.key === 'highlights')!;
  assert.equal(hlDiff.status, 'modified');
  assert.deepEqual(hlDiff.listAdded, ['New LUT pack in Studio']);
  assert.equal(hlDiff.listRemoved?.length, 3);
});

test('computeLegalGroupDiff detects added, removed, and modified pages and sections', () => {
  const beforeGroup = defaultSiteData.appLegalGroups.find((g) => g.id === 'yestero')!;
  const modifiedPages = beforeGroup.pages.map((p) => {
    if (p.id !== 'policy') return p;
    return {
      ...p,
      document: {
        ...p.document,
        lastUpdated: 'December 14, 2026',
        sections: [
          ...p.document.sections.slice(0, 1),
          {
            id: 'new-analytics',
            title: '12. New Section',
            content: 'Added privacy disclosure text.',
          },
        ],
      },
    };
  });

  const afterGroup = {
    ...beforeGroup,
    pages: [
      ...modifiedPages,
      {
        id: 'faq',
        label: 'FAQ',
        title: 'FAQ',
        route: '/yestero/faq',
        document: {
          company: 'Master Dev',
          contactEmail: 'nganmaster13@gmail.com',
          introduction: 'Quick answers.',
          sections: [],
        },
      },
    ],
  };

  const diff = computeLegalGroupDiff(beforeGroup, afterGroup);
  assert.equal(diff.hasChanges, true);
  assert.equal(diff.addedPages, 1);
  assert.equal(diff.modifiedPages, 1);
  const policyDiff = diff.pages.find((p) => p.id === 'policy')!;
  assert.equal(policyDiff.status, 'modified');
  assert.equal(policyDiff.documentDiff?.addedSections, 1);
  assert.ok((policyDiff.documentDiff?.removedSections ?? 0) > 0);
});

test('computeStudioLegalDiff reports metadata and document changes', () => {
  const beforePage = defaultSiteData.studioLegalPages[0];
  const afterPage = {
    ...beforePage,
    title: 'Studio Privacy Notice',
    document: {
      ...beforePage.document,
      lastUpdated: 'December 14, 2026',
    },
  };
  const diff = computeStudioLegalDiff(beforePage, afterPage);
  assert.equal(diff.hasChanges, true);
  assert.equal(diff.metaFields.find((f) => f.key === 'title')?.status, 'modified');
  assert.equal(
    diff.documentDiff.metaFields.find((f) => f.key === 'lastUpdated')?.status,
    'modified'
  );
});

test('parseCmsImportJson parses create bundle, detects local assets, and validates attached files', () => {
  const sample = buildSampleCmsBundle('Master Dev', 'nganmaster13@gmail.com');
  const { plan, parseError } = parseCmsImportJson(JSON.stringify(sample), defaultSiteData);
  assert.equal(parseError, undefined);
  assert.ok(plan);
  assert.equal(plan.appTarget?.mode, 'create');
  assert.equal(plan.legalGroupTarget?.mode, 'create');
  assert.equal(plan.pendingAssets.length, 3);

  // Fails validation before attaching local images
  const beforeAttach = validateImportPlan(plan, defaultSiteData, {});
  assert.equal(beforeAttach.isValid, false);
  assert.equal(beforeAttach.missingAssets.length, 3);

  // Matches dropped local files by filename and passes validation
  const fakeFiles = [
    new File(['x'], 'icon.webp', { type: 'image/webp' }),
    new File(['x'], 'cover.webp', { type: 'image/webp' }),
    new File(['x'], 'preview.webp', { type: 'image/webp' }),
  ];
  const matched = matchFilesToAssetSlots(fakeFiles, plan.pendingAssets);
  assert.ok(matched.icon);
  assert.ok(matched.coverImage);
  assert.ok(matched.screenshot);

  const afterAttach = validateImportPlan(plan, defaultSiteData, matched);
  assert.equal(afterAttach.isValid, true);
  assert.equal(afterAttach.missingAssets.length, 0);
});

test('parseCmsImportJson matches existing app & legal group with differing id vs slug (setup-speaker -> /speaker-remote)', () => {
  const updateBundle = {
    schemaVersion: 1,
    mode: 'auto',
    app: {
      id: 'setup-speaker',
      version: '1.2.0',
    },
    legalGroup: {
      slug: 'speaker-remote',
      appName: 'Speaker Remote for Sonos S1 S2',
      pages: defaultSiteData.appLegalGroups
        .find((g) => g.id === 'setup-speaker')!
        .pages.map((p, idx) =>
          idx === 0
            ? {
                ...p,
                document: {
                  ...p.document,
                  lastUpdated: 'December 14, 2026',
                },
              }
            : p
        ),
    },
  };

  const { plan, parseError } = parseCmsImportJson(JSON.stringify(updateBundle), defaultSiteData);
  assert.equal(parseError, undefined);
  assert.ok(plan);
  assert.equal(plan.appTarget?.mode, 'update');
  assert.equal(plan.appTarget?.next.name, 'SetupSpeaker'); // preserved existing name
  assert.equal(plan.appTarget?.next.version, '1.2.0');
  assert.equal(plan.legalGroupTarget?.mode, 'update');
  assert.equal(plan.legalGroupTarget?.existing?.id, 'setup-speaker');
  assert.equal(plan.legalGroupTarget?.next.id, 'setup-speaker');
  assert.equal(plan.legalGroupTarget?.diff?.modifiedPages, 1);

  const validation = validateImportPlan(plan, defaultSiteData, {});
  assert.equal(validation.isValid, true);
});

test('parseCmsImportJson accepts raw single-entity JSON and rejects backup JSON with clear message', () => {
  const rawAppJson = JSON.stringify({
    id: 'conduit-bending',
    name: 'Conduit Bending: EMT Pipe Calc',
    version: '1.1.0',
  });
  const parsedRaw = parseCmsImportJson(rawAppJson, defaultSiteData);
  assert.equal(parsedRaw.parseError, undefined);
  assert.equal(parsedRaw.plan?.appTarget?.mode, 'update');
  assert.equal(parsedRaw.plan?.appTarget?.next.version, '1.1.0');

  const backupLike = parseCmsImportJson(JSON.stringify(defaultSiteData), defaultSiteData);
  assert.ok(backupLike.parseError);
});

test('buildPreviewSiteData forces draft visibility only in preview copy and SSR renders preview surface components', () => {
  const sample = buildSampleCmsBundle();
  const hiddenApp = {
    ...defaultSiteData.apps[0],
    id: 'draft-preview-app',
    name: 'Draft Preview App',
    published: false,
  };
  const previewData = buildPreviewSiteData(defaultSiteData, {
    app: hiddenApp,
    forcePublishPreviewTargets: true,
  });

  // Original defaultSiteData untouched
  assert.equal(defaultSiteData.apps.some((a) => a.id === 'draft-preview-app'), false);

  const previewApp = previewData.apps.find((a) => a.id === 'draft-preview-app')!;
  assert.equal(previewApp.published, true);

  const sampleLegal = sample.legalGroup!;
  const html = renderToString(
    <SiteDataPreviewProvider data={previewData}>
      <Navbar embedded isAppDocument={false} navigate={() => {}} scrollToSection={() => {}} />
      <AppCard app={previewApp} onOpenDetail={() => {}} disableAnimation />
      <AppDetailBody app={previewApp} />
      <LegalPage
        compactTop
        title={sampleLegal.pages![0].title!}
        eyebrow={sampleLegal.appName}
        document={sampleLegal.pages![0].document}
        documentNav={sampleLegal.pages!.map((p) => ({ label: p.label!, route: p.route! }))}
        currentRoute={sampleLegal.pages![0].route}
        navigate={() => {}}
      />
      <Footer showAppDirectory navigate={() => {}} scrollToSection={() => {}} />
    </SiteDataPreviewProvider>
  );

  assert.ok(html.includes('Draft Preview App'));
  assert.ok(html.includes('sticky top-0 z-30'));
});

test('mergeCollectionWithDefaults preserves unseeded default groups when Firestore has only partial docs', () => {
  const originalPotto = defaultSiteData.appLegalGroups.find((g) => g.id === 'potto')!;
  const updatedPotto = {
    ...originalPotto,
    appId: 'healthy-food-menu',
    appName: 'Healthy Food Menu',
    slug: 'healthy-food-menu',
  };

  // Unseeded state (settings.seeded is false): keeps all other defaults while overriding matching doc
  const mergedUnseeded = mergeCollectionWithDefaults(
    defaultSiteData.appLegalGroups,
    [updatedPotto],
    false
  );
  assert.equal(mergedUnseeded.length, defaultSiteData.appLegalGroups.length);
  assert.equal(
    mergedUnseeded.find((g) => g.id === 'potto')?.appName,
    'Healthy Food Menu'
  );
  assert.ok(mergedUnseeded.some((g) => g.id === 'star-finder'));
  assert.ok(mergedUnseeded.some((g) => g.id === 'yestero'));
  assert.ok(mergedUnseeded.some((g) => g.id === 'conduit-bending'));
  assert.ok(mergedUnseeded.some((g) => g.id === 'setup-speaker'));

  // Seeded state (settings.seeded is true): Firestore is authoritative so deletions take effect
  const mergedSeeded = mergeCollectionWithDefaults(
    defaultSiteData.appLegalGroups,
    [updatedPotto],
    true
  );
  assert.equal(mergedSeeded.length, 1);
  assert.equal(mergedSeeded[0].appName, 'Healthy Food Menu');
});
