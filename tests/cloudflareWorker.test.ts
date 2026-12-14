import assert from 'node:assert/strict';
import test from 'node:test';
import {
  handleWorkerR2Request,
  isAllowedOrigin,
  type WorkerEnv,
  type WorkerR2Bucket,
} from '../cloudflare-worker/src/index';

function createMockBucket(): {
  bucket: WorkerR2Bucket;
  putCalls: string[];
  deleteCalls: string[];
} {
  const putCalls: string[] = [];
  const deleteCalls: string[] = [];
  const bucket: WorkerR2Bucket = {
    async list() {
      return {
        objects: [
          {
            key: 'apps/yestero/icon.webp',
            size: 3028,
            uploaded: new Date('2026-12-14T00:00:00Z'),
          },
        ],
        truncated: false,
      };
    },
    async put(key) {
      putCalls.push(key);
    },
    async delete(keys) {
      if (Array.isArray(keys)) deleteCalls.push(...keys);
      else deleteCalls.push(keys);
    },
  };
  return { bucket, putCalls, deleteCalls };
}

function makeVerifier(email = 'nganmaster13@gmail.com') {
  return async () => ({
    sub: 'uid-admin',
    email,
    email_verified: true,
    firebase: { sign_in_provider: 'google.com' },
  });
}

test('Cloudflare Worker enforces CORS allowlist cleanly', async () => {
  assert.equal(isAllowedOrigin('https://masterdev13.netlify.app'), true);
  assert.equal(isAllowedOrigin('https://deploy-preview-42--masterdev13.netlify.app'), true);
  assert.equal(isAllowedOrigin('http://localhost:3000'), true);
  assert.equal(isAllowedOrigin('https://evil.example.com'), false);

  const { bucket } = createMockBucket();
  const env: WorkerEnv = {
    BUCKET: bucket,
    FIREBASE_PROJECT_ID: 'master-dev-studio',
    ADMIN_EMAILS: 'nganmaster13@gmail.com',
    R2_BUCKET_NAME: 'master-dev-assets',
    R2_PUBLIC_URL: 'https://pub-5da66ff721864333b6dae3fbb30a8973.r2.dev',
  };

  const allowedPreflight = await handleWorkerR2Request(
    new Request('https://worker.test/api/r2/upload', {
      method: 'OPTIONS',
      headers: { Origin: 'https://masterdev13.netlify.app' },
    }),
    env
  );
  assert.equal(allowedPreflight.status, 204);
  assert.equal(
    allowedPreflight.headers.get('Access-Control-Allow-Origin'),
    'https://masterdev13.netlify.app'
  );

  const blockedPreflight = await handleWorkerR2Request(
    new Request('https://worker.test/api/r2/upload', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example.com' },
    }),
    env
  );
  assert.equal(blockedPreflight.status, 403);
});

test('Cloudflare Worker verifies Firebase JWT and performs list, upload, and delete on native R2 binding', async () => {
  const { bucket, putCalls, deleteCalls } = createMockBucket();
  const env: WorkerEnv = {
    BUCKET: bucket,
    FIREBASE_PROJECT_ID: 'master-dev-studio',
    ADMIN_EMAILS: 'nganmaster13@gmail.com',
    R2_BUCKET_NAME: 'master-dev-assets',
    R2_PUBLIC_URL: 'https://pub-5da66ff721864333b6dae3fbb30a8973.r2.dev',
  };

  const unauthRes = await handleWorkerR2Request(
    new Request('https://worker.test/api/r2/status'),
    env
  );
  assert.equal(unauthRes.status, 401);

  const listRes = await handleWorkerR2Request(
    new Request('https://worker.test/api/r2/list', {
      headers: {
        Authorization: 'Bearer tok',
        Origin: 'https://masterdev13.netlify.app',
      },
    }),
    env,
    { verifyJwtFn: makeVerifier() }
  );
  assert.equal(listRes.status, 200);
  assert.equal(
    listRes.headers.get('Access-Control-Allow-Origin'),
    'https://masterdev13.netlify.app'
  );
  const listData = (await listRes.json()) as { objects: Array<{ key: string; url: string }> };
  assert.equal(
    listData.objects[0].url,
    'https://pub-5da66ff721864333b6dae3fbb30a8973.r2.dev/apps/yestero/icon.webp'
  );

  const form = new FormData();
  form.append('file', new File([new Uint8Array([1, 2, 3])], 'cover.webp', { type: 'image/webp' }));
  form.append('folder', 'apps/demo-app');
  form.append('overwrite', 'true');

  const uploadRes = await handleWorkerR2Request(
    new Request('https://worker.test/api/r2/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok' },
      body: form,
    }),
    env,
    { verifyJwtFn: makeVerifier() }
  );
  assert.equal(uploadRes.status, 200);
  assert.deepEqual(putCalls, ['apps/demo-app/cover.webp']);

  const delRes = await handleWorkerR2Request(
    new Request('https://worker.test/api/r2/object', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer tok', 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'apps/demo-app/cover.webp' }),
    }),
    env,
    { verifyJwtFn: makeVerifier() }
  );
  assert.equal(delRes.status, 200);
  assert.deepEqual(deleteCalls, ['apps/demo-app/cover.webp']);
});
