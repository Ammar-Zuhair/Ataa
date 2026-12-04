import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import assert from 'node:assert/strict';
import test from 'node:test';

test('foundation exposes explicit health metadata and no financial API', async () => {
  const child = spawn(process.execPath, ['dist/main.js'], { env: { ...process.env, PORT: '4001' }, stdio: 'ignore' });
  try {
    let response;
    for (let attempt = 0; attempt < 50; attempt++) {
      try { response = await fetch('http://127.0.0.1:4001/health'); if (response.ok) break; } catch (error) { if (error.cause?.code !== 'ECONNREFUSED') throw error; }
      await setTimeout(100);
    }
    assert.ok(response?.ok, 'backend did not start');
    assert.deepEqual(await response.json(), { status: 'ok', service: 'ataa-backend', mode: 'preview-foundation', financialApi: false });
    assert.equal((await fetch('http://127.0.0.1:4001/api/v1/donations')).status, 404);
  } finally { child.kill('SIGTERM'); }
});
