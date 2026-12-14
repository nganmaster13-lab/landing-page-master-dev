import assert from 'node:assert/strict';
import test from 'node:test';
import { resolve } from 'node:path';
import { discoverLocalAssets, mapLocalUrlToR2 } from '../scripts/migrate-r2-assets';
import { defaultSiteData } from '../src/data/defaultSiteData';

function extractAssetKey(url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return new URL(url).pathname.replace(/^\/+/, '');
  }
  return url.replace(/^\/+/, '');
}

test('discoverLocalAssets finds all 18 brand and app images and matches every app asset key', async () => {
  const publicDir = resolve(process.cwd(), 'public');
  const assets = await discoverLocalAssets(publicDir);

  assert.equal(assets.length, 18);
  assert.ok(assets.some((a) => a.localPath === '/brand/master-dev-mark.png'));
  assert.equal(assets.some((a) => a.localPath.includes('.DS_Store')), false);
  assert.equal(assets.some((a) => a.localPath.includes('app-ads.txt')), false);

  const keySet = new Set(assets.map((a) => a.r2Key));
  assert.ok(keySet.has(extractAssetKey(defaultSiteData.settings.brandLogoUrl)));

  for (const app of defaultSiteData.apps) {
    assert.ok(keySet.has(extractAssetKey(app.icon)), `Missing icon key for ${app.id}: ${app.icon}`);
    assert.ok(
      keySet.has(extractAssetKey(app.coverImage)),
      `Missing coverImage key for ${app.id}: ${app.coverImage}`
    );
    if (app.screenshot) {
      assert.ok(
        keySet.has(extractAssetKey(app.screenshot)),
        `Missing screenshot key for ${app.id}: ${app.screenshot}`
      );
    }
  }

  assert.equal(
    mapLocalUrlToR2('/apps/yestero/icon.webp', 'https://assets.example.com/'),
    'https://assets.example.com/apps/yestero/icon.webp'
  );
});
