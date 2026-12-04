const [fixtures, screens] = await Promise.all([
  fetch('fixtures.json').then(r => r.json()), fetch('screens.json').then(r => r.json())
]);
const $ = selector => document.querySelector(selector);
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money = value => new Intl.NumberFormat('ar-YE').format(BigInt(value));
const num = value => `<bdi>${escape(money(value))}</bdi>`;
const amount = value => `<div class="amount">${num(value)} <span class="currency">ر.ي</span></div>`;
const link = (route, label, kind = 'secondary') => `<a class="button ${kind}" href="#${route}">${escape(label)}</a>`;
const action = (id, label, kind = 'secondary', disabled = false) => `<button type="button" class="${kind}" data-action="${id}" ${disabled ? 'disabled' : ''}>${escape(label)}</button>`;
const notice = (text, kind = '') => `<div class="notice ${kind}"><p>${escape(text)}</p></div>`;
const badge = (text, kind = '') => `<span class="badge ${kind}">${escape(text)}</span>`;
const roles = {platform_manager:'مدير المنصة',campaign_manager:'مدير حملات',financial_reviewer:'مراجع مالي',report_reader:'قارئ تقارير'};
let route, app, role = 'platform_manager', mode = 'ready', campaignId = 'water';
let form = {}, errors = {}, message = '', receiptName = '', receiptError = '', receiptValid = false;
let status = 'awaiting_receipt', reference = 'DEMO-G8N2', created = false, late = false;
let reviewStatus = 'under_review', proofPublished = false, proofWithdrawn = false, proposed = false, accountApproved = false, reopened = false;
let reviewZoom = false, draftSaved = false, staffDisabled = false;
let waterPaused = false, closedArchived = false, accountSuspended = false;
const campaign = () => {
  const c = fixtures.campaigns.find(c => c.id === campaignId) || fixtures.campaigns[0];
  return c.id === 'water' && waterPaused ? {...c,funding:'paused'} : c;
};
const currentTotals = c => c.id === 'care' && reviewStatus !== 'under_review' && reviewStatus !== 'rejected' ? {...c, ...fixtures.reviewResults[reviewStatus], count:reviewStatus === 'approved' ? c.count + 1 : c.count} : c;
const isManager = () => role === 'platform_manager';
const can = permission => isManager() || ({review:role === 'financial_reviewer',campaign:role === 'campaign_manager',report:['financial_reviewer','report_reader'].includes(role)})[permission];
const blocked = text => notice(text || 'هذا الإجراء متاح لمدير المنصة فقط. الصلاحية يعاد فحصها في الخادم عند التنفيذ.', 'warn');
function field(name, label, type = 'text', hint = '', fallback = '') {
  return `<label for="${name}">${escape(label)}</label><input id="${name}" name="${name}" type="${type}" value="${escape(form[name] ?? fallback)}" ${['amount','lateAmount'].includes(name) ? 'inputmode="numeric" dir="ltr"' : ''} ${type === 'tel' ? 'dir="ltr"' : ''} aria-describedby="${name}-hint ${name}-error" aria-invalid="${!!errors[name]}"><p class="small" id="${name}-hint">${escape(hint)}</p><p class="error-text" id="${name}-error">${escape(errors[name] || '')}</p>`;
}
function textArea(name, label, fallback = '') {
  return `<label for="${name}">${label}</label><textarea id="${name}" name="${name}" aria-describedby="${name}-error" aria-invalid="${!!errors[name]}">${escape(form[name] ?? fallback)}</textarea><p class="error-text" id="${name}-error">${escape(errors[name] || '')}</p>`;
}
function check(name, label, checked = false) {
  return `<label class="choice" for="${name}"><input id="${name}" name="${name}" type="checkbox" ${form[name] ?? checked ? 'checked' : ''}>${escape(label)}</label>`;
}
function summary(c) {
  c = currentTotals(c);
  const progress = Math.min(100, Number(BigInt(c.confirmed) * 100n / BigInt(c.target)));
  const funding = c.funding === 'published' || (c.id === 'closed' && reopened) ? 'تستقبل المساهمات' : BigInt(c.confirmed) >= BigInt(c.target) ? 'اكتمل التمويل' : 'مغلقة';
  return `${badge(funding, funding === 'تستقبل المساهمات' ? 'ok' : '')}${amount(c.confirmed)}<p class="small">الصافي المؤكد من التبرعات المعتمدة</p><progress value="${progress}" max="100" aria-label="التقدم نحو هدف التمويل، ${progress} بالمئة"></progress><div class="stats"><div><span>الهدف</span><strong>${num(c.target)} ر.ي</strong></div><div><span>المتبقي</span><strong>${num(c.remaining)} ر.ي</strong></div><div><span>الفائض المخصص للحالة</span><strong>${num(c.surplus)} ر.ي</strong></div><div><span>تبرعات معتمدة</span><strong>${c.count}</strong></div></div>`;
}
function errorSummary() {
  if (!Object.keys(errors).length) return '';
  return `<div class="notice error" id="error-summary" tabindex="-1" role="alert"><h2>راجع الحقول التالية</h2>${Object.entries(errors).map(([key,text]) => `<p><a href="#${key}" data-focus="${key}">${escape(text)}</a></p>`).join('')}</div>`;
}
function receiptPanel() {
  const r = fixtures.review;
  return `<div class="receipt" style="font-size:${reviewZoom ? '1.25' : '1'}em"><span class="small">إيصال مصطنع لتجربة المراجعة فقط</span><h2>إثبات تحويل تجريبي</h2><dl class="key-value"><dt>المبلغ في المثال</dt><dd>${num(r.amount)} ر.ي</dd><dt>المستفيد</dt><dd>${r.beneficiary}</dd><dt>الطريقة</dt><dd>${r.method}</dd><dt>معرف غير صالح</dt><dd><bdi>${r.identifier}</bdi></dd><dt>تاريخ التحويل</dt><dd><bdi>${r.reportedDate}</bdi></dd></dl><span class="small">ليس إيصالاً بنكياً أو إثبات استلام فعلي</span></div>`;
}
function content(id) {
  const c = campaign(), r = fixtures.review;
  switch (id) {
    case 'donor/home': return `<p>اختر حالة، وتابع مساهمتك حتى مراجعتها.</p>${notice('كل الحالات والأرقام في هذه التجربة مصطنعة.')}${fixtures.campaigns.filter(c => !(c.id === 'closed' && closedArchived)).map(c => `<article class="campaign"><div class="media-placeholder"><span>موضع صورة الحالة<br>بانتظار مواد مرخصة</span><span class="case-number" aria-hidden="true">${c.number}</span></div><div class="campaign-body"><p class="small">${c.location}</p><h2>${c.title}</h2>${summary(c.id === 'water' && waterPaused ? {...c,funding:'paused'} : c)}<a class="button secondary" href="#donor/detail" data-campaign="${c.id}">تفاصيل ${c.title}</a></div></article>`).join('')}`;
    case 'donor/detail': {
      const open = c.funding === 'published' || (c.id === 'closed' && reopened);
      const documented = c.fulfillment === 'documented' || (c.id === 'care' && proofPublished);
      return `<p class="small">${c.location}</p><h2>${c.title}</h2>${summary(c)}<section class="section"><h2>قصة الحالة</h2><p>${c.story}</p></section><section class="section"><h2>تنفيذ الحالة</h2>${badge(documented ? 'تنفيذ موثق في المثال' : 'لم ينشر توثيق التنفيذ بعد')}${link('donor/updates','عرض تحديثات التنفيذ')}</section>${open ? link('donor/donate','ساهم لهذه الحالة','primary') : notice('استقبال تحويلات جديدة مغلق. إذا سبق أن حولت، يمكنك تقديم إيصالك للمراجعة.','warn')}${link('donor/late','لدي تحويل سابق')}${action('share','مشاركة رابط الحالة')}`;
    }
    case 'donor/donate':
      if (c.funding !== 'published' && !(c.id === 'closed' && reopened)) return notice('أُغلق استقبال مساهمات جديدة لهذه الحالة. لم ينشأ طلب.') + link('donor/late','إثبات تحويل سابق');
      return `<p>${c.title}</p><p class="screen-meta">1 من 3 · المبلغ والبيانات</p>${errorSummary()}<form id="donation-form" novalidate>${field('amount','المبلغ بالريال اليمني','text','ريالات صحيحة من 1 إلى 1,000,000,000,000.','3000')}<fieldset><legend>طريقة التحويل الخاصة بالحالة</legend><label class="choice"><input type="radio" name="method" value="bank" ${form.method !== 'wallet' ? 'checked' : ''}>بنك تجريبي</label><label class="choice"><input type="radio" name="method" value="wallet" ${form.method === 'wallet' ? 'checked' : ''}>محفظة تجريبية</label></fieldset>${check('goodwill','أظهر مساهمتي باسم فاعل خير',true)}${field('donorName','الاسم الكامل عند اختيار إظهاره','text','اتركه فارغاً إذا اخترت فاعل خير.')}${field('phone','رقم هاتفك','tel','استخدم DEMO-PHONE في النموذج. الهاتف مطلوب في التطبيق؛ لا ينشر للعامة.','DEMO-PHONE')}<p class="small">ستظهر تعليمات الطريقة بعد تثبيت طلبك. الحساب غير مطلوب.</p><button class="primary" type="submit">متابعة إلى تعليمات التحويل</button></form>`;
    case 'donor/instructions':
      if (!created) return notice('لا يوجد طلب نشط في هذه التجربة. ابدأ باختيار مبلغ وطريقة.') + link('donor/donate','تحديد المساهمة','primary');
      if (status === 'cancelled') return notice('ألغي الطلب قبل إرسال إيصال. لا تستخدم تعليماته لبدء تحويل.') + link('donor/tracking','متابعة حالة الطلب');
      if (late) return notice('هذا بلاغ تحويل وقع سابقاً، ولا يعرض تعليمات تحويل جديد.') + link('donor/receipt','إرفاق الإيصال','primary');
      return `<p class="screen-meta">2 من 3 · بيانات الطريقة المحفوظة</p>${badge('بانتظار الإيصال')}${amount(form.amount || '3000')}<dl class="key-value"><dt>الحالة</dt><dd>${c.title}</dd><dt>الطريقة</dt><dd>${form.method === 'wallet' ? 'محفظة تجريبية' : 'بنك تجريبي'}</dd><dt>صاحب الحساب</dt><dd>مستفيد تجريبي</dd><dt>معرف التجربة</dt><dd><bdi>DEMO-NOT-AN-ACCOUNT</bdi></dd><dt>مرجع الطلب</dt><dd><bdi>${reference}</bdi></dd></dl>${notice('هذه بيانات غير قابلة للتحويل. في التطبيق تظهر النسخة المعتمدة المحفوظة لطلبك، ولا تتبدل بتعديل الطريقة لاحقاً.')}${action('copy-account','نسخ معرف التجربة')}${link('donor/receipt','أرفق صورة الإيصال','primary')}${action('cancel','إلغاء الطلب قبل إرسال الإيصال')}`;
    case 'donor/receipt':
      if (!created) return notice('ابدأ طلباً أو بلاغ تحويل سابق أولاً.') + link('donor/donate','تحديد المساهمة');
      if (status === 'cancelled') return notice('هذا الطلب ملغي. إذا وقع تحويل بالفعل، قدّم بلاغ تحويل سابق مرتبطاً بمرجعه دون محو الطلب القديم.') + link('donor/late','إثبات تحويل وقع سابقاً');
      if (status === 'under_review' || status === 'approved') return notice('أُرسل هذا الطلب للمراجعة. يمكنك متابعة حالته دون إرسال طلب آخر.') + link('donor/tracking','متابعة الطلب','primary');
      return `<p class="screen-meta">3 من 3 · صورة خاصة بالمراجعة</p><p>المرجع <bdi>${reference}</bdi></p>${status === 'rejected' ? notice('الصورة السابقة غير واضحة. أرسل إصداراً أوضح لنفس المبلغ والطريقة. قرار الرفض السابق محفوظ.','warn') : ''}<label for="receipt-file">اختر صورة إيصال تجريبية</label><input id="receipt-file" type="file" accept="image/jpeg,image/png" aria-describedby="receipt-hint receipt-error" aria-invalid="${!!receiptError}"><p id="receipt-hint" class="small">JPEG أو PNG حتى 8MiB. لا PDF. النموذج يفحص الحجم والنوع المعلن فقط؛ فحص المحتوى الفعلي على الخادم لاحقاً.</p><p id="receipt-error" class="error-text" role="alert">${escape(receiptError)}</p><p id="receipt-name">${escape(receiptName || 'لم تختر صورة بعد')}</p>${notice('الإيصال خاص بك وبالمراجع المخول. لا يظهر ضمن صور تنفيذ الحالة.')}${action('sample-receipt','استخدام صورة تجريبية وصفية')}${action('send-receipt',status === 'rejected' ? 'إرسال الصورة المصححة للمراجعة' : 'إرسال الإيصال للمراجعة','primary',!receiptValid)}<p class="small">الإرسال لا يعني الاعتماد أو إضافة المبلغ إلى الإجمالي.</p>`;
    case 'donor/tracking': {
      if (!created) return notice('لا توجد مساهمة محفوظة في تجربة هذا الجهاز. المرجع وحده لا يتيح قراءة تبرع.') + link('donor/home','تصفح الحالات','primary') + link('donor/support','فقدت إمكانية التتبع');
      const labels = {awaiting_receipt:'بانتظار الإيصال',under_review:'قيد المراجعة',approved:'مقبول',rejected:'بحاجة إلى صورة أوضح',cancelled:'ملغي قبل إرسال الإيصال'};
      return `<p>مرجع مساهمتك <bdi>${reference}</bdi></p>${badge(labels[status],status === 'approved' ? 'ok' : '')}${amount(form.amount || form.lateAmount || '3000')}<ol class="timeline"><li><strong>تم إنشاء طلبك في التجربة</strong>لم يضف مبلغ إلى الإجمالي.</li>${['under_review','approved','rejected'].includes(status) ? '<li><strong>تم استلام الإيصال للمراجعة</strong>تراجع الصورة وحقول التحويل بشرياً.</li>' : ''}${status === 'approved' ? '<li><strong>اعتمد المراجع المساهمة</strong>هذا تمثيل لقرار الخادم في الإنتاج.</li>' : status === 'rejected' ? '<li><strong>السبب: الصورة غير واضحة</strong>احتفظنا بمرجعك وبقرار الصورة السابقة.</li>' : ''}</ol>${status === 'awaiting_receipt' || status === 'rejected' ? link('donor/receipt',status === 'rejected' ? 'إرفاق صورة مصححة' : 'إرفاق الإيصال','primary') : ''}${status === 'awaiting_receipt' ? action('cancel','إلغاء الطلب قبل إرسال الإيصال') : ''}${status === 'under_review' ? notice('المبلغ قيد المراجعة ولم يحتسب بعد. لا تحوّل مرة أخرى عند تأخر النتيجة.') + action('refresh','تحديث حالة المساهمة') : ''}${notice('في التطبيق يُحفظ مفتاح المتابعة بأمان على جهازك. لا تشارك بياناته. فقده يحتاج مسار دعم موثق؛ الهاتف أو المرجع وحده لا يكفي.')}${link('donor/support','مساعدة في التتبع')}`;
    }
    case 'donor/late': return `<p>${c.title}</p>${notice('استخدم هذا المسار فقط لإثبات تحويل وقع سابقاً. لا تبدأ تحويلاً جديداً إلى حالة مغلقة.','warn')}${errorSummary()}<form id="late-form" novalidate>${field('lateAmount','مبلغ التحويل السابق بالريال','text','طابق المبلغ الظاهر في الإيصال.','15000')}${field('transferDate','تاريخ التحويل المبلغ عنه','date','','2026-12-03')}${field('recipient','المستفيد كما يظهر في الإيصال','text','إن كانت الطريقة القديمة غير متاحة، لا نخترع نسخة تاريخية.','مستفيد تجريبي')}${field('lateMethod','طريقة التحويل في الإيصال','text','','بنك تجريبي')}${field('latePhone','رقم الهاتف','tel','استخدم DEMO-PHONE فقط.','DEMO-PHONE')}${check('lateConfirmed','أؤكد أنني أبلغ عن تحويل وقع سابقاً')}<button class="primary" type="submit">متابعة إلى إرفاق الإثبات</button></form>`;
    case 'donor/updates': {
      const published = c.fulfillment === 'documented' || (c.id === 'care' && proofPublished);
      return published ? `<h2>${c.title}</h2>${badge('تنفيذ موثق في بيانات المثال','ok')}<p class="small">4 ديسمبر 2026 · تحديث منشور تمثيلي</p><p>مساحة لعرض ما تم تنفيذه وتاريخ التنفيذ والمواد التي راجعها المدير.</p><div class="media-placeholder">موضع صورة التنفيذ المنشورة<br>لا صورة مستفيد حقيقية مرفقة</div><div class="section"><h2>فيديو توثيق التنفيذ</h2><p>موضع فيديو منشور مع وصف وتفريغ نصي. لا وسائط تنفيذ مرخصة مرفقة في هذه التجربة.</p><button type="button" class="secondary" disabled>الفيديو التجريبي غير مرفق</button></div>${notice('لا تظهر إيصالات المتبرعين في هذا القسم.')}` : `${notice(c.id === 'care' && proofWithdrawn ? 'توثيق التنفيذ غير متاح حالياً بعد سحب آخر تحديث. يبقى تاريخ المساهمة المالي محفوظاً.' : 'لم ينشر توثيق التنفيذ بعد. اكتمال التمويل لا يثبت التنفيذ.')}${link('donor/detail','العودة إلى تفاصيل الحالة')}`;
    }
    case 'donor/account': return `${notice('تسجيل الحساب برقم الهاتف غير متاح حالياً. سنفعله بعد تهيئة مزود التحقق واختباره.')}${action('otp','إرسال رمز التحقق غير متاح','secondary',true)}<p>يمكنك المساهمة كضيف ومتابعة طلبك على جهازك. ربط مساهمة بحساب لاحقاً يتطلب إثبات ملكية الطلب والهاتف معاً.</p>${link('donor/tracking','متابعة مساهمتي','primary')}${link('donor/home','تصفح الحالات')}`;
    case 'donor/support': return `<h2>فقدت الوصول إلى المساهمة؟</h2><p>المرجع وحده أو إدخال رقم الهاتف لا يفتح سجل المساهمات. يتطلب الاسترداد مراجعة موثقة لملكية الطلب.</p>${notice('قناة الدعم الرسمية قيد الإعداد. لا يوجد إرسال بلاغ دعم في هذا النموذج.')}${link('donor/tracking','الرجوع إلى المتابعة')}`;
    case 'donor/notifications': return `${check('notifications','أرغب بإشعارات الحالات الجديدة')}${notice('تفضيل تمثيلي في ذاكرة الصفحة فقط. لا تُرسل إشعارات فعلية ولا يُطلب إذن نظام.')}${action('share','نسخ رابط الحالة العام')}${link('donor/tracking','متابعة الطلب دون إشعارات')}`;
    case 'donor/intro': return `<p>مقدمة اختيارية من أصل الهوية المرفق. يمكنك تخطيها فوراً.</p><video controls muted preload="none" aria-label="مقدمة شعار عطاء؛ ليست توثيق تنفيذ حالة"><source src="../../../02_التصميم_والهوية/ataa_intro.mp4" type="video/mp4"><p>تعذر تشغيل المقدمة. تابع إلى الحالات.</p></video><p class="small">وصف بصري: يدان وقلب ونبتة ثم شعار عطاء. لا يعتمد الصوت أو حقوقه بهذه المعاينة؛ التشغيل يدوي.</p>${link('donor/home','تخطي المقدمة وتصفح الحالات','primary')}`;
    case 'admin/login': return `<p>دخول الموظفين بدعوة خاصة. المدير والمراجع المالي يحتاجان تحققاً إضافياً في التطبيق.</p>${notice('هذه مساحة تجربة، ولا تتصل بمزود مصادقة. لا تُدخل كلمة مرور حقيقية.')}${field('staffEmail','البريد الوظيفي','email','الحقل لعرض تصميم الدخول فقط.')}${field('staffPassword','كلمة المرور','password','لن تستخدم هذه البيانات للمصادقة أو تحفظها الصفحة.')}${field('staffTotp','رمز التحقق الإضافي عند طلبه','text','TOTP للمدير والمراجع؛ لا تدخل رمزاً فعلياً هنا.')}${link('admin/dashboard','فتح مساحة التجربة','primary')}`;
    case 'admin/dashboard': return `<p>الدور في التجربة: ${roles[role]}</p><h2>العمل التالي</h2>${can('review') ? link('admin/queue','مراجعة إيصالات بانتظار القرار','primary') : ''}${can('campaign') ? link('admin/campaigns','إدارة الحالات ومواد التنفيذ') : ''}${isManager() ? link('admin/payment','مراجعة إصدار حساب مقترح') + link('admin/users','إدارة الموظفين') + link('admin/audit','قراءة سجل التدقيق') : ''}${can('report') ? link('admin/reports','عرض الملخص المالي') : ''}${notice('لا تحتسب الطلبات المعلقة ضمن الصافي. بيانات هذه المساحة مصطنعة.')}`;
    case 'admin/queue': return !can('review') ? blocked('قراءة التبرعات والإيصالات متاحة للمدير والمراجع المالي المخولين فقط.') : `<p>طلب في المثال بانتظار المراجعة البشرية.</p><div class="row"><h2><bdi>${r.reference}</bdi></h2>${amount(r.amount)}${badge('تحويل سابق لحالة مغلقة','warn')}<p>استكمال علاج حالة في إب</p><p class="small">المصدر: ${r.source} · ${r.reportedDate}</p>${link('admin/review','فتح صورة الإيصال للمراجعة','primary')}</div>`;
    case 'admin/review':
      if (!can('review')) return blocked('ليس لهذا الدور حق قراءة الإيصال الخاص أو اتخاذ قرار.');
      return `<p>مرجع <bdi>${r.reference}</bdi> · ${badge(reviewStatus === 'under_review' ? 'قيد المراجعة' : reviewStatus === 'approved' ? 'معتمد في المثال' : reviewStatus === 'reversed' ? 'معكوس مع بقاء أصل الاعتماد' : 'مرفوض في المثال')}</p>${notice('صورة الإيصال أساس مراجعة بشرية؛ لا تحقق بنكي آلي. رابط الصورة في التطبيق مؤقت ويجدد بعد فحص التفويض.')}${receiptPanel()}${action('zoom-receipt',reviewZoom ? 'عرض الإيصال بالحجم العادي' : 'تكبير الإيصال')}${reviewStatus === 'under_review' ? `${errorSummary()}<form id="review-form" novalidate><h2 class="section">مطابقة حقول الصورة</h2>${check('matchAmount','المبلغ يطابق مبلغ الطلب')}${check('matchRecipient','المستفيد والطريقة يطابقان الطلب')}${check('matchReadable','الصورة واضحة ولا توجد إشارة تكرار غير محسومة')}${textArea('reviewReason','سبب القرار أو ملاحظة المراجعة')}<button class="primary" type="submit">تأكيد اعتماد المبلغ كاملاً</button>${action('reject','رفض مع حفظ السبب','danger')}${action('escalate','إحالة الاشتباه إلى المدير')}</form>` : notice('حفظ المثال قراراً واحداً. إعادة المحاولة لا تضيف مبلغاً ثانياً. الاختبار المالي الحقيقي في P6.')}${isManager() && reviewStatus === 'approved' ? link('admin/reverse','عكس القيد المعتمد') : ''}${link('admin/reports','عرض أثر القرار في الملخص')}`;
    case 'admin/campaigns': return !can('campaign') ? blocked('إدارة الحالات متاحة لدور إدارة الحملات أو المدير.') : `${link('admin/edit','إعداد مسودة حالة','primary')}${fixtures.campaigns.map(c => `<div class="row"><h2>${c.title}</h2>${summary(c.id === 'water' && waterPaused ? {...c,funding:'paused'} : c)}${c.id === 'closed' && isManager() && !closedArchived ? link('admin/reopen','مراجعة شروط إعادة الفتح') : ''}${c.id === 'closed' && closedArchived ? badge('مؤرشفة، مخفية من الاكتشاف') : ''}</div>`).join('')}<section class="section"><h2>إيقاف الحالة المفتوحة في المثال</h2>${field('pauseReason','سبب الإيقاف المؤقت')}${action('pause-water','تأكيد إيقاف استقبال مساهمات جديدة','secondary',waterPaused)}<p class="small">يحفظ الإيقاف المال والطلبات السابقة. إعادة الفتح لا تتم بزر النشر.</p></section>${isManager() ? `<section class="section"><h2>أرشفة الحالة المغلقة بعد التصحيح</h2>${field('archiveReason','سبب الأرشفة')}${check('archiveReauth','محاكاة إعادة تحقق حديثة للمدير')}${action('archive-closed','تأكيد إخفاء الحالة من الاكتشاف','secondary',closedArchived)}<p class="small">لا حذف للقيود أو صفحة الرابط السابق المصرح بها.</p></section>` : ''}${link('admin/proof','إعداد مسودة توثيق تنفيذ')}`;
    case 'admin/edit': return !can('campaign') ? blocked() : `${badge(draftSaved ? 'حفظت مسودة في التجربة' : 'مسودة خاصة')}<form id="draft-form">${field('campaignTitle','عنوان الحالة','text','','حالة تجريبية جديدة')}${textArea('campaignStory','وصف الاحتياج')}${field('campaignTarget','الهدف بالريال اليمني','text','','100000')}${field('startsAt','البداية الاختيارية','date')}${field('endsAt','النهاية الاختيارية','date')}${field('beneficiaryName','اسم المستفيد المصرح بعرضه','text','لا بيانات حقيقية في النموذج.')}${field('coverAlt','وصف صورة الغلاف','text','يظهر للقارئ الآلي عند توفر صورة مرخصة.')}<button class="primary" type="submit">حفظ مسودة في التجربة</button></form>${notice('النشر يتطلب مستفيداً وطريقة معتمدة ووسائط وتواريخ صحيحة. هذه المواد غير مكتملة في المسودة.','warn')}${action('publish-draft','نشر الحالة غير متاح قبل استكمال البيانات','secondary',true)}${isManager() ? `<section class="section"><h2>مراجعة تعديل بيانات تحصيل منشورة</h2><p>الحالة المغلقة بعد التصحيح: الهدف الحالي 100,000 والصافي 90,000 ر.ي. رفع الهدف لا يعيد فتحها.</p>${errorSummary()}<form id="financial-edit-form" novalidate>${field('newTarget','الهدف المقترح بالريال','text','','120000')}${field('newBeneficiary','اسم المستفيد المقترح','text','','مستفيد تجريبي')}${textArea('financialReason','سبب التغيير ومراجعة الفرق')}${check('financialReauth','محاكاة إعادة تحقق حديثة للمدير')}<button class="secondary" type="submit">معاينة أثر التعديل دون تطبيقه</button></form></section>` : notice('تعديل هدف/مستفيد حالة سبق نشرها للمدير بإجراء مدقق، ولا يفتح المغلق تلقائياً.')}`;
    case 'admin/payment': return !can('campaign') ? blocked() : `${badge(accountSuspended ? 'اعتماد الإصدار مسحوب في المثال' : accountApproved ? 'اعتماد تمثيلي للإصدار 2' : proposed ? 'الإصدار 2 بانتظار المدير' : 'إصدار مقترح غير نشط')}<dl class="key-value"><dt>نوع المالك</dt><dd>مستفيد</dd><dt>الاسم</dt><dd>مستفيد تجريبي</dd><dt>المعرف</dt><dd><bdi>DEMO-NOT-AN-ACCOUNT</bdi></dd><dt>الإصدار</dt><dd>2</dd></dl>${notice('لا حسابات حقيقية معتمدة في هذه التجربة. اعتماد إصدار جديد لا يبدل snapshots الطلبات القديمة.')}${action('propose-account','إرسال اقتراح الإصدار للمدير')}${isManager() ? `${errorSummary()}<form id="account-form" novalidate>${field('evidence','مرجع دليل الاعتماد الداخلي','text','مرجع مصطنع في هذا النموذج.','DEMO-EVIDENCE-02')}${textArea('accountReason','سبب اعتماد الإصدار')}${check('accountReauth','محاكاة إعادة تحقق حديثة للمدير')}<button class="primary" type="submit" ${accountApproved ? 'disabled' : ''}>اعتماد الإصدار في التجربة</button></form>${accountApproved ? `${textArea('suspendReason','سبب سحب اعتماد الإصدار')}${action('suspend-account','تأكيد سحب اعتماد الإصدار','danger',accountSuspended)}` : ''}` : blocked('يمكنك اقتراح الإصدار. اعتماده مسؤولية مدير المنصة وحده.')}`;
    case 'admin/proof': return !can('campaign') ? blocked() : `${badge(proofPublished ? 'تحديث منشور في المثال' : proofWithdrawn ? 'تحديث مسحوب مع حفظ تاريخه' : 'مسودة إثبات خاصة')}<form id="proof-form" novalidate>${errorSummary()}${textArea('proofText','وصف ما تم تنفيذه')}${field('proofDate','تاريخ التنفيذ','date','','2026-12-03')}${check('proofImage','إرفاق موضع صورة تجريبية مفحوصة')}${check('proofVideo','إرفاق موضع فيديو تجريبي مفحوص')}${check('proofRights','مراجعة مرجع الحقوق والخصوصية وطمس المعلومات الحساسة في المثال')}<p class="small">المربعات تحاكي توفر المواد للتصميم فقط؛ لا تمثل فحص ملفات أو حق نشر فعلي.</p>${isManager() ? `${check('proofReauth','محاكاة إعادة تحقق حديثة للمدير')}<button class="primary" type="submit" ${proofPublished ? 'disabled' : ''}>نشر إثبات التنفيذ في المثال</button>` : action('save-proof','حفظ مسودة الإثبات','primary')}</form>${isManager() && proofPublished ? `${textArea('withdrawReason','سبب سحب آخر إثبات')}${action('withdraw-proof','سحب الإثبات من العرض العام','danger')}` : ''}${!isManager() ? blocked('تجهيز المسودة متاح لك، والنشر والسحب لمدير المنصة.') : ''}${link('donor/updates','مراجعة العرض العام للحالة')}`;
    case 'admin/reverse': return !isManager() ? blocked() : `${notice('عكس كامل بقيد مرتبط بالأصل. لا يُحذف الاعتماد السابق ولا يعاد فتح الحالة.','warn')}${amount(r.amount)}<p>قيد الأصل <bdi>DEMO-LEDGER-01</bdi></p>${errorSummary()}<form id="reverse-form" novalidate>${textArea('reverseReason','سبب العكس وأدلة التصحيح')}${check('reverseReauth','محاكاة إعادة تحقق حديثة للمدير')}<button class="danger secondary" type="submit" ${reviewStatus !== 'approved' ? 'disabled' : ''}>تأكيد عكس كامل المبلغ</button></form>${reviewStatus !== 'approved' ? notice(reviewStatus === 'reversed' ? 'عُكس القيد مرة واحدة في المثال. لا عكس ثانٍ.' : 'يجب اعتماد المثال من شاشة المراجعة أولاً.') : ''}${link('admin/reports','مراجعة الصافي بعد القرار')}`;
    case 'admin/reopen': return !isManager() ? blocked() : closedArchived ? notice('الحالة مؤرشفة؛ لا يسمح بإعادتها للنشر في الإصدار الأول.') : `${notice('حالة مغلقة بعد تصحيح مالي: الصافي 90,000 والهدف 100,000 ر.ي، ولم يوثق تنفيذها. العكس السابق لم يفتحها تلقائياً.')}${errorSummary()}<form id="reopen-form" novalidate>${textArea('reopenReason','سبب إعادة الفتح')}${field('newEnd','تاريخ نهاية مستقبلي','date','يلزم موعد جديد إذا انتهى الموعد السابق.','2027-01-01')}${check('reopenReauth','محاكاة إعادة تحقق حديثة للمدير')}<button class="primary" type="submit" ${reopened ? 'disabled' : ''}>تأكيد إعادة الفتح في المثال</button></form>${reopened ? notice('فُتحت الحالة بفعل مستقل في المثال، ولم يتغير صافي المال.') : ''}`;
    case 'admin/users': return !isManager() ? blocked() : `<p>لا تُرسل دعوات فعلية من النموذج.</p><div class="row"><h2>مراجع تجريبي</h2>${badge(staffDisabled ? 'معطل في المثال' : 'نشط في المثال')}<p>مراجعة إيصالات وقراءة تقارير. لا عكس أو إعادة فتح أو اعتماد حساب أو نشر إثبات.</p>${action('disable-staff',staffDisabled ? 'الموظف معطل في المثال' : 'تعطيل الموظف في المثال','secondary',staffDisabled)}</div>${field('inviteEmail','بريد الموظف المدعو','email','لا تستخدم بريداً حقيقياً.')}${action('invite','معاينة دعوة تجريبية')}${notice('تعيين مدير منصة يتطلب مديراً وإعادة تحقق وتدقيقاً، ولا يستنتج من منح users.manage.')}`;
    case 'admin/reports': {
      if (!can('report')) return blocked('هذا الدور لا يملك قراءة التقارير.');
      const totals = currentTotals(fixtures.campaigns[1]);
      return `<p>استكمال علاج حالة في إب</p><p class="small">نطاق المثال: حتى 4 ديسمبر 2026 · توقيت عدن</p>${summary(totals)}<div class="rows"><div class="row"><strong>الصافي يضم الفائض والتحويل المتأخر المعتمد</strong><p>لا تدخل طلبات المراجعة أو الرفض في الإجمالي.</p></div>${reviewStatus === 'approved' ? `<div class="row">تأكيد <bdi>DEMO-LEDGER-01</bdi>: ${num(r.amount)} ر.ي</div>` : reviewStatus === 'reversed' ? `<div class="row">تأكيد الأصل: ${num(r.amount)} ر.ي<br>عكس مرتبط: <bdi>−${money(r.amount)}</bdi> ر.ي</div>` : ''}</div>${isManager() ? action('export-pdf','طلب تقرير PDF تجريبي') + action('export-xlsx','طلب تقرير Excel تجريبي') : notice('التصدير يحتاج إذناً مستقلاً؛ قراءة التقرير لا تمنحه افتراضياً.')}`;
    }
    case 'admin/audit': return !isManager() ? blocked() : `<p>أحداث مصطنعة للعرض فقط، بترتيب الأحدث. لا حقول تعديل أو حذف.</p><div class="rows"><div class="row"><h2>فتح شاشة المراجعة</h2><p>الدور: مراجع مالي · <bdi>DEMO-REQUEST-01</bdi></p><p class="small">4 ديسمبر 2026، 10:20 بتوقيت عدن</p></div>${reviewStatus !== 'under_review' ? `<div class="row"><h2>قرار مراجعة: ${escape(reviewStatus)}</h2><p>مرجع المورد <bdi>${r.reference}</bdi> · السبب محفوظ في بيانات التجربة الخاصة.</p></div>` : ''}</div>${notice('لا هواتف أو أسرار تتبع أو صور إيصال ضمن السجل.')}`;
    default: return notice('الشاشة غير متاحة.') + link('donor/home','العودة للحالات');
  }
}
const backRoutes = {'donor/detail':'donor/home','donor/donate':'donor/detail','donor/instructions':'donor/donate','donor/receipt':'donor/tracking','donor/late':'donor/detail','donor/updates':'donor/detail','admin/review':'admin/queue','admin/reverse':'admin/review','admin/reopen':'admin/campaigns'};
function render(focus = false) {
  route = screens.some(s => s.id === location.hash.slice(1)) ? location.hash.slice(1) : 'donor/home';
  app = route.split('/')[0];
  const meta = screens.find(s => s.id === route);
  $('#app-choice').value = app;
  $('#app-label').textContent = app === 'donor' ? 'المتبرع' : 'الإدارة';
  $('#brand-link').href = `#${app}/home`.replace('admin/home','admin/dashboard');
  $('#role-choice').disabled = app !== 'admin';
  $('#note-title').textContent = meta.title;
  $('#note-copy').textContent = meta.note;
  $('#note-id').textContent = meta.id;
  $('#note-ac').textContent = meta.ac.join('، ');
  $('#screen-links').innerHTML = screens.filter(s => s.id.startsWith(app)).map(s => `<a href="#${s.id}" ${s.id === route ? 'aria-current="page"' : ''}>${s.title}</a>`).join('');
  let body = content(route);
  if (mode === 'loading') body = `<div role="status">جارٍ تحميل البيانات، لم تُعتمد نتيجة بعد.</div><div class="skeleton" aria-hidden="true"></div>${action('retry','إنهاء محاكاة التحميل')}`;
  if (mode === 'empty') body = notice('لا توجد بيانات لعرضها في هذه الحالة التجريبية.') + action('retry','العودة إلى بيانات التجربة');
  if (mode === 'forbidden') body = blocked('سُحبت صلاحية الوصول. لا يمكن عرض تفاصيل المورد أو تكرار القرار بجلسة قديمة.') + action('retry','استعادة دور التجربة');
  if (mode === 'expired') body = notice(app === 'donor' ? 'انتهت صلاحية الوصول الخاص. لا يكفي المرجع أو الهاتف لاسترداده؛ استخدم مسار الدعم.' : 'انتهت صلاحية عرض الصورة أو الجلسة. يلزم فحص التفويض مجدداً قبل متابعة القرار.','warn') + action('retry','محاكاة تجديد التفويض') + link('donor/support','مساعدة التتبع');
  if (['offline','error','conflict'].includes(mode)) body = `<div class="notice warn" role="alert"><p>${mode === 'offline' ? 'أنت غير متصل. احتفظنا بمدخلاتك. لا تنفذ تحويلاً آخر عند تأخر النتيجة.' : mode === 'conflict' ? 'تغيرت حالة المورد أثناء العمل. راجع أحدث نتيجة قبل تكرار الإجراء؛ لن ينشأ طلب بديل تلقائياً.' : 'تعذر تأكيد نتيجة الطلب. احتفظنا بمرجعك ومدخلاتك. استعلم عن النتيجة قبل إعادة الإرسال.'}</p>${action('retry','استعادة الاتصال وتحديث النتيجة')}</div>${body}`;
  $('#screen').innerHTML = `${backRoutes[route] ? `<a class="back" href="#${backRoutes[route]}">العودة</a>` : ''}<h1 id="screen-title">${meta.title}</h1>${message ? `<div role="status">${notice(message)}</div>` : ''}${body}`;
  if (mode !== 'ready') $('#screen').querySelectorAll('form button[type=submit], [data-action]').forEach(el => {
    if (!['retry','share','copy-account','zoom-receipt'].includes(el.dataset.action)) el.disabled = true;
  });
  $('#donation-status').value = status;
  const tabs = app === 'donor' ? [['donor/home','الحالات'],['donor/tracking','متابعتي'],['donor/account','حسابي']] : [['admin/dashboard','الرئيسية'],['admin/queue','المراجعة'],['admin/campaigns','الحالات'],['admin/reports','التقارير']];
  $('#bottom-nav').innerHTML = tabs.map(([id,label]) => `<a href="#${id}" ${id === route ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  if (focus) $('#screen').focus({preventScroll:true});
}
function announce(text) { $('#announcement').textContent = text; }
function show(text) { message = text; render(); announce(text); }
function go(id) { if (location.hash === `#${id}`) render(true); else location.hash = id; }
function fail(next) {
  errors = next;
  render();
  $('#error-summary')?.focus();
}
function normalized(value) { return String(value ?? '').trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))); }
function validateAmount(value) { const n = normalized(value); return /^[0-9]+$/.test(n) && BigInt(n) >= 1n && BigInt(n) <= 1000000000000n; }
function requireReason(name, text) { return String(form[name] || '').trim().length >= 4 ? {} : {[name]:text}; }
async function copy(text, success) {
  try { await navigator.clipboard.writeText(text); show(success); }
  catch { show(`لم يسمح المتصفح بالنسخ. يمكنك تحديد هذه القيمة ونسخها: ${text}`); }
}
$('#screen').addEventListener('input', event => {
  const el = event.target;
  if (!el.name || el.type === 'file') return;
  if (el.type === 'password' || ['staffEmail','staffTotp'].includes(el.name)) return;
  form[el.name] = el.type === 'checkbox' ? el.checked : el.value;
});
$('#screen').addEventListener('change', event => {
  const file = event.target.files?.[0];
  if (event.target.id !== 'receipt-file') return;
  receiptValid = !!file && ['image/jpeg','image/png'].includes(file.type) && file.size > 0 && file.size <= 8*1024*1024;
  receiptName = file?.name || '';
  receiptError = receiptValid ? '' : 'اختر صورة JPEG أو PNG غير فارغة لا تتجاوز 8MiB. لم يُرسل ملف.';
  render();
  announce(receiptValid ? 'اختير الملف محلياً، ولم يُرفع لخدمة.' : receiptError);
});
$('#screen').addEventListener('submit', event => {
  event.preventDefault();
  if (mode !== 'ready') return;
  const next = {};
  switch (event.target.id) {
    case 'donation-form':
      if (!validateAmount(form.amount ?? '3000')) next.amount = 'أدخل مبلغاً صحيحاً بالريال ضمن الحدود.';
      if ((form.goodwill ?? true) === false && !String(form.donorName || '').trim()) next.donorName = 'أدخل الاسم الكامل أو اختر فاعل خير.';
      if (!String(form.phone ?? 'DEMO-PHONE').trim()) next.phone = 'رقم الهاتف مطلوب.';
      if (Object.keys(next).length) return fail(next);
      form.amount = normalized(form.amount ?? '3000'); created = true; late = false; status = 'awaiting_receipt'; receiptValid = false; receiptName = ''; receiptError = ''; errors = {}; message = ''; go('donor/instructions'); break;
    case 'late-form':
      if (!validateAmount(form.lateAmount ?? '15000')) next.lateAmount = 'أدخل مبلغ التحويل السابق الصحيح.';
      if (!(form.transferDate ?? '2026-12-03') || (form.transferDate ?? '2026-12-03') > '2026-12-04') next.transferDate = 'حدد تاريخ التحويل الواقع حتى تاريخ التجربة 4 ديسمبر 2026.';
      if (!String(form.recipient ?? 'مستفيد تجريبي').trim()) next.recipient = 'اكتب المستفيد كما يظهر في الإيصال.';
      if (!String(form.lateMethod ?? 'بنك تجريبي').trim()) next.lateMethod = 'اكتب طريقة التحويل المقروءة في الإيصال.';
      if (!String(form.latePhone ?? 'DEMO-PHONE').trim()) next.latePhone = 'رقم الهاتف مطلوب.';
      if (!form.lateConfirmed) next.lateConfirmed = 'أكد أن هذا إثبات تحويل وقع سابقاً.';
      if (Object.keys(next).length) return fail(next);
      late = true; created = true; status = 'awaiting_receipt'; reference = 'DEMO-L9P3'; receiptValid = false; receiptName = ''; receiptError = ''; form.amount = normalized(form.lateAmount ?? '15000'); errors = {}; message = ''; go('donor/receipt'); break;
    case 'review-form':
      if (!can('review') || reviewStatus !== 'under_review') return;
      for (const [key,text] of [['matchAmount','طابق المبلغ أولاً.'],['matchRecipient','طابق المستفيد والطريقة أولاً.'],['matchReadable','احسم وضوح الصورة وإشارات التكرار أولاً.']]) if (!form[key]) next[key] = text;
      Object.assign(next, requireReason('reviewReason','سجل سبب الاعتماد بعد المراجعة.'));
      if (Object.keys(next).length) return fail(next);
      reviewStatus = 'approved'; errors = {}; show('اعتماد تمثيلي مرة واحدة: أضيف كامل 30,000 ر.ي للحالة، وأصبح صافي المثال 150,000 وفائضه 50,000. لا معاملة مالية فعلية.'); break;
    case 'draft-form': draftSaved = true; show('حُفظت المسودة في ذاكرة التجربة دون نشر أو تغيير حسابات.'); break;
    case 'financial-edit-form':
      if (!isManager()) return;
      if (!validateAmount(form.newTarget ?? '120000')) next.newTarget = 'أدخل هدفاً صحيحاً موجباً ضمن الحدود.';
      if (!String(form.newBeneficiary ?? 'مستفيد تجريبي').trim()) next.newBeneficiary = 'اسم المستفيد المقترح مطلوب.';
      Object.assign(next, requireReason('financialReason','وضح سبب التغيير والفرق.'));
      if (!form.financialReauth) next.financialReauth = 'أكمل محاكاة إعادة التحقق.';
      if (Object.keys(next).length) return fail(next);
      errors = {}; show('معاينة: يظل صافي الحالة 90,000 ر.ي وتبقى مغلقة. يتطلب تغيير الحساب إصداراً معتمداً جديداً؛ snapshots السابقة محفوظة. لم يطبق تعديل مالي.'); break;
    case 'account-form':
      if (!isManager() || accountApproved) return;
      Object.assign(next, requireReason('accountReason','سجل سبب اعتماد الإصدار.'));
      if (!String(form.evidence ?? 'DEMO-EVIDENCE-02').trim()) next.evidence = 'مرجع دليل الاعتماد مطلوب.';
      if (!form.accountReauth) next.accountReauth = 'أكمل محاكاة إعادة التحقق.';
      if (Object.keys(next).length) return fail(next);
      accountApproved = true; errors = {}; show('اعتماد إصدار مصطنع في الواجهة فقط. لم يُفعّل حساب تحويل.'); break;
    case 'proof-form':
      if (!isManager() || proofPublished) return;
      Object.assign(next, requireReason('proofText','صف ما تم تنفيذه.'));
      if (!(form.proofDate ?? '2026-12-03') || (form.proofDate ?? '2026-12-03') > '2026-12-04') next.proofDate = 'حدد تاريخ تنفيذ وقع حتى تاريخ التجربة.';
      for (const [key,text] of [['proofImage','تحتاج صورة تنفيذ.'],['proofVideo','تحتاج فيديو تنفيذ.'],['proofRights','راجع الحقوق والخصوصية.'],['proofReauth','أكمل محاكاة إعادة تحقق المدير.']]) if (!form[key]) next[key] = text;
      if (Object.keys(next).length) return fail(next);
      proofPublished = true; proofWithdrawn = false; campaignId = 'care'; errors = {}; show('نُشر موضع إثبات اصطناعي في النموذج، دون رفع وسائط أو اعتماد حقوق فعلية.'); break;
    case 'reverse-form':
      if (!isManager() || reviewStatus !== 'approved') return;
      Object.assign(next, requireReason('reverseReason','سجل سبب العكس وأدلته.'));
      if (!form.reverseReauth) next.reverseReauth = 'أكمل محاكاة إعادة تحقق المدير.';
      if (Object.keys(next).length) return fail(next);
      reviewStatus = 'reversed'; errors = {}; show('عكس مصطنع كامل مرتبط بالأصل مرة واحدة. صافي المثال عاد إلى 120,000؛ لم تفتح الحالة.'); break;
    case 'reopen-form':
      if (!isManager() || reopened) return;
      Object.assign(next, requireReason('reopenReason','سجل سبب إعادة الفتح.'));
      if ((form.newEnd ?? '2027-01-01') <= '2026-12-04') next.newEnd = 'اختر نهاية بعد تاريخ التجربة 4 ديسمبر 2026.';
      if (!form.reopenReauth) next.reopenReauth = 'أكمل محاكاة إعادة تحقق المدير.';
      if (Object.keys(next).length) return fail(next);
      reopened = true; errors = {}; show('أعيد فتح الحالة المؤهلة في المثال بفعل مستقل، ولم يتغير المال.'); break;
  }
});
document.addEventListener('click', event => {
  const focus = event.target.closest('[data-focus]');
  if (focus) { event.preventDefault(); document.getElementById(focus.dataset.focus)?.focus(); return; }
  const selected = event.target.closest('[data-campaign]');
  if (selected) { campaignId = selected.dataset.campaign; created = false; message = ''; }
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  if (mode !== 'ready' && !['retry','share','copy-account','zoom-receipt'].includes(button.dataset.action)) return;
  switch (button.dataset.action) {
    case 'retry': mode = 'ready'; $('#state-choice').value = mode; show('حُدثت نتيجة التجربة مع بقاء المدخلات والمرجع.'); break;
    case 'sample-receipt': receiptValid = true; receiptName = 'إيصال تجريبي وصفي · لم يُقرأ أو يُرفع ملف'; receiptError = ''; render(); break;
    case 'send-receipt': if (!receiptValid || mode !== 'ready') return; status = 'under_review'; message = 'وصل الإيصال للمراجعة في المثال. لم يزد إجمالي الحالة.'; go('donor/tracking'); break;
    case 'cancel': if (status !== 'awaiting_receipt') return; status = 'cancelled'; message = ''; go('donor/tracking'); break;
    case 'refresh': show('الحالة قيد المراجعة في بيانات المثال. لم يرد قرار جديد.'); break;
    case 'copy-account': copy('DEMO-NOT-AN-ACCOUNT','نُسخ معرف التجربة غير القابل للتحويل.'); break;
    case 'share': copy(`https://ataa.invalid/campaigns/${campaignId}`,'نُسخ رابط عام تمثيلي بلا هاتف أو مرجع تبرع أو مفتاح متابعة. النطاق غير عامل.'); break;
    case 'zoom-receipt': reviewZoom = !reviewZoom; render(); break;
    case 'reject':
      if (!can('review') || reviewStatus !== 'under_review') return;
      if (String(form.reviewReason || '').trim().length < 4) return fail({reviewReason:'اكتب سبب الرفض الذي سيراه المالك.'});
      reviewStatus = 'rejected'; show('سُجل رفض تمثيلي بسبب واضح، دون إضافة مال.'); break;
    case 'escalate': show('أحيل الاشتباه للمدير في المثال. يبقى الطلب قيد المراجعة، بلا اعتماد مالي.'); break;
    case 'propose-account': proposed = true; show('أرسل الإصدار المقترح للمدير في المثال؛ لا تفعيل ضمني.'); break;
    case 'save-proof': show('حُفظت مسودة إثبات خاصة في التجربة دون نشرها للعامة.'); break;
    case 'withdraw-proof':
      if (!isManager() || !proofPublished) return;
      if (String(form.withdrawReason || '').trim().length < 4) return fail({withdrawReason:'اكتب سبب سحب آخر إثبات.'});
      proofPublished = false; proofWithdrawn = true; show('سُحب الإثبات في المثال وأزيل ادعاء التوثيق من العرض. بقي المال والتاريخ الداخلي.'); break;
    case 'disable-staff': staffDisabled = true; show('تعطيل تمثيلي فقط. رفض الجلسة التالية يحتاج تنفيذ الخادم في P4.'); break;
    case 'pause-water':
      if (!can('campaign') || waterPaused) return;
      if (String(form.pauseReason || '').trim().length < 4) return show('اكتب سبب الإيقاف قبل التأكيد. لم تتغير الحالة.');
      waterPaused = true; show('أوقفت الحالة المفتوحة في المثال، مع حفظ المال وطلبات الإثبات السابقة.'); break;
    case 'archive-closed':
      if (!isManager() || closedArchived || reopened) return show('لا تؤرشف حالة أعيد فتحها قبل إيقافها.');
      if (String(form.archiveReason || '').trim().length < 4 || !form.archiveReauth) return show('الأرشفة تحتاج سبباً ومحاكاة إعادة تحقق للمدير. لم تتغير الحالة.');
      closedArchived = true; show('أرشفت الحالة المغلقة في المثال وأخفيت من الاكتشاف، دون حذف تاريخ المال.'); break;
    case 'suspend-account':
      if (!isManager() || !accountApproved || accountSuspended) return;
      if (String(form.suspendReason || '').trim().length < 4 || !form.accountReauth) return show('سحب الاعتماد يحتاج سبباً وإعادة تحقق حديثة.');
      accountSuspended = true; show('سحب اعتماد تمثيلي للإصدار. في التطبيق يمنع طلبات جديدة عليه، ولا يبدل snapshots أو يسقط تحويلات قديمة.'); break;
    case 'invite': show('معاينة دعوة فقط. لم يُرسل بريد ولم يُنشأ حساب.'); break;
    case 'export-pdf': case 'export-xlsx': show('سُجل طلب تصدير تمثيلي دون توليد ملف. PDF العربي وExcel ومطابقة ledger تُنفذ وتختبر في P8.'); break;
  }
});
$('#app-choice').addEventListener('change', e => { message = ''; errors = {}; mode = 'ready'; $('#state-choice').value = mode; go(e.target.value === 'donor' ? 'donor/home' : 'admin/dashboard'); });
$('#role-choice').addEventListener('change', e => { role = e.target.value; message = ''; errors = {}; render(true); });
$('#state-choice').addEventListener('change', e => { mode = e.target.value; message = ''; render(true); });
$('#large-text').addEventListener('change', e => document.body.classList.toggle('large-text',e.target.checked));
$('#donation-status').addEventListener('change', e => {
  status = e.target.value; created = true; message = ''; receiptValid = false; receiptName = ''; render();
});
$('#reset').addEventListener('click', () => location.reload());
window.addEventListener('hashchange', () => { errors = {}; message = ''; render(true); });
render();
