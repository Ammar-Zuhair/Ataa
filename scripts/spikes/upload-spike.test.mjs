import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import test from 'node:test';

// Transport experiment only: no production route, donor authorization or Storage policy.
test('bounded private upload over HTTP retains exact bytes and rejects invalid transfers', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'ataa-p3-upload-'));
  const token = randomBytes(32).toString('base64url');
  const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=', 'base64');
  const target = path.join(directory, randomBytes(16).toString('hex'));
  let saved = false;
  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (request.method !== 'PUT' || request.url !== '/private-upload') { response.writeHead(404).end(); return; }
    if (request.headers.authorization !== `Bearer ${token}`) { response.writeHead(403).end(); return; }
    if (saved) { response.writeHead(409).end(); return; }
    if (request.headers['content-type'] !== 'image/png') { response.writeHead(415).end(); return; }
    const chunks = []; let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > 8 * 1024 * 1024) { response.writeHead(413).end(); request.resume(); return; }
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    if (!body.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) { response.writeHead(415).end(); return; }
    try {
      await writeFile(target, body, { flag: 'wx', mode: 0o600 }); saved = true;
      response.writeHead(201, { 'Content-Type': 'application/json' }).end(JSON.stringify({ sha256: createHash('sha256').update(body).digest('hex') }));
    } catch { response.writeHead(409).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/private-upload`;
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'image/png' };
  try {
    assert.equal((await fetch(url)).status, 404);
    assert.equal((await fetch(url, {method:'PUT',body:image})).status, 403);
    assert.equal((await fetch(url, {method:'PUT',headers:{...headers,'Content-Type':'text/html'},body:'<html>'})).status, 415);
    assert.equal((await fetch(url, {method:'PUT',headers,body:'not an image'})).status, 415);
    assert.equal((await fetch(url, {method:'PUT',headers,body:Buffer.alloc(8*1024*1024+1)})).status, 413);
    const uploaded = await fetch(url,{method:'PUT',headers,body:image});
    assert.equal(uploaded.status, 201);
    assert.equal((await uploaded.json()).sha256,createHash('sha256').update(image).digest('hex'));
    assert.deepEqual(await readFile(target),image);
    assert.equal((await fetch(url,{method:'PUT',headers,body:image})).status,409);
    assert.equal((await fetch(url,{headers})).status,404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await rm(directory,{recursive:true,force:true});
  }
});
