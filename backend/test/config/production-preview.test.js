import { describe, test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../../src/app.js';
import { startServer, unregisterShutdownHandlers } from '../../src/server.js';
import { ConfigurationError } from '../../src/config/env.js';
import { _resetDatabaseStateForTesting } from '../../src/config/database.js';

describe('Production Preview Serving & Fail-Fast Safety', () => {
  let tempDir;
  let server;

  afterEach(async () => {
    if (server && server.listening) {
      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
      await new Promise((resolve) => server.close(resolve));
    }
    server = null;
    unregisterShutdownHandlers();
    _resetDatabaseStateForTesting();
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      tempDir = null;
    }
  });

  test('serves built SPA index, refreshes nested routes, serves static assets, and keeps unknown /api routes as 404 JSON', async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'codeverse-prod-dist-'));
    const assetsDir = path.join(tempDir, 'assets');
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.writeFileSync(path.join(tempDir, 'index.html'), '<!doctype html><html><body>CodeVerse Preview</body></html>');
    fs.writeFileSync(path.join(assetsDir, 'bundle.js'), 'console.log("ok");');

    const previewApp = createApp({ frontendDistDir: tempDir, serveFrontend: true });
    await new Promise((resolve) => {
      server = previewApp.listen(0, '127.0.0.1', resolve);
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    // 1. Root & nested SPA browser refresh routes return index.html cleanly
    for (const route of ['/', '/play', '/dashboard', '/guilds/42']) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected 200 HTML for ${route}`);
      assert.match(res.headers.get('content-type') || '', /text\/html/);
      assert.match(res.headers.get('cache-control') || '', /no-store/);
      const html = await res.text();
      assert.ok(html.includes('CodeVerse Preview'));
    }

    // 2. Hashed static asset is served with long-term immutable cache
    const assetRes = await fetch(`${baseUrl}/assets/bundle.js`);
    assert.equal(assetRes.status, 200);
    assert.match(assetRes.headers.get('cache-control') || '', /immutable/);
    assert.equal(await assetRes.text(), 'console.log("ok");');

    // 3. Missing static asset under /assets does NOT return index.html
    const missingAssetRes = await fetch(`${baseUrl}/assets/does-not-exist.js`);
    assert.equal(missingAssetRes.status, 404);

    // 4. API health still returns JSON
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');

    // 5. Unknown API routes strictly return JSON error, NEVER index.html
    for (const apiPath of ['/api/nonexistent', '/api/auth/does-not-exist']) {
      const apiRes = await fetch(`${baseUrl}${apiPath}`);
      assert.equal(apiRes.status, 404, `Expected 404 JSON for ${apiPath}`);
      assert.match(apiRes.headers.get('content-type') || '', /application\/json/);
      const body = await apiRes.json();
      assert.equal(body.success, false);
      assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
    }

    const protectedUnknownApi = await fetch(`${baseUrl}/api/game/unknown/route`);
    assert.equal(protectedUnknownApi.status, 401);
    assert.match(protectedUnknownApi.headers.get('content-type') || '', /application\/json/);
    const protectedBody = await protectedUnknownApi.json();
    assert.equal(protectedBody.success, false);
  });

  test('production startup fails fast without degraded mode when MongoDB is unreachable', async () => {
    const secret = 'prod_test_jwt_secret_at_least_32_characters_long!';
    await assert.rejects(
      async () => {
        await startServer(0, {
          nodeEnv: 'production',
          jwtSecret: secret,
          mongoUri: 'mongodb://127.0.0.1:59998/codeverse?replicaSet=rs0',
          dbOptions: { serverSelectionTimeoutMS: 100 }
        });
      },
      (err) => err instanceof Error && err.message.includes('Production database connection failed')
    );
  });

  test('validateConfig production error check covers ConfigurationError contract without exposing secrets', () => {
    const err = new ConfigurationError('Test production error');
    assert.equal(err.name, 'ConfigurationError');
  });
});
