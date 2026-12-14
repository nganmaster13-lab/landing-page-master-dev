import assert from 'node:assert/strict';
import test from 'node:test';
import { parseMarkdownIntoDocument, slugify } from '../src/components/admin/markdownUtils';
import { buildAppLegalDirectory, defaultSiteData } from '../src/data/defaultSiteData';
import { stripUndefined } from '../src/lib/firestoreStore';
import { measureDocumentSizes } from '../scripts/seed-firestore';

test('defaultSiteData preserves all 5 app legal groups, 3 studio legal pages, and 6 apps', () => {
  assert.equal(defaultSiteData.apps.length, 6);
  assert.equal(defaultSiteData.appLegalGroups.length, 5);
  assert.equal(defaultSiteData.studioLegalPages.length, 3);

  const dir = buildAppLegalDirectory(
    defaultSiteData.appLegalGroups,
    defaultSiteData.studioLegalPages
  );
  // 5 app groups + 1 linked studio legal (reports-unfollowers-followers -> child-safety-standards)
  assert.equal(dir.length, 6);

  const pottoEntry = dir.find((d) => d.appId === 'potto');
  assert.ok(pottoEntry);
  assert.equal(pottoEntry.links.some((l) => l.route === '/potto'), false);
  assert.equal(pottoEntry.links.length, 3);

  const speakerEntry = dir.find((d) => d.appId === 'setup-speaker');
  assert.ok(speakerEntry);
  assert.equal(speakerEntry.links[0].route, '/speaker-remote/policy');

  const reportsEntry = dir.find((d) => d.appId === 'reports-unfollowers-followers');
  assert.ok(reportsEntry);
  assert.equal(reportsEntry.links[0].route, '/child-safety-standards');
});

test('all Firestore documents contain no undefined values and fit well below 1 MiB', () => {
  const sizes = measureDocumentSizes(defaultSiteData);
  assert.ok(sizes.length >= 15);
  for (const item of sizes) {
    assert.ok(item.bytes < 100_000, `Expected ${item.path} (${item.bytes} B) to be compact`);
  }

  const sanitized = stripUndefined({ a: 1, b: undefined, nested: { c: undefined, d: [1, undefined, 2] } });
  assert.deepEqual(sanitized, { a: 1, nested: { d: [1, 2] } });
});

test('Potto markdown retains table and callout formatting', () => {
  const potto = defaultSiteData.appLegalGroups.find((g) => g.id === 'potto');
  assert.ok(potto);
  const policy = potto.pages.find((p) => p.id === 'policy');
  const terms = potto.pages.find((p) => p.id === 'terms');
  assert.ok(policy && terms);

  const servicesSection = policy.document.sections.find((s) => s.id === 'services');
  assert.ok(servicesSection?.content.includes('| Service | What it does | What it receives |'));
  assert.ok(servicesSection?.content.includes('Cloudflare (Workers, D1, R2, Workers AI)'));

  const allergiesSection = terms.document.sections.find((s) => s.id === 'allergies');
  assert.ok(allergiesSection?.content.includes('> **If you have a food allergy'));
});

test('parseMarkdownIntoDocument splits headings and generates unique section IDs', () => {
  const md = `Intro paragraph.\n\n## 1. Privacy\nFirst section.\n\n\`\`\`\n## Not a heading inside code fence\n\`\`\`\n\n## 1. Privacy\nDuplicate heading gets -2 suffix.`;
  const parsed = parseMarkdownIntoDocument(md);

  assert.equal(parsed.introduction, 'Intro paragraph.');
  assert.equal(parsed.sections.length, 2);
  assert.equal(parsed.sections[0].id, '1-privacy');
  assert.equal(parsed.sections[1].id, '1-privacy-2');
  assert.ok(parsed.sections[0].content.includes('Not a heading inside code fence'));
  assert.equal(slugify('Tiếng Việt Có Dấu & Ký Tự'), 'tieng-viet-co-dau-ky-tu');
});
