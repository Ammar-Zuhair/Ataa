"""Verify hierarchy, finite decorative motion, motion controls and large text on RN Web."""
import json
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'docs/review/expo'
results=[]


def pulse(page):
    return page.get_by_test_id('attention-pulse').first.locator('div').first.evaluate('(e) => [getComputedStyle(e).opacity,getComputedStyle(e).transform]')


with sync_playwright() as p:
    browser=p.chromium.launch(**({'executable_path':'/usr/bin/chromium'} if Path('/usr/bin/chromium').exists() else {}),headless=True,args=['--no-sandbox'])
    for app,port in [('customer',3010),('admin',3011)]:
        page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
        page.goto(f'http://127.0.0.1:{port}')
        tools=page.get_by_role('button',name='أدوات المعاينة',exact=True)
        tools.wait_for()
        page.wait_for_function('document.fonts.status === "loaded"')
        page.evaluate('window.scrollTo(0,0)')
        cta=page.get_by_role('button',name='تفاصيل مياه أقرب لقرية في تعز' if app=='customer' else 'مراجعة الإيصالات',exact=True)
        box=cta.bounding_box()
        footer=page.get_by_role('button',name='حسابي' if app=='customer' else 'التقارير',exact=True).bounding_box()
        assert box and footer and box['y']>=0 and box['y']+box['height'] <= footer['y'],(app,box,footer)
        page.screenshot(path=str(OUT/f'expressive-{app}-home.png'))
        tools.click()
        control=page.get_by_role('checkbox',name='إيقاف الحركة الزخرفية',exact=True)
        expect(control).to_be_checked()
        expect(control).to_be_disabled()
        tools.click()
        if app=='customer':
            a=pulse(page);page.wait_for_timeout(350);assert a==pulse(page)
            cta.click()
            expect(page.get_by_role('button',name='الحالات',exact=True)).to_have_attribute('aria-selected','true')
            page.get_by_role('button',name='ساهم لهذه الحالة',exact=True).click()
            expect(page.get_by_label('الخطوة 1 من 3',exact=True)).to_be_visible()
            page.screenshot(path=str(OUT/'expressive-customer-donate.png'))
        page.set_viewport_size({'width':320,'height':780})
        # Browser text scaling is a layout stress test; Android fontScale is separate.
        page.evaluate('''() => { const rows=[...document.querySelectorAll('[dir="auto"]')].filter(e => getComputedStyle(e).fontFamily.includes('NotoSansArabic')).map(e => [e,parseFloat(getComputedStyle(e).fontSize)]); for(const [e,size] of rows) {e.style.fontSize=(size*1.8)+'px';e.style.lineHeight=(size*2.9)+'px';} }''')
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
        page.screenshot(path=str(OUT/f'expressive-{app}-large-text.png'))
        results.append({'app':app,'primaryActionAboveFooter390':True,'reducedMotion':True,'largeBrowserText320':'passed','nativeFontScale':'not_run'})
        page.close()
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='no-preference')
    page.goto('http://127.0.0.1:3010')
    page.get_by_test_id('attention-pulse').first.wait_for()
    a=pulse(page);page.wait_for_timeout(450);assert a!=pulse(page),'Pulse did not animate'
    page.get_by_role('button',name='أدوات المعاينة',exact=True).click()
    pause=page.get_by_role('checkbox',name='إيقاف الحركة الزخرفية',exact=True)
    expect(pause).to_be_enabled()
    pause.click()
    page.wait_for_timeout(100)
    a=pulse(page);page.wait_for_timeout(300);assert a==pulse(page),'Manual pause did not stop pulse'
    pause.click()
    page.wait_for_timeout(7600)
    a=pulse(page);page.wait_for_timeout(300);assert a==pulse(page),'Decorative motion exceeded three cycles'
    results.append({'motion':'normal animates; manual pause stops; three cycles stop automatically','passed':True})
    browser.close()

(OUT/'expressive-ui-checks.json').write_text(json.dumps({'checkedAt':datetime.now(timezone.utc).isoformat(),'results':results,'checksPass':True,'scope':'RN Web; reduced-motion emulation, 390px hierarchy and 320px browser text scaling; native device/TalkBack not_run'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checksPass':True,'groups':len(results)}))
