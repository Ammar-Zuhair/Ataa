"""Exercise the published code in Expo's Snack web runtime, including live asset loading.

Saved mode uses the real native API response through a browser transport shim because
exp.host does not grant the standalone web player's CORS preflight. It is not a phone test.
"""
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/review/expo'
checks = []
live_page_errors = []


def button(frame, label):
    return frame.get_by_role('button', name=label, exact=True)


with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path':'/usr/bin/chromium'} if Path('/usr/bin/chromium').exists() else {}), headless=True, args=['--no-sandbox'])
    for app in ['customer', 'admin']:
        record = json.loads((OUT / f'snack-{app}.json').read_text())
        for mode in ['saved', 'live']:
            print(f'Checking {app}: {mode}', flush=True)
            context = browser.new_context(viewport={'width': 1440 if mode == 'live' else 390, 'height': 1000 if mode == 'live' else 844}, reduced_motion='reduce')
            page = context.new_page()
            page.set_default_timeout(15000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            if mode == 'saved':
                api_url = f'https://exp.host/--/api/v2/snack/{record["hashId"]}'
                api = subprocess.check_output(['curl', '-fsSL', '--max-time', '30', '-H', 'Snack-Api-Version: 3.0.0', api_url])
                assert json.loads(api)['hashId'] == record['hashId']
                page.route(api_url, lambda route: route.fulfill(status=200, content_type='application/json', body=api))
                page.goto('https://snack-runtime.eascdn.net/v2/58/index.html?initialUrl=' + quote(record['url'], safe=''), wait_until='domcontentloaded', timeout=45000)
                frame = page.main_frame
            else:
                page.goto(f'https://snack.expo.dev/{record["hashId"]}', wait_until='domcontentloaded', timeout=45000)
                page.locator('iframe').first.wait_for(timeout=30000)
                frame = page.locator('iframe').first.content_frame

            button(frame, 'أدوات المعاينة').wait_for(timeout=45000)
            assert 'Unexpected character' not in frame.locator('body').inner_text()
            assert 'Connecting' not in frame.locator('body').inner_text()
            frame.locator('img').first.wait_for()
            expect(frame.locator('img').first).to_have_js_property('complete', True)
            assert frame.locator('img').first.evaluate('(image) => image.naturalWidth > 0')
            font = frame.locator('body').evaluate("() => [...document.fonts].filter(f => f.family.includes('NotoSansArabic')).map(f => ({family:f.family,status:f.status}))")
            assert font and all(item['status'] == 'loaded' for item in font), 'Arabic font did not load'

            if mode == 'saved':
                page.screenshot(path=str(OUT / f'snack-{app}-home.png'))
            if app == 'customer':
                button(frame, 'تفاصيل مياه أقرب لقرية في تعز').click()
                button(frame, 'ساهم لهذه الحالة').click()
                frame.get_by_test_id('amount').fill('٣٠٠٠')
                button(frame, 'متابعة إلى تعليمات التحويل').click()
                expect(frame.get_by_text('DEMO-NOT-AN-ACCOUNT', exact=True).first).to_be_visible()
                button(frame, 'أرفق صورة الإيصال').click()
                button(frame, 'استخدام إيصال مصطنع وصفي دون صورة').click()
                button(frame, 'إرسال الإيصال للمراجعة في المثال').click()
                expect(frame.get_by_text('قيد المراجعة', exact=True).first).to_be_visible()
                button(frame, 'أدوات المعاينة').click()
                button(frame, 'اختيار شاشة المعاينة').click()
                frame.get_by_test_id('screen-launcher').get_by_role('button', name='مقدمة عطاء', exact=True).click()
                frame.locator('video').wait_for()
                frame.locator('video').evaluate('(video) => new Promise((resolve, reject) => { if(video.readyState >= 1) return resolve(); video.addEventListener("loadedmetadata", resolve, {once:true}); video.addEventListener("error", () => reject(new Error("Video failed")), {once:true}); setTimeout(() => reject(new Error("Video metadata timeout")), 15000); })')
                assert frame.locator('video').evaluate('(video) => video.duration > 0')
                button(frame, 'تخطي المقدمة وتصفح الحالات').click()
            else:
                button(frame, 'مراجعة الإيصالات').click()
                button(frame, 'فتح الإيصال الخاص للمراجعة').click()
                for label in ['المبلغ يطابق مبلغ الطلب', 'المستفيد والطريقة يطابقان الطلب', 'الصورة واضحة وإشارات التكرار محسومة']:
                    frame.get_by_role('checkbox', name=label, exact=True).click()
                frame.get_by_test_id('reviewReason').fill('مطابقة مصطنعة لاختبار المعاينة المنشورة')
                button(frame, 'تأكيد اعتماد المبلغ كاملاً في المثال').click()
                expect(frame.get_by_text('معتمد في المثال', exact=True).first).to_be_visible()

            assert 'Unexpected character' not in frame.locator('body').inner_text()
            if mode == 'saved':
                assert not errors, errors
            else:
                # A page error may come from either the Snack editor or its iframe.
                # Preserve these separately from the isolated saved-runtime result.
                live_page_errors += [{'app': app, 'message': error[:250]} for error in errors]
            checks.append({'app': app, 'mode': mode, 'snapshotId': record['id'], 'startup': 'passed', 'arabicFontLoaded': True, 'iconLoaded': True, 'flow': 'passed', 'videoMetadata': 'passed' if app == 'customer' else 'not_applicable', 'apiCorsTransportShim': mode == 'saved'})
            print(f'Passed {app}: {mode}', flush=True)
            context.close()
    browser.close()

report = {'checkedAt': datetime.now(timezone.utc).isoformat(), 'checks': checks, 'checksPass': True, 'physicalDevice': 'not_run', 'scope': 'Official Snack web runtime with real saved code and live sessions; saved mode bridges exp.host CORS using its actual API response. No native-device or TalkBack claim.', 'livePageErrors': live_page_errors, 'errorScope': 'Saved runtime had zero uncaught JS errors; live page emitted the opaque/storage errors listed here, while startup/assets/flows succeeded. Opaque errors are not attributed to a specific frame.'}
(OUT / 'snack-runtime-checks.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'runs': len(checks), 'checksPass': True, 'physicalDevice': 'not_run'}))
