"""Inspect the Expo Go deep link; no emulator or physical device is opened."""
import json
import os
from pathlib import Path
import signal
import subprocess
import tempfile
import time
from datetime import datetime, timezone
from urllib.request import build_opener, ProxyHandler

ROOT = Path(__file__).resolve().parents[2]
http = build_opener(ProxyHandler({}))
results = []
for app, port in [('customer', 8100), ('admin', 8101)]:
    command = json.loads((ROOT / app / 'package.json').read_text())['scripts']['start']
    assert '--go' in command and '--dev-client' not in command
    with tempfile.TemporaryFile(mode='w+') as log:
        process = subprocess.Popen(
            ['pnpm', 'start'], cwd=ROOT / app,
            env={**os.environ, 'CI': '1', 'EXPO_OFFLINE': '1'},
            stdout=log, stderr=subprocess.STDOUT, start_new_session=True,
        )
        try:
            deadline = time.monotonic() + 45
            while True:
                try:
                    with http.open(f'http://127.0.0.1:{port}/_expo/open?platform=android&runtime=expo', timeout=2) as response:
                        info = json.load(response)
                    break
                except (OSError, ValueError):
                    if process.poll() is not None or time.monotonic() >= deadline:
                        log.seek(0)
                        raise RuntimeError(f'{app} startup failed: {log.read()[-4000:]}')
                    time.sleep(0.25)
            encoded = json.dumps(info)
            assert 'exp://' in encoded and 'exp+' not in encoded, (app, info)
            results.append({'app': app, 'command': command, 'androidExpoGoDeepLink': info, 'expoGoProtocol': True})
        finally:
            if process.poll() is None:
                os.killpg(process.pid, signal.SIGTERM)
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    os.killpg(process.pid, signal.SIGKILL)
                    process.wait()

report = {'checkedAt': datetime.now(timezone.utc).isoformat(), 'checksPass': True, 'apps': results,
          'scope': 'Explicit --go startup and actual Expo CLI runtime=expo Android deep link; the generic open endpoint may offer a runtime chooser. Not a phone/QR scan or network reachability test'}
(ROOT / 'docs/review/expo/startup-checks.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'apps': len(results), 'checksPass': True}))
