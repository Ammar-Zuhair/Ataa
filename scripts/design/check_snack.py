"""Read back the published Snack snapshots and verify Expo Go Android loading metadata."""
import base64
import email
import email.policy
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/review/expo'
DEVICE_HEADERS = {
    'Expo-Platform': 'android', 'Expo-Protocol-Version': '1',
    'Expo-Runtime-Version': 'exposdk:58.0.0',
    'Expo-Updates-Environment': 'EXPO_DEVICE', 'Expo-Client-Environment': 'EXPO_DEVICE',
    'Exponent-Accept-Signature': 'true', 'Exponent-Platform': 'android',
    'Exponent-SDK-Version': '58.0.0',
    'Accept': 'multipart/mixed,application/expo+json,application/json',
}


def fetch(url, headers=None):
    with tempfile.TemporaryDirectory(prefix='ataa-snack-check-') as directory:
        header_file = Path(directory) / 'headers'
        body_file = Path(directory) / 'body'
        args = ['curl', '-fsSL', '--max-time', '30', '-D', str(header_file), '-o', str(body_file)]
        header_lines = []
        for key, value in (headers or {}).items():
            if '\n' in key or '\n' in value or '\r' in key or '\r' in value:
                raise ValueError('Invalid response-provided asset header')
            header_lines.append(key + ': ' + value)
        if header_lines:
            args += ['-H', '@-']
        result = subprocess.run(args + [url], input=('\n'.join(header_lines) + '\n').encode(), capture_output=True)
        if result.returncode:
            raise RuntimeError('HTTP verification request failed; signed headers are omitted from diagnostics')
        blocks = header_file.read_bytes().replace(b'\r\n', b'\n').strip().split(b'\n\n')
        last = blocks[-1].decode().splitlines()
        status = int(last[0].split()[1])
        parsed_headers = dict(line.split(': ', 1) for line in last[1:] if ': ' in line)
        return status, parsed_headers, body_file.read_bytes()


results = []
runtime_assets = {}
for app in ['customer', 'admin']:
    record = json.loads((OUT / f'snack-{app}.json').read_text())
    page_url = f'https://snack.expo.dev/{record["hashId"]}'
    status, _, html = fetch(page_url)
    assert status == 200
    text = html.decode()
    marker = 'window.__INITIAL_DATA__ = '
    state_text = text[text.index(marker) + len(marker):]
    state_text = re.sub(r'\\x([0-9A-Fa-f]{2})', r'\\u00\1', state_text)
    state, _ = json.JSONDecoder().raw_decode(state_text)
    snack = state['data']['snack']
    assert snack['hashId'] == record['hashId']
    assert snack['sdkVersion'] == record['sdk']
    assert snack['manifest']['name'] == ('عطاء' if app == 'customer' else 'عطاء — معاينة الإدارة')
    assert set(snack['code']) == set(record['sourceFiles'])
    actual = hashlib.sha256(json.dumps(snack['code'], ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()
    assert actual == record['sourceHash'], 'Published source differs from prepared source'
    api_status, _, api_body = fetch(f'https://exp.host/--/api/v2/snack/{record["hashId"]}', {'Snack-Api-Version': '3.0.0'})
    api = json.loads(api_body)
    assert api_status == 200 and api['code'] == snack['code'] and api['sdkVersion'] == record['sdk']
    assert all(file['type'] == 'CODE' for file in api['code'].values()), 'Raw Snack assets need Expo upload metadata'
    assert not any(re.search(r'require\([\"\x27]\.\./assets/', file['contents']) for file in api['code'].values())
    assert 'snack-channel=' not in record['url'], 'Saved preview must not wait for a live session'
    asset_module = snack['code']['src/assets.js']['contents']
    assert json.loads(asset_module.split('export default ', 1)[1].split(';\n', 1)[0]) == record['assetSources']
    license_text = json.loads(asset_module.split('export const notoSansArabicLicense = ', 1)[1].rstrip(';\n'))
    assert license_text == (ROOT / app / 'assets/OFL.txt').read_text()
    # SDK-bundled font/icons/safe-area modules do not receive Snackager handles.
    expected_dependencies = ['expo-video', 'expo-status-bar', 'expo-linear-gradient']
    for name in ['expo-font', 'react-native-safe-area-context', '@expo/vector-icons']:
        assert snack['dependencies'][name]['version'] == record['dependencies'][name]['version']
    if app == 'customer': expected_dependencies += ['expo-image-picker', 'expo-clipboard']
    for name in expected_dependencies:
        assert snack['dependencies'][name].get('handle'), f'Unresolved dependency: {name}'

    assets = []
    for filename in ['assets/icon.jpg', 'assets/intro.mp4', 'assets/NotoSansArabic.ttf', 'assets/OFL.txt']:
        source = next((value['uri'] for value in record['assetSources'].values() if value['uri'].endswith('/' + filename)), record['assetLicenseUrl'])
        assert source == 'https://raw.githubusercontent.com/Ammar-Zuhair/Ataa/' + record['sourceCommit'] + '/' + app + '/' + filename
        asset_status, _, content = fetch(source)
        expected = (ROOT / app / filename).read_bytes()
        assert asset_status == 200 and content == expected, f'Asset mismatch: {filename}'
        assets.append({'file': filename, 'bytes': len(content), 'sha256': hashlib.sha256(content).hexdigest(), 'verified': True})

    runtime_url = record['url'].replace('exp://', 'https://', 1) + '&platform=android'
    runtime_status, headers, body = fetch(runtime_url, DEVICE_HEADERS)
    content_type = next(value for key, value in headers.items() if key.lower() == 'content-type')
    message = email.message_from_bytes(('Content-Type: ' + content_type + '\r\nMIME-Version: 1.0\r\n\r\n').encode() + body, policy=email.policy.default)
    manifest = None
    extensions = {}
    for part in message.iter_parts():
        if part.get_param('name', header='content-disposition') == 'manifest':
            manifest = json.loads(part.get_payload(decode=True))
        elif part.get_param('name', header='content-disposition') == 'extensions':
            extensions = json.loads(part.get_payload(decode=True))
    assert runtime_status == 200 and manifest and manifest['runtimeVersion'] == 'exposdk:58.0.0'
    launch = manifest['launchAsset']
    if launch['url'] not in runtime_assets:
        asset_headers = {**DEVICE_HEADERS, **extensions.get('assetRequestHeaders', {}).get(launch['key'], {})}
        launch_status, _, bundle = fetch(launch['url'], asset_headers)
        expected_hash = base64.urlsafe_b64decode(launch['hash'] + '=' * (-len(launch['hash']) % 4))
        assert launch_status == 200 and hashlib.sha256(bundle).digest() == expected_hash
        runtime_assets[launch['url']] = len(bundle)
    results.append({
        'app': app, 'pageUrl': page_url, 'expoGoUrl': record['url'], 'snapshotId': record['id'],
        'pageStatus': status, 'sourceHashMatches': True, 'dependencyHandlesVerified': True,
        'savedSnapshotApiMatches': True, 'binaryRequireAbsent': True, 'liveChannelAbsent': True,
        'assets': assets, 'androidManifestStatus': runtime_status, 'runtimeVersion': manifest['runtimeVersion'],
        'runtimeLaunchAssetSha256Verified': True, 'runtimeLaunchAssetBytes': runtime_assets[launch['url']],
    })

report = {
    'checkedAt': datetime.now(timezone.utc).isoformat(), 'sdk': '58.0.0', 'apps': results,
    'checksPass': True, 'physicalDevice': 'not_run',
    'scope': 'Published source and saved-snapshot API/dependency/URI-asset readback and Expo Go Android protocol/launch-asset verification; runtime UI checks are in snack-runtime-checks.json; not a physical-device or financial test',
    'requestCompatibility': 'EXPO_DEVICE headers are taken from Expo Go ExpoUpdatesAppLoader.kt; generic requests are not a valid device test',
}
(OUT / 'snack-verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'apps': len(results), 'checksPass': True, 'physicalDevice': 'not_run'}))
