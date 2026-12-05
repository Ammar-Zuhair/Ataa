"""Exercise the independently exported RN Web previews; not a substitute for Expo Go/device tests."""
import json
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'docs/review/expo'
checks=[]
errors=[]


with sync_playwright() as p:
    browser=p.chromium.launch(**({'executable_path':'/usr/bin/chromium'} if Path('/usr/bin/chromium').exists() else {}),headless=True,args=['--no-sandbox'])
    customer=browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
    admin=browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
    for page,port in [(customer,3010),(admin,3011)]:
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{port}')
        page.get_by_role('button',name='أدوات المعاينة',exact=True).wait_for()

    def button(page,title): return page.get_by_role('button',name=title,exact=True)
    def screen(page,title):
        launcher=button(page,'اختيار شاشة المعاينة')
        if not launcher.count(): button(page,'أدوات المعاينة').click()
        launcher.click()
        page.get_by_test_id('screen-launcher').get_by_role('button',name=title,exact=True).click()
    def passed(label): checks.append({'check':label,'status':'passed','scope':'RN Web preview'})

    button(customer,'تفاصيل مياه أقرب لقرية في تعز').click()
    button(customer,'ساهم لهذه الحالة').click()
    customer.get_by_test_id('amount').fill('0')
    button(customer,'متابعة إلى تعليمات التحويل').click()
    expect(customer.get_by_text('أدخل ريالات صحيحة موجبة حتى 1,000,000,000,000.',exact=True).last).to_be_visible()
    customer.get_by_test_id('amount').fill('٣٠٠٠')
    button(customer,'حسابي').click()
    screen(customer,'مساهمتك')
    expect(customer.get_by_test_id('amount')).to_have_value('٣٠٠٠')
    button(customer,'متابعة إلى تعليمات التحويل').click()
    expect(customer.get_by_text('DEMO-NOT-AN-ACCOUNT',exact=True).first).to_be_visible()
    button(customer,'أرفق صورة الإيصال').click()
    expect(button(customer,'إرسال الإيصال للمراجعة في المثال')).to_be_disabled()
    button(customer,'استخدام إيصال مصطنع وصفي دون صورة').click()
    button(customer,'إرسال الإيصال للمراجعة في المثال').click()
    expect(customer.get_by_text('قيد المراجعة',exact=True).first).to_be_visible()
    expect(button(customer,'إلغاء الطلب قبل إرسال الإيصال')).to_have_count(0)
    button(customer,'الصورة غير واضحة؛ تحتاج تصحيحاً').click()
    button(customer,'إرفاق صورة مصححة بنفس المرجع').click()
    button(customer,'استخدام إيصال مصطنع وصفي دون صورة').click()
    button(customer,'إرسال الصورة المصححة للمراجعة في المثال').click()
    passed('Customer guest flow validates amount, retains reference, gates receipt send and corrects rejected image')

    button(customer,'الحالات').click()
    button(customer,'تفاصيل استكمال علاج حالة في إب').click()
    expect(button(customer,'ساهم لهذه الحالة')).to_have_count(0)
    button(customer,'لدي تحويل سابق').click()
    button(customer,'متابعة إلى إرفاق الإثبات').click()
    expect(customer.get_by_text('أكد أن هذا بلاغ تحويل وقع سابقاً.',exact=False).first).to_be_visible()
    customer.get_by_role('checkbox',name='أؤكد أنني أبلغ عن تحويل وقع سابقاً',exact=True).click()
    button(customer,'متابعة إلى إرفاق الإثبات').click()
    expect(customer.get_by_text('DEMO-NOT-AN-ACCOUNT',exact=True)).to_have_count(0)
    button(customer,'حسابي').click()
    expect(button(customer,'إرسال رمز التحقق غير متاح')).to_be_disabled()
    passed('Closed campaign has no new transfer CTA; late submission has no account; OTP unavailable')

    button(admin,'مراجعة الإيصالات').click()
    button(admin,'فتح الإيصال الخاص للمراجعة').click()
    button(admin,'تأكيد اعتماد المبلغ كاملاً في المثال').click()
    expect(admin.get_by_text('طابق المبلغ والمستفيد والطريقة ووضوح الصورة وإشارات التكرار قبل الاعتماد.',exact=False).first).to_be_visible()
    for label in ['المبلغ يطابق مبلغ الطلب','المستفيد والطريقة يطابقان الطلب','الصورة واضحة وإشارات التكرار محسومة']:
        admin.get_by_role('checkbox',name=label,exact=True).click()
    admin.get_by_test_id('reviewReason').fill('مطابقة مصطنعة لحقول الإيصال')
    button(admin,'الرئيسية').click()
    button(admin,'مراجعة الإيصالات').click()
    button(admin,'فتح الإيصال الخاص للمراجعة').click()
    expect(admin.get_by_test_id('reviewReason')).to_have_value('مطابقة مصطنعة لحقول الإيصال')
    expect(admin.get_by_role('checkbox',name='المبلغ يطابق مبلغ الطلب',exact=True)).to_be_checked()
    button(admin,'تأكيد اعتماد المبلغ كاملاً في المثال').click()
    expect(admin.get_by_text('معتمد في المثال',exact=True).first).to_be_visible()
    expect(button(admin,'تأكيد اعتماد المبلغ كاملاً في المثال')).to_have_count(0)
    button(admin,'عكس القيد المعتمد').click()
    admin.get_by_test_id('reverseReason').fill('تصحيح مصطنع مرتبط بالقيد')
    admin.get_by_role('checkbox',name='محاكاة إعادة تحقق حديثة للمدير',exact=True).click()
    button(admin,'تأكيد عكس كامل المبلغ في المثال').click()
    expect(button(admin,'تأكيد عكس كامل المبلغ في المثال')).to_be_disabled()
    passed('Admin review requires matches/reason; approval and linked reversal happen once in mock state')

    button(admin,'الرئيسية').click()
    admin.get_by_role('radio',name='مراجع مالي',exact=True).click()
    screen(admin,'عكس قيد معتمد')
    expect(button(admin,'تأكيد عكس كامل المبلغ في المثال')).to_have_count(0)
    screen(admin,'الملخص المالي')
    expect(button(admin,'طلب تقرير PDF تجريبي')).to_have_count(0)
    button(admin,'الرئيسية').click()
    admin.get_by_role('radio',name='مدير المنصة',exact=True).click()
    screen(admin,'إثبات تنفيذ الحالة')
    admin.get_by_test_id('proofText').fill('وصف تنفيذ مصطنع')
    for label in ['توفر موضع صورة تنفيذ تجريبية مفحوصة','مراجعة مرجع الحقوق والخصوصية وطمس المعلومات الحساسة','محاكاة إعادة تحقق حديثة للمدير']:
        admin.get_by_role('checkbox',name=label,exact=True).click()
    button(admin,'نشر إثبات التنفيذ في المثال').click()
    expect(admin.get_by_text('إعلان التنفيذ الموثق يحتاج صورة وفيديو منشورين على الأقل.',exact=False).first).to_be_visible()
    admin.get_by_role('checkbox',name='توفر موضع فيديو تنفيذ تجريبي مفحوص',exact=True).click()
    button(admin,'نشر إثبات التنفيذ في المثال').click()
    admin.get_by_test_id('withdrawReason').fill('سحب مصطنع لمراجعة الخصوصية')
    button(admin,'سحب الإثبات من العرض العام في المثال').click()
    expect(admin.get_by_text('توثيق التنفيذ غير متاح حالياً؛ لا ادعاء documented بلا إثبات ظاهر.',exact=True).first).to_be_visible()
    passed('Role guard and independent export permission; proof needs photo/video and withdrawal removes public claim')

    screen_data=json.loads((ROOT/'docs/design/prototype/screens.json').read_text())
    overflows=[]
    for page,app,prefix in [(customer,'customer','donor'),(admin,'admin','admin')]:
        for width,height in [(320,820),(390,844),(800,400)]:
            page.set_viewport_size({'width':width,'height':height})
            for meta in [s for s in screen_data if s['id'].startswith(prefix+'/')]:
                screen(page,meta['title'])
                assert 'عميل' not in page.locator('body').inner_text(), meta['id']
                if page.evaluate('document.documentElement.scrollWidth > innerWidth + 1'):
                    overflows.append({'app':app,'screen':meta['id'],'width':width})
        page.set_viewport_size({'width':390,'height':844})
        button(page,'الحالات' if app=='customer' else 'الرئيسية').click()
        page.evaluate('window.scrollTo(0,0)')
        page.screenshot(path=str(OUT/(app+'-home.png')),full_page=True)
    assert not overflows,overflows
    assert not errors,errors
    passed('25 screens across 320/390/800 landscape: no unwanted public label, horizontal overflow or JS runtime errors')
    browser.close()

result={'date':datetime.now(timezone.utc).date().isoformat(),'scope':'React Native Web exports; native Android build/device/TalkBack not tested here','checks':checks,'runtimeErrors':errors,'checksPass':True}
(OUT/'web-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'checks':len(checks),'checksPass':True}))
