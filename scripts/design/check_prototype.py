"""Exercise the P2 browser prototype; these checks do not validate Android or backend behavior."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/review/p2'
URL = 'http://127.0.0.1:3000/docs/design/prototype/'
screens = json.loads((ROOT / 'docs/design/prototype/screens.json').read_text())
results = []
runtime_errors = []


def passed(name):
    results.append({'check': name, 'status': 'passed', 'scope': 'browser prototype only'})


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    page.on('pageerror', lambda error: runtime_errors.append(str(error)))
    page.goto(URL)
    page.wait_for_selector('article.campaign')

    def visit(route):
        page.evaluate('(route) => location.hash = route', route)
        expect(page.locator('#note-id')).to_have_text(route)

    def click_action(name):
        page.locator(f'#screen [data-action="{name}"]').click()

    def submit():
        page.locator('#screen button[type=submit]').click()

    def check_box(name):
        page.locator(f'#screen #{name}').check()

    def text(name, value):
        page.locator(f'#screen #{name}').fill(value)

    visit('donor/donate')
    for invalid in ['', '0', '-1', '2.5', '1000000000001']:
        text('amount', invalid)
        submit()
        expect(page.locator('#error-summary')).to_be_focused()
        expect(page.locator('#amount')).to_have_attribute('aria-invalid', 'true')
    text('amount', '٣٠٠٠')
    page.locator('#goodwill').uncheck()
    submit()
    expect(page.locator('#donorName-error')).not_to_be_empty()
    check_box('goodwill')
    page.select_option('#state-choice', 'offline')
    expect(page.locator('#amount')).to_have_value('٣٠٠٠')
    expect(page.locator('#donation-form button[type=submit]')).to_be_disabled()
    click_action('retry')
    submit()
    expect(page.locator('#note-id')).to_have_text('donor/instructions')
    expect(page.locator('#screen')).to_contain_text('DEMO-NOT-AN-ACCOUNT')
    expect(page.locator('#screen')).to_contain_text('DEMO-G8N2')
    passed('Guest amount boundaries, Arabic digits, identity validation, offline retention and stable reference')

    visit('donor/receipt')
    expect(page.locator('[data-action=send-receipt]')).to_be_disabled()
    page.locator('#receipt-file').set_input_files({'name': 'synthetic.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-TEST'})
    expect(page.locator('#receipt-error')).not_to_be_empty()
    expect(page.locator('[data-action=send-receipt]')).to_be_disabled()
    page.locator('#receipt-file').set_input_files({'name': 'oversize.png', 'mimeType': 'image/png', 'buffer': b'0' * (8*1024*1024+1)})
    expect(page.locator('#receipt-error')).not_to_be_empty()
    click_action('sample-receipt')
    click_action('send-receipt')
    expect(page.locator('#note-id')).to_have_text('donor/tracking')
    expect(page.locator('#screen')).to_contain_text('قيد المراجعة')
    expect(page.locator('#screen [data-action=cancel]')).to_have_count(0)
    passed('Receipt PDF/oversize metadata rejected, send gated, review has no cancel or financial success')

    page.select_option('#donation-status', 'rejected')
    visit('donor/receipt')
    expect(page.locator('#screen')).to_contain_text('قرار الرفض السابق محفوظ')
    click_action('sample-receipt')
    click_action('send-receipt')
    expect(page.locator('#screen')).to_contain_text('DEMO-G8N2')
    page.select_option('#donation-status', 'cancelled')
    visit('donor/receipt')
    expect(page.locator('[data-action=send-receipt]')).to_have_count(0)
    passed('Rejected receipt corrected under same reference; cancelled request cannot submit receipt')

    visit('donor/home')
    page.locator('[data-campaign=care]').click()
    expect(page.locator('#screen')).to_contain_text('الفائض المخصص للحالة')
    expect(page.locator('#screen a[href="#donor/donate"]')).to_have_count(0)
    visit('donor/late')
    submit()
    expect(page.locator('#error-summary')).to_be_focused()
    check_box('lateConfirmed')
    submit()
    expect(page.locator('#note-id')).to_have_text('donor/receipt')
    expect(page.locator('#screen')).not_to_contain_text('DEMO-NOT-AN-ACCOUNT')
    visit('donor/instructions')
    expect(page.locator('#screen')).not_to_contain_text('DEMO-NOT-AN-ACCOUNT')
    visit('donor/account')
    expect(page.locator('#screen button')).to_be_disabled()
    passed('Closed campaign prevents new donation; late flow has no payment instructions; OTP unavailable')

    visit('admin/review')
    page.select_option('#role-choice', 'financial_reviewer')
    submit()
    expect(page.locator('#error-summary')).to_be_focused()
    for name in ['matchAmount', 'matchRecipient', 'matchReadable']:
        check_box(name)
    text('reviewReason', 'تطابقت الحقول في المثال الاصطناعي')
    page.select_option('#state-choice', 'conflict')
    expect(page.locator('[data-action=reject]')).to_be_disabled()
    click_action('retry')
    submit()
    expect(page.locator('#screen')).to_contain_text('معتمد في المثال')
    expect(page.locator('#screen button[type=submit]')).to_have_count(0)
    visit('admin/reverse')
    expect(page.locator('#screen button[type=submit]')).to_have_count(0)
    for restricted in ['admin/reopen', 'admin/payment', 'admin/proof', 'admin/users', 'admin/audit']:
        visit(restricted)
        expect(page.locator('#screen form')).to_have_count(0)
    passed('Reviewer sees private receipt, must match fields/reason, cannot approve twice or perform manager actions')

    page.select_option('#role-choice', 'platform_manager')
    visit('admin/reports')
    expect(page.locator('#screen .amount')).to_contain_text('١٥٠٬٠٠٠')
    visit('admin/reverse')
    submit()
    expect(page.locator('#error-summary')).to_be_focused()
    text('reverseReason', 'تصحيح اصطناعي مرتبط بالقيد الأصلي')
    check_box('reverseReauth')
    submit()
    expect(page.locator('#screen button[type=submit]')).to_be_disabled()
    visit('admin/reports')
    expect(page.locator('#screen .amount')).to_contain_text('١٢٠٬٠٠٠')
    expect(page.locator('#screen')).to_contain_text('عكس مرتبط')
    passed('Manager reversal requires reason/reauth, preserves linked original, changes only synthetic fixture once')

    visit('admin/proof')
    submit()
    expect(page.locator('#error-summary')).to_be_focused()
    text('proofText', 'وصف تنفيذ مصطنع لا يمثل حالة حقيقية')
    for name in ['proofImage', 'proofRights', 'proofReauth']:
        check_box(name)
    submit()
    expect(page.locator('#error-summary')).to_contain_text('تحتاج فيديو تنفيذ')
    check_box('proofVideo')
    submit()
    visit('donor/updates')
    expect(page.locator('#screen')).to_contain_text('تنفيذ موثق في بيانات المثال')
    visit('admin/proof')
    text('withdrawReason', 'سحب مصطنع لمراجعة خصوصية الوسائط')
    click_action('withdraw-proof')
    visit('donor/updates')
    expect(page.locator('#screen')).to_contain_text('توثيق التنفيذ غير متاح حالياً')
    visit('donor/home')
    page.locator('[data-campaign=school]').click()
    visit('donor/updates')
    expect(page.locator('#screen')).to_contain_text('تنفيذ موثق في بيانات المثال')
    passed('Execution proof needs photo/video/rights/reauth; withdrawal removes public documented claim')

    visit('admin/reopen')
    text('reopenReason', 'استئناف الحالة المؤهلة في المثال')
    text('newEnd', '2026-12-01')
    check_box('reopenReauth')
    submit()
    expect(page.locator('#newEnd-error')).not_to_be_empty()
    text('newEnd', '2027-01-01')
    submit()
    expect(page.locator('#screen')).to_contain_text('فُتحت الحالة بفعل مستقل')
    passed('Reopening is separate from reversal, requires future end/reason/reauth')

    for role in ['campaign_manager', 'report_reader']:
        page.select_option('#role-choice', role)
        visit('admin/review')
        expect(page.locator('#screen .receipt')).to_have_count(0)
        visit('admin/reverse')
        expect(page.locator('#screen button[type=submit]')).to_have_count(0)
    page.select_option('#role-choice', 'report_reader')
    visit('admin/reports')
    expect(page.locator('#screen [data-action=export-pdf]')).to_have_count(0)
    page.select_option('#role-choice', 'platform_manager')
    passed('Campaign/report roles cannot inspect receipts or reverse; report reader has no default export')

    page.reload()
    visit('admin/edit')
    text('financialReason', 'معاينة تغيير مصطنع للهدف والمستفيد')
    check_box('financialReauth')
    page.locator('#financial-edit-form button[type=submit]').click()
    expect(page.locator('#screen')).to_contain_text('تبقى مغلقة')
    visit('admin/payment')
    text('accountReason', 'اعتماد إصدار مصطنع بعد مراجعة الدليل')
    check_box('accountReauth')
    submit()
    text('suspendReason', 'سحب مصطنع لمراجعة بيانات الإصدار')
    click_action('suspend-account')
    expect(page.locator('#screen')).to_contain_text('اعتماد الإصدار مسحوب')
    visit('admin/campaigns')
    text('pauseReason', 'إيقاف مؤقت للحالة التجريبية')
    click_action('pause-water')
    visit('donor/home')
    page.locator('[data-campaign=water]').click()
    expect(page.locator('#screen a[href="#donor/donate"]')).to_have_count(0)
    visit('admin/campaigns')
    text('archiveReason', 'أرشفة مصطنعة لحالة مغلقة')
    check_box('archiveReauth')
    click_action('archive-closed')
    visit('donor/home')
    expect(page.locator('[data-campaign=closed]')).to_have_count(0)
    visit('admin/reopen')
    expect(page.locator('#screen button[type=submit]')).to_have_count(0)
    passed('Pause stops new donations; archive hides discovery; published financial edit previews no reopen; account version can be suspended')

    page.reload()
    visit('donor/home')
    page.locator('[data-campaign=water]').click()
    visit('donor/donate')
    submit()
    visit('donor/receipt')
    click_action('sample-receipt')

    overflows, small_targets, labels = [], [], []
    sweeps = [(320, 820, False), (375, 812, False), (432, 900, False), (800, 400, False), (1440, 1000, False), (320, 820, True), (800, 400, True)]
    for width, height, large in sweeps:
        page.set_viewport_size({'width': width, 'height': height})
        page.locator('#large-text').set_checked(large)
        for meta in screens:
            visit(meta['id'])
            if page.evaluate('document.documentElement.scrollWidth > innerWidth + 1'):
                overflows.append({'route': meta['id'], 'width': width, 'large': large})
            targets = page.locator('#screen button, #screen a.button, #bottom-nav a, #screen input:not([type=checkbox]):not([type=radio]), #screen .choice').evaluate_all('(els) => els.filter(e => { const r=e.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; }).map(e=>e.outerHTML.slice(0,180))')
            if targets:
                small_targets.append({'route': meta['id'], 'width': width, 'large': large, 'targets': targets})
            missing = page.locator('#screen input, #screen select, #screen textarea').evaluate_all('(els) => els.filter(e => !e.labels?.length && !e.getAttribute("aria-label")).map(e => e.id)')
            if missing:
                labels.append({'route': meta['id'], 'missing': missing})
    assert not overflows, overflows
    assert not small_targets, small_targets
    assert not labels, labels
    passed(f'{len(screens)*len(sweeps)} route/layout checks: no page overflow, 48px targets, persistent labels; includes 200% text and landscape')

    page.set_viewport_size({'width': 375, 'height': 812})
    page.locator('#large-text').uncheck()
    for state in ['loading','empty','error','offline','expired','conflict','forbidden']:
        for meta in screens:
            visit(meta['id'])
            page.select_option('#state-choice', state)
            if state in ['expired', 'forbidden']:
                expect(page.locator('#screen .receipt')).to_have_count(0)
            expect(page.locator('#screen-title')).to_have_text(meta['title'])
        page.select_option('#state-choice', 'ready')
    passed('175 screen/state combinations rendered; expired/forbidden states expose no private receipt')

    page.goto(URL)
    page.wait_for_selector('article.campaign')
    for route, filename in [('donor/home','mobile-home.png'),('donor/donate','mobile-donate.png'),('admin/review','mobile-review.png'),('donor/late','mobile-late.png')]:
        visit(route)
        page.locator('.phone').screenshot(path=str(OUT / filename))
    page.set_viewport_size({'width':320,'height':820})
    page.locator('#large-text').check()
    visit('donor/donate')
    page.locator('.phone').screenshot(path=str(OUT / 'large-text-donate.png'))
    page.locator('#large-text').uncheck()
    visit('donor/donate')
    page.locator('#screen #amount').focus()
    page.keyboard.press('Tab')
    assert page.locator(':focus').count() == 1
    focus = page.locator(':focus').evaluate('(el) => ({style:getComputedStyle(el).outlineStyle,width:getComputedStyle(el).outlineWidth})')
    assert focus['style'] != 'none' and focus['width'] != '0px', focus
    passed('Keyboard tab reaches form control with visible focus indicator')
    page.set_viewport_size({'width':1440,'height':1000})
    visit('donor/home')
    page.screenshot(path=str(OUT / 'desktop-home.png'), full_page=True)

    assert not runtime_errors, runtime_errors
    response = page.request.get('http://127.0.0.1:3000/.git/config')
    assert response.status == 404
    passed('No browser runtime errors; local review server denies Git files')
    browser.close()

report = {'date':'2026-12-04', 'scope':'P2 browser prototype, not Android/API/DB/security validation', 'browser':'system Chromium, headless, reduced motion', 'checks':results, 'runtimeErrors':runtime_errors, 'nativeAndroid':'not_run', 'humanUsability':'not_run', 'ownerApproval':'pending', 'checksPass':True}
(OUT / 'browser-checks.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
print(json.dumps({'checks':len(results), 'checksPass':True}, ensure_ascii=False))
