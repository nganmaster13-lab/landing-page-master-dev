import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface DiscoveredAsset {
  localPath: string;
  filePath: string;
  r2Key: string;
  contentType: string;
  size: number;
}

const MIME_BY_EXT: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.avif': 'image/avif',
};

async function walkImages(dir: string, out: string[] = []): Promise<string[]> {
  if (!existsSync(dir)) return out;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.DS_Store') continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkImages(fullPath, out);
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (MIME_BY_EXT[ext]) {
        out.push(fullPath);
      }
    }
  }
  return out;
}

export async function discoverLocalAssets(publicDir: string): Promise<DiscoveredAsset[]> {
  const brandFiles = await walkImages(join(publicDir, 'brand'));
  const appFiles = await walkImages(join(publicDir, 'apps'));
  const allFiles = [...brandFiles, ...appFiles].sort();

  const assets: DiscoveredAsset[] = [];
  for (const filePath of allFiles) {
    const rel = relative(publicDir, filePath).replace(/\\/g, '/');
    const ext = extname(filePath).toLowerCase();
    const info = await stat(filePath);
    assets.push({
      localPath: `/${rel}`,
      filePath,
      r2Key: rel,
      contentType: MIME_BY_EXT[ext] ?? 'application/octet-stream',
      size: info.size,
    });
  }
  return assets;
}

export function mapLocalUrlToR2(localPath: string, r2PublicUrl: string): string {
  const base = r2PublicUrl.trim().replace(/\/+$/, '');
  const cleanKey = localPath.replace(/^\/+/, '');
  return base ? `${base}/${cleanKey}` : localPath;
}

async function runCli() {
  dotenv.config({ path: '.env.local' });
  dotenv.config();

  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const viaWrangler = args.has('--via-wrangler');
  const updateLocalDb = args.has('--update-local-db');
  const syncFirestore = args.has('--sync-firestore');

  const publicDir = resolve(process.cwd(), 'public');
  const assets = await discoverLocalAssets(publicDir);

  const r2PublicUrl = (process.env.R2_PUBLIC_URL || 'https://assets.example.com').trim().replace(/\/+$/, '');

  console.log(`Discovered ${assets.length} image assets under public/brand and public/apps:\n`);
  for (const asset of assets) {
    console.log(
      `  ${asset.localPath} -> ${mapLocalUrlToR2(asset.localPath, r2PublicUrl)} (${(asset.size / 1024).toFixed(1)} KB, ${asset.contentType})`
    );
  }

  if (dryRun) {
    console.log('\n[dry-run] Không tải tệp lên R2 và không sửa file nào.');
    return;
  }

  const bucket = (process.env.R2_BUCKET_NAME || 'master-dev-assets').trim();
  const manifest: Record<string, string> = {};

  if (viaWrangler) {
    if (!process.env.R2_PUBLIC_URL?.trim()) {
      throw new Error('Cần R2_PUBLIC_URL khi chạy --via-wrangler.');
    }
    for (const asset of assets) {
      await execFileAsync('npx', [
        'wrangler',
        'r2',
        'object',
        'put',
        `${bucket}/${asset.r2Key}`,
        '--remote',
        '--file',
        asset.filePath,
        '--content-type',
        asset.contentType,
        '--cache-control',
        'public, max-age=31536000, immutable',
      ]);
      const url = mapLocalUrlToR2(asset.localPath, r2PublicUrl);
      manifest[asset.localPath] = url;
      console.log(`Uploaded (wrangler): ${asset.r2Key} -> ${url}`);
    }
  } else {
    const required = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME', 'R2_PUBLIC_URL'];
    const missing = required.filter((k) => !process.env[k]?.trim());
    if (missing.length > 0) {
      throw new Error(`Thiếu biến môi trường R2: ${missing.join(', ')}`);
    }

    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID!.trim()}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(),
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(),
      },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });

    for (const asset of assets) {
      const body = await readFile(asset.filePath);
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: asset.r2Key,
          Body: body,
          ContentType: asset.contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );
      const url = mapLocalUrlToR2(asset.localPath, r2PublicUrl);
      manifest[asset.localPath] = url;
      console.log(`Uploaded: ${asset.r2Key} -> ${url}`);
    }
  }

  const manifestPath = resolve(process.cwd(), 'scripts/r2-migration-manifest.json');
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`\nSaved manifest to ${manifestPath}`);

  if (updateLocalDb) {
    const dbPath = resolve(process.cwd(), 'src/data/db.json');
    const raw = await readFile(dbPath, 'utf8');
    const db = JSON.parse(raw) as {
      products: Array<{
        icon: string;
        coverImage: string;
        screenshot?: string;
      }>;
    };
    for (const product of db.products) {
      if (manifest[product.icon]) product.icon = manifest[product.icon];
      if (manifest[product.coverImage]) product.coverImage = manifest[product.coverImage];
      if (product.screenshot && manifest[product.screenshot]) {
        product.screenshot = manifest[product.screenshot];
      }
    }
    await writeFile(dbPath, `${JSON.stringify(db, null, 2)}\n`, 'utf8');
    console.log('Updated src/data/db.json with R2 URLs.');
  }

  if (syncFirestore) {
    const email = process.env.SEED_ADMIN_EMAIL?.trim();
    const password = process.env.SEED_ADMIN_PASSWORD?.trim();
    if (!email || !password) {
      throw new Error('Cần SEED_ADMIN_EMAIL và SEED_ADMIN_PASSWORD để đồng bộ URL lên Firestore.');
    }
    const { signInWithEmail } = await import('../src/lib/firebaseAuth');
    const { fetchSiteDataFromFirestore, saveAppOrderBatch, saveSiteSettings } = await import(
      '../src/lib/firestoreStore'
    );
    await signInWithEmail(email, password);
    const { data } = await fetchSiteDataFromFirestore();
    const nextSettings = {
      ...data.settings,
      brandLogoUrl: manifest[data.settings.brandLogoUrl] ?? data.settings.brandLogoUrl,
    };
    const nextApps = data.apps.map((app) => ({
      ...app,
      icon: manifest[app.icon] ?? app.icon,
      coverImage: manifest[app.coverImage] ?? app.coverImage,
      screenshot: app.screenshot ? manifest[app.screenshot] ?? app.screenshot : undefined,
    }));
    await saveSiteSettings(nextSettings);
    await saveAppOrderBatch(nextApps);
    console.log('Synced updated R2 asset URLs to Firestore.');
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  runCli().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
