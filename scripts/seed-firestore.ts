import dotenv from 'dotenv';
import { pathToFileURL } from 'node:url';
import { defaultSiteData } from '../src/data/defaultSiteData';
import { rewriteLocalAssetToR2 } from '../src/lib/r2Client';
import { getFirebaseMissingEnv, isFirebaseConfigured } from '../src/lib/firebase';
import { signInWithEmail } from '../src/lib/firebaseAuth';
import { seedSiteDataToFirestore, stripUndefined } from '../src/lib/firestoreStore';
import type { SiteData } from '../src/types';

const FIRESTORE_DOC_LIMIT_BYTES = 1048576;

export function buildSeedPayload(r2BaseUrl?: string): SiteData {
  const data = structuredClone(defaultSiteData);
  const cleanR2 = r2BaseUrl?.trim().replace(/\/+$/, '');
  if (!cleanR2) return data;

  data.settings.brandLogoUrl = rewriteLocalAssetToR2(data.settings.brandLogoUrl, cleanR2);
  data.apps = data.apps.map((app) => ({
    ...app,
    icon: rewriteLocalAssetToR2(app.icon, cleanR2),
    coverImage: rewriteLocalAssetToR2(app.coverImage, cleanR2),
    screenshot: app.screenshot ? rewriteLocalAssetToR2(app.screenshot, cleanR2) : undefined,
  }));
  return data;
}

export function measureDocumentSizes(data: SiteData): Array<{ path: string; bytes: number }> {
  const results: Array<{ path: string; bytes: number }> = [
    {
      path: 'site/settings',
      bytes: Buffer.byteLength(JSON.stringify(stripUndefined(data.settings)), 'utf8'),
    },
  ];

  for (const app of data.apps) {
    results.push({
      path: `apps/${app.id}`,
      bytes: Buffer.byteLength(JSON.stringify(stripUndefined(app)), 'utf8'),
    });
  }

  for (const group of data.appLegalGroups) {
    results.push({
      path: `app_legal_groups/${group.id}`,
      bytes: Buffer.byteLength(JSON.stringify(stripUndefined(group)), 'utf8'),
    });
  }

  for (const page of data.studioLegalPages) {
    results.push({
      path: `studio_legal/${page.id}`,
      bytes: Buffer.byteLength(JSON.stringify(stripUndefined(page)), 'utf8'),
    });
  }

  return results;
}

async function runCli() {
  dotenv.config({ path: '.env.local' });
  dotenv.config();

  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const overwrite = args.includes('--overwrite');
  const r2Arg = args.find((a) => a.startsWith('--r2-base-url='));
  const r2BaseUrl = r2Arg ? r2Arg.split('=')[1] : process.env.R2_PUBLIC_URL;

  const payload = buildSeedPayload(r2BaseUrl);
  const sizes = measureDocumentSizes(payload);

  console.log(`Prepared ${sizes.length} Firestore documents:\n`);
  for (const item of sizes) {
    if (item.bytes >= FIRESTORE_DOC_LIMIT_BYTES) {
      throw new Error(`Document ${item.path} exceeds Firestore 1 MiB limit (${item.bytes} bytes).`);
    }
    console.log(`  ${item.path.padEnd(38)} ${(item.bytes / 1024).toFixed(2)} KB`);
  }

  if (dryRun) {
    console.log('\n[dry-run] Tất cả tài liệu hợp lệ và nhỏ hơn giới hạn 1 MiB của Firestore.');
    return;
  }

  if (!isFirebaseConfigured()) {
    throw new Error(`Thiếu biến môi trường Firebase: ${getFirebaseMissingEnv().join(', ')}`);
  }

  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim();
  if (!email || !password) {
    throw new Error('Thiếu SEED_ADMIN_EMAIL hoặc SEED_ADMIN_PASSWORD trong .env.local.');
  }

  await signInWithEmail(email, password);
  const result = await seedSiteDataToFirestore({ overwrite, data: payload });
  console.log(
    `\nSeed Firestore hoàn tất: đã ghi ${result.writtenDocs} tài liệu, bỏ qua ${result.skippedDocs} tài liệu.`
  );
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  runCli().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
