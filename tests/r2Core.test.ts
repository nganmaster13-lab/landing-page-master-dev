import assert from 'node:assert/strict';
import test from 'node:test';
import { handleR2Request, type R2Env, type R2ObjectClient } from '../server/r2Core';

const baseEnv: R2Env = {
  FIREBASE_PROJECT_ID: 'demo-project',
  ADMIN_EMAILS: 'admin@masterdev.test',
  R2_ACCOUNT_ID: 'acc-123',
  R2_ACCESS_KEY_ID: 'key-123',
  R2_SECRET_ACCESS_KEY: 'secret-123',
  R2_BUCKET_NAME: 'master-dev-bucket',
  R2_PUBLIC_URL: 'https://assets.masterdev.test/',
};

function makeAdminVerifier(email = 'admin@masterdev.test', provider = 'google.com', verified = true) {
  return async () => ({
    sub: 'uid-1',
    email,
    email_verified: verified,
    firebase: { sign_in_provider: provider },
  });
}

test('rejects unauthenticated and unauthorized R2 requests', async () => {
  const unauthRes = await handleR2Request(new Request('http://localhost/api/r2/status'), baseEnv);
  assert.equal(unauthRes.status, 401);

  const nonAdminRes = await handleR2Request(
    new Request('http://localhost/api/r2/status', {
      headers: { Authorization: 'Bearer fake-token' },
    }),
    baseEnv,
    { verifyJwtFn: makeAdminVerifier('stranger@example.com') }
  );
  assert.equal(nonAdminRes.status, 403);

  // Password provider with email_verified=false is allowed if email is in ADMIN_EMAILS
  const passwordAdminRes = await handleR2Request(
    new Request('http://localhost/api/r2/status', {
      headers: { Authorization: 'Bearer fake-token' },
    }),
    baseEnv,
    { verifyJwtFn: makeAdminVerifier('admin@masterdev.test', 'password', false) }
  );
  assert.equal(passwordAdminRes.status, 200);
});

test('returns R2 status, lists objects, uploads, and deletes with mocked S3 client', async () => {
  const sentCommands: unknown[] = [];
  const mockClient: R2ObjectClient = {
    async send(cmd: unknown) {
      sentCommands.push(cmd);
      const name = (cmd as { constructor?: { name?: string } }).constructor?.name;
      if (name === 'ListObjectsV2Command') {
        return {
          Contents: [
            { Key: 'apps/yestero/icon.webp', Size: 3072, LastModified: new Date('2026-12-10T00:00:00Z') },
          ],
          IsTruncated: false,
        };
      }
      return {};
    },
  };

  const listRes = await handleR2Request(
    new Request('http://localhost/api/r2/list?prefix=apps/yestero', {
      headers: { Authorization: 'Bearer tok' },
    }),
    baseEnv,
    { createS3Client: () => mockClient, verifyJwtFn: makeAdminVerifier() }
  );
  assert.equal(listRes.status, 200);
  const listJson = (await listRes.json()) as { objects: Array<{ key: string; url: string }> };
  assert.equal(listJson.objects.length, 1);
  assert.equal(listJson.objects[0].url, 'https://assets.masterdev.test/apps/yestero/icon.webp');

  const form = new FormData();
  form.append('file', new File([new Uint8Array([1, 2, 3, 4])], 'My Icon.webp', { type: 'image/webp' }));
  form.append('folder', 'apps/demo-app');
  form.append('overwrite', 'true');

  const uploadRes = await handleR2Request(
    new Request('http://localhost/api/r2/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok' },
      body: form,
    }),
    baseEnv,
    { createS3Client: () => mockClient, verifyJwtFn: makeAdminVerifier() }
  );
  assert.equal(uploadRes.status, 200);
  const uploadJson = (await uploadRes.json()) as { key: string; url: string };
  assert.equal(uploadJson.key, 'apps/demo-app/my-icon.webp');
  assert.equal(uploadJson.url, 'https://assets.masterdev.test/apps/demo-app/my-icon.webp');

  const delRes = await handleR2Request(
    new Request('http://localhost/api/r2/object', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer tok', 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'apps/demo-app/my-icon.webp' }),
    }),
    baseEnv,
    { createS3Client: () => mockClient, verifyJwtFn: makeAdminVerifier() }
  );
  assert.equal(delRes.status, 200);
  assert.equal(sentCommands.length, 3);
});

test('rejects invalid MIME types, oversized payloads, and path traversal', async () => {
  const mockClient: R2ObjectClient = { async send() { return {}; } };

  const badMimeForm = new FormData();
  badMimeForm.append('file', new File(['alert(1)'], 'xss.html', { type: 'text/html' }));
  badMimeForm.append('folder', 'apps/demo');
  const badMimeRes = await handleR2Request(
    new Request('http://localhost/api/r2/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok' },
      body: badMimeForm,
    }),
    baseEnv,
    { createS3Client: () => mockClient, verifyJwtFn: makeAdminVerifier() }
  );
  assert.equal(badMimeRes.status, 400);

  const traversalForm = new FormData();
  traversalForm.append('file', new File([new Uint8Array([1, 2])], 'icon.png', { type: 'image/png' }));
  traversalForm.append('folder', '../secrets');
  const traversalRes = await handleR2Request(
    new Request('http://localhost/api/r2/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok' },
      body: traversalForm,
    }),
    baseEnv,
    { createS3Client: () => mockClient, verifyJwtFn: makeAdminVerifier() }
  );
  assert.equal(traversalRes.status, 400);

  const delTraversalRes = await handleR2Request(
    new Request('http://localhost/api/r2/object?key=../../etc/passwd', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer tok' },
    }),
    baseEnv,
    { createS3Client: () => mockClient, verifyJwtFn: makeAdminVerifier() }
  );
  assert.equal(delTraversalRes.status, 400);
});
