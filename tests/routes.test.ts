import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAliasRules,
  getPageRoute,
  normalizeRoutePath,
  parseRouteTarget,
} from '../src/routes';
import { defaultAppLegalGroups } from '../src/data/defaultSiteData';

test('normalizeRoutePath handles trailing slashes, uppercase, and aliases', () => {
  const aliases = buildAliasRules(defaultAppLegalGroups);

  assert.equal(normalizeRoutePath('/', aliases), '/');
  assert.equal(normalizeRoutePath('/ADMIN/', aliases), '/admin');
  assert.equal(normalizeRoutePath('/policy///', aliases), '/policy');
  assert.equal(normalizeRoutePath('/conduit-bend/policy/', aliases), '/conduit-bending/policy');
  assert.equal(normalizeRoutePath('/conduit-bend', aliases), '/conduit-bending');
  assert.equal(normalizeRoutePath('/my-new-app/policy/', aliases), '/my-new-app/policy');
});

test('getPageRoute supports dynamic routes and #/ hash fallback without hijacking section anchors', () => {
  const aliases = buildAliasRules(defaultAppLegalGroups);

  assert.equal(getPageRoute('/', '#contact', aliases), '/');
  assert.equal(getPageRoute('/', '#/potto/terms/', aliases), '/potto/terms');
  assert.equal(getPageRoute('/demo-app/policy/', '', aliases), '/demo-app/policy');
  assert.equal(getPageRoute('/admin', '', aliases), '/admin');
});

test('parseRouteTarget extracts path and anchor fragments', () => {
  const target = parseRouteTarget('/potto/policy/#services');
  assert.equal(target.path, '/potto/policy');
  assert.equal(target.anchor, 'services');

  const noAnchor = parseRouteTarget('/speaker-remote/terms/');
  assert.equal(noAnchor.path, '/speaker-remote/terms');
  assert.equal(noAnchor.anchor, '');
});
