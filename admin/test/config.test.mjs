import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parsePublicEnvironment } from '../src/config/runtime.ts';
import { preparePushRegistration } from '../src/platform/push-registration.ts';
const require = createRequire(import.meta.url);
const build = require('../config/native.cjs');
const base = require('../app.json').expo;

test('public runtime config accepts emulator local URLs and rejects secret or insecure staging URLs', () => {
  assert.equal(parsePublicEnvironment({apiUrl:'http://10.0.2.2:4000/api/v1'}).pushEnabled, false);
  for (const values of [{environment:'production'}, {environment:'staging',apiUrl:'http://10.0.2.2:4000'}, {apiUrl:'https://user:secret@example.invalid'}, {apiUrl:'https://example.invalid?token=secret'}, {enablePush:'yes'}]) assert.throws(() => parsePublicEnvironment(values));
});

test('native variants isolate identities, require Firebase before enabling push, and preserve preview boundaries', () => {
  const dev=build(base,{},process.cwd());
  const preview=build(base,{APP_VARIANT:'preview',EXPO_PUBLIC_APP_ENV:'staging'},process.cwd());
  assert.notEqual(dev.android.package,preview.android.package);
  assert.notEqual(dev.scheme,preview.scheme);
  assert.equal(dev.extra.previewOnly,true);
  assert.equal(dev.extra.pushEnabled,false);
  assert.equal(dev.extra.eas,undefined);
  assert.throws(()=>build(base,{EXPO_PUBLIC_ENABLE_PUSH:'true'},process.cwd()));
  assert.throws(()=>build(base,{APP_VARIANT:'production'},process.cwd()));
  assert.throws(()=>build(base,{EAS_PROJECT_ID:'not-a-uuid'},process.cwd()));
});

test('FCM preparation is gated and requests permission only through explicit opt-in', async () => {
  let calls=0;
  const adapter={platform:'android',expoGo:false,permission:async()=>{calls++;return false;},requestPermission:async()=>{calls++;return false;},deviceToken:async()=>{calls++;return 'synthetic-token';}};
  assert.deepEqual(await preparePushRegistration(adapter,false),{status:'disabled'});
  assert.deepEqual(await preparePushRegistration({...adapter,expoGo:true},true),{status:'unsupported'});
  assert.equal(calls,0);
  assert.deepEqual(await preparePushRegistration(adapter,true),{status:'permission_required'});
  assert.equal(calls,1);
  assert.deepEqual(await preparePushRegistration(adapter,true,true),{status:'permission_denied'});
  const result=await preparePushRegistration({...adapter,permission:async()=>true},true);
  assert.deepEqual(result,{status:'registered_locally',provider:'fcm',token:'synthetic-token'});
  assert.deepEqual(await preparePushRegistration({...adapter,permission:async()=>{throw new Error('provider error');}},true),{status:'unavailable'});
});

test('Firebase file must match the specific native variant and is never copied into public extras', () => {
  const directory=mkdtempSync(path.join(tmpdir(),'ataa-firebase-config-'));
  const file=path.join(directory,'google-services.json');
  const write=packageName=>writeFileSync(file,JSON.stringify({client:[{client_info:{android_client_info:{package_name:packageName}}}]}));
  try {
    write('org.unrelated.preview');
    assert.throws(()=>build(base,{GOOGLE_SERVICES_FILE:file,EXPO_PUBLIC_ENABLE_PUSH:'true'},directory));
    write(base.android.package+'.dev');
    const result=build(base,{GOOGLE_SERVICES_FILE:file,EXPO_PUBLIC_ENABLE_PUSH:'true'},directory);
    assert.equal(result.extra.pushEnabled,true);
    assert.equal(result.android.googleServicesFile,file);
    assert.equal(JSON.stringify(result.extra).includes('client_info'),false);
  } finally {rmSync(directory,{recursive:true,force:true});}
});
