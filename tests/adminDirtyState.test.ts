import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalStringify, isDeepEqualJson } from '../src/components/admin/dirtyUtils';
import { defaultSiteData } from '../src/data/defaultSiteData';

test('canonicalStringify ignores key ordering and undefined properties', () => {
  const a = { b: 2, a: 1, opt: undefined, nested: { y: 'hi', x: true } };
  const b = { nested: { x: true, y: 'hi' }, a: 1, b: 2 };

  assert.equal(canonicalStringify(a), canonicalStringify(b));
  assert.equal(isDeepEqualJson(a, b), true);
});

test('isDeepEqualJson detects nested edits and returns false until reverted', () => {
  const baseline = structuredClone(defaultSiteData.appLegalGroups[0]);
  const draft = structuredClone(baseline);

  assert.equal(isDeepEqualJson(draft, baseline), true);

  draft.pages[0].document.sections[0].content += ' edited';
  assert.equal(isDeepEqualJson(draft, baseline), false);

  draft.pages[0].document.sections[0].content = baseline.pages[0].document.sections[0].content;
  assert.equal(isDeepEqualJson(draft, baseline), true);
});
