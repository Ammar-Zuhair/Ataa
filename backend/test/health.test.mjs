import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { createApplication } from '../dist/application.js';
import { readConfig } from '../dist/config.js';

test('health and errors share request IDs without logging private input', async () => {
  const logs = [];
  const app = await createApplication(readConfig({ APP_ENV: 'test', CORS_ORIGINS: 'http://localhost:8100' }), entry => logs.push(entry));
  await app.listen(0, '127.0.0.1');
  const base = await app.getUrl();
  try {
    const id = randomUUID();
    const health = await fetch(base + '/health?tracking_secret=private-synthetic-token', { headers: { 'X-Request-Id': id, Authorization: 'Bearer private-synthetic-token', Cookie: 'session=private-synthetic-token', Origin: 'http://localhost:8100' } });
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('X-Request-Id'), id);
    assert.equal(health.headers.get('Access-Control-Allow-Origin'), 'http://localhost:8100');
    assert.equal(health.headers.get('X-Powered-By'), null);
    assert.equal(health.headers.get('Cache-Control'), 'no-store');
    assert.equal((await health.json()).financialApi, false);
    const ready = await fetch(base + '/health/ready');
    assert.deepEqual((await ready.json()).capabilities, { authentication: false, database: false, storage: false, push: false, financialApi: false });
    const unknown = await fetch(base + '/api/v1/donations/private-synthetic-token', { headers: { 'X-Request-Id': 'not-a-uuid', Origin: 'https://untrusted.invalid' } });
    assert.equal(unknown.status, 404);
    assert.equal(unknown.headers.get('Access-Control-Allow-Origin'), null);
    const body = await unknown.json();
    assert.equal(body.error.code, 'NOT_FOUND');
    assert.equal(body.error.request_id, unknown.headers.get('X-Request-Id'));
    assert.match(body.error.request_id, /^[0-9a-f-]{36}$/);
    const malformed = await fetch(base + '/missing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).error.code, 'INVALID_REQUEST');
    const oversized = await fetch(base + '/missing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: 'x'.repeat(34000) }) });
    assert.equal(oversized.status, 413);
    assert.equal((await oversized.json()).error.code, 'PAYLOAD_TOO_LARGE');
    assert.equal(JSON.stringify(logs).includes('private-synthetic-token'), false);
    assert.ok(logs.some(entry => entry.route === 'UNMATCHED'));
    assert.ok(logs.every(entry => Object.keys(entry).sort().join(',') === 'duration_ms,event,method,request_id,route,status'));
  } finally { await app.close(); }
});

test('configuration rejects invalid ports, credentials, wildcard and insecure remote origins', () => {
  for (const env of [{ PORT: '-1' }, { PORT: '4e3' }, { PORT: '65536' }, { HOST: 'untrusted.invalid' }, { APP_ENV: 'unexpected' }, { CORS_ORIGINS: '*' }, { CORS_ORIGINS: 'https://name:secret@example.invalid' }, { APP_ENV: 'staging', CORS_ORIGINS: 'http://localhost:8100' }]) assert.throws(() => readConfig(env));
  assert.equal(readConfig({ APP_ENV: 'production', CORS_ORIGINS: 'https://example.invalid' }).environment, 'production');
});
