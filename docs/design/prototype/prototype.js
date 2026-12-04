'use strict';

const screen = document.querySelector('#screen');
const live = document.querySelector('#live');
const labState = document.querySelector('#scenario');
const intro = document.querySelector('#intro');
const fmt = new Intl.NumberFormat('ar-YE-u-nu-arab');
const roles = {
  reviewer: 'المراجع المالي', manager: 'مدير المنصة',
  campaigns: 'مدير الحملات', reports: 'قارئ التقارير'
};
const labels = {
  awaiting: 'بانتظار الإيصال', review: 'قيد المراجعة', approved: 'معتمد',
  rejected: 'مرفوض', reversed: 'معكوس'
};
const initial = () => ({
  mode: 'donor', page: 'home', role: 'reviewer', campaign: 'water', order: null,
  network: 'normal', back: [], alert: '', input: null, next: 2,
  campaigns: {
    water: {title:'مياه آمنة لأسر في منطقة ريفية', place:'تجربة دعم المياه', target: 100000, base: 90000, closed: false, layout:'water', draft:null, proof:null},
    school: {title:'حقائب مدرسية لبداية العام', place:'تجربة دعم التعليم', target: 100000, base: 120000, closed: true, layout:'school', draft:null, proof:null},
    health: {title:'مستلزمات لرعاية صحية أولية', place:'تجربة الدعم الصحي', target: 75000, base: 0, closed: false, upcoming:true, layout:'health', draft:null, proof:null}
  },
  orders: [
    {id:'DEMO-01', camp:'water', amount:15000, late:false, date:'', status:'review', own:false, sample:true, reason:'', name:'فاعل خير', held:false}
  ]
});
let state = initial();
const escape = (x) => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const amount = n => `<bdi class="measure">${fmt.format(n)}</bdi> ر.ي`;
const campaign = () => state.campaigns[state.campaign];
const current = () => state.orders.find(x=>x.id===state.order);
const orderLabel = o => o.reversal ? labels.reversed : labels[o.status];
const money = (key) => {
  const c = state.campaigns[key];
  const net = c.base + state.orders.filter(o=>o.camp===key && o.status==='approved').reduce((sum,o)=>sum+o.amount-(o.reversal?.amount??0),0);
  return {net, remaining:Math.max(c.target-net,0), surplus:Math.max(net-c.target,0)};
};
const funding = c => c.closed ? 'مغلقة' : c.upcoming ? 'تبدأ قريباً' : 'تستقبل التبرعات';
const art = (key, cls='art') => {
  const palettes = {
    water:['#eaf3e9','#a5cbb6','#2a785f','#c8e3db'],
    school:['#f3eddc','#dbbd79','#796247','#ddcc9e'],
    health:['#e7efeb','#afc9b8','#365d50','#c6dbcc']
  };
  const [bg,middle,ink,front] = palettes[key];
  const shape = key==='water'
    ? '<path d="M111 86C111 64 145 34 145 34s34 30 34 52a34 34 0 1 1-68 0Z"/><path d="M121 88c0 10 6 19 14 23" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
    : key==='school'
      ? '<path d="M94 60q26-13 50 5v52q-24-17-50-6Zm100 0q-26-13-50 5v52q24-17 50-6Z"/><path d="M144 65v52" fill="none" stroke="#fff" stroke-width="2"/>'
      : '<rect x="106" y="56" width="77" height="61" rx="15"/><path d="M144 69v34m-17-17h34" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
  return `<svg class="${cls}" viewBox="0 0 300 135" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="135" fill="${bg}"/><circle cx="244" cy="55" r="40" fill="${front}"/><path d="M0 100Q62 28 128 95T300 70V135H0Z" fill="${middle}"/><path d="M0 111Q80 66 157 118T300 89V135H0Z" fill="${front}"/><g fill="${ink}">${shape}</g></svg>`;
};
const btn = (label,action,opts={}) => `<button type="button" data-action="${action}"${opts.id?` data-id="${opts.id}"`:''} class="${opts.cls??''}"${opts.disabled?' disabled':''}>${label}</button>`;
const primary = (label,action,opts={}) => btn(label,action,{cls:'primary full',...opts});
const head = (title,desc='') => `<div class="stack tight lead"><h2>${title}</h2>${desc?`<p>${desc}</p>`:''}</div>`;
const msg = (str,kind='') => `<p class="message ${kind}">${str}</p>`;
const notice = () => '<p id="form-msg" class="message danger" role="alert" hidden></p>';
const field = (id,title,control,hint='') => `<div class="field"><label for="${id}">${title}</label>${control}${hint?`<small id="${id}-hint">${hint}</small>`:''}</div>`;
const submit = label => `<button type="submit" class="primary full">${label}</button>`;
const date = () => '2026-12-01';
const validDate = x => /^\d{4}-\d\d-\d\d$/.test(x) && x <= '2026-12-04';
const leadMoney = key => {
  const c=state.campaigns[key], {net,remaining,surplus}=money(key);
  return `<progress class="bar" aria-label="تقدّم التمويل المؤكد" value="${Math.min(net,c.target)}" max="${c.target}"></progress>
  <dl class="metrics"><div><dt>المؤكد</dt><dd>${amount(net)}</dd></div><div><dt>الهدف</dt><dd>${amount(c.target)}</dd></div><div><dt>المتبقي</dt><dd>${amount(remaining)}</dd></div><div><dt>الفائض</dt><dd>${amount(surplus)}</dd></div></dl>`;
};
function home(){
  const rows = Object.entries(state.campaigns).map(([key,c]) => `<button type="button" class="card" data-action="details" data-id="${key}">
    ${art(c.layout)}<span class="card-title"><strong>${c.title}</strong><span class="chip ${c.closed?'closed':''}">${funding(c)}</span></span>
    <span class="muted"><small>${amount(money(key).net)} مؤكدة من ${amount(c.target)}</small></span></button>`).join('');
  return `<div class="stack">${head('الحالات','اختر حالة، واطّلع على التمويل المؤكد وطريقة التبرع بدون حساب.')}${rows}<div class="actions rule">${btn('متابعة طلباتي','my')}${btn('حساب الهاتف','otp')}</div></div>`;
}
function detail(){
  const c=campaign(), key=state.campaign;
  const cta=c.closed ? primary('لدي تحويل سابق','late') : c.upcoming ? msg('بدء التحويل غير متاح قبل موعد فتح الحالة.') : primary('متابعة كضيف','start');
  const proof=c.proof ? `${msg('تم توثيق التنفيذ في هذا النموذج.')}${art(c.layout,'art proof-img')}<p>${escape(c.proof.description)}</p><p>تاريخ التنفيذ: <bdi>${escape(c.proof.date)}</bdi></p>${btn('معاينة عنصر الفيديو','proof-video')}` : '<p>لا يوجد توثيق تنفيذ منشور الآن.</p>';
  return `<div class="stack">${art(c.layout)}${head(c.title,c.place+' · حالة مصطنعة')}<div><span class="chip ${c.closed?'closed':''}">${funding(c)}</span></div>${leadMoney(key)}
    ${c.closed?msg('لا تبدأ تحويلاً جديداً. يمكنك إرفاق إيصال تحويل سبق أن أجريته.','warning'):''}${cta}
    <section class="stack rule" aria-label="توثيق التنفيذ"><h3>توثيق التنفيذ</h3>${proof}</section></div>`;
}
function requestPage(late){
  return `<form class="stack" data-form="request" novalidate>
    ${head(late?'الإبلاغ عن تحويل سابق':'بيانات التبرع',campaign().title)}
    ${late?msg('أبلغ عن تحويل سبق أن أجريته فقط. لا يعرض هذا المسار حساباً للتحويل ولا يفترض توفر بيانات تاريخية.','warning'):msg('التبرع في عطاء لا يتطلب فتح حساب. هذا نموذج فقط، ولا يُحوّل أموالاً.')}
    ${field('gift-amount','المبلغ بالريال اليمني','<input id="gift-amount" name="amount" inputmode="numeric" dir="ltr" aria-describedby="gift-amount-hint" value="15000">','ريالات صحيحة من ١ إلى ١٬٠٠٠٬٠٠٠٬٠٠٠٬٠٠٠.')}
    ${late?field('gift-date','تاريخ التحويل المبلغ عنه',`<input id="gift-date" name="date" type="date" dir="ltr" max="2026-12-04" value="${date()}">`):field('gift-method','طريقة التحويل','<select id="gift-method" name="method"><option>طريقة تحويل اصطناعية · الإصدار ١</option></select>')}
    ${field('identity','ظهور الاسم','<select id="identity" name="identity"><option value="anon">فاعل خير</option><option value="named">اسم تجريبي ظاهر</option></select>')}
    ${msg('هاتف المتبرع مطلوب في التطبيق الفعلي. هنا يُستخدم معرّف تجريبي دون إدخال رقم هاتف.')}
    ${notice()}${submit(late?'متابعة لإرفاق الإثبات':'متابعة إلى تعليمات التحويل')}
  </form>`;
}
function instructions(){
 const o=current();
 return `<div class="stack">${head('تعليمات التحويل',campaign().title)}${msg('هذه بيانات عرض فقط. لا يوجد حساب بنكي ولا يجوز التحويل.','warning')}
 <dl class="metrics"><div><dt>المبلغ</dt><dd>${amount(o.amount)}</dd></div><div><dt>المرجع</dt><dd><bdi>${o.id}</bdi></dd></div></dl>
 <div class="receipt"><h3>نسخة طريقة التحويل</h3><p>الإصدار ١ · المستفيد التجريبي</p><p>معرّف غير صالح للتحويل: <bdi>DEMO-ONLY</bdi></p></div>${primary('إرفاق إيصال تجريبي','receipt')}</div>`;
}
function sampleReceipt(o){
 return `<div class="receipt" aria-label="إيصال اصطناعي خاص"><h3>إيصال اصطناعي · عرض خاص</h3><svg class="sample-slip" viewBox="0 0 240 70" role="img" aria-label="صورة إيصال مصطنعة بلا بيانات تحويل"><rect width="240" height="70" rx="8" fill="#eaf2ed"/><path d="M20 17h74m-74 36h48m93 0h58" stroke="#6b8073" stroke-width="3" stroke-linecap="round"/><text x="120" y="42" fill="#132a20" font-size="14" text-anchor="middle" direction="ltr">SAMPLE · ${o.id}</text></svg><p>المبلغ المقروء: ${amount(o.amount)}</p><p>المستفيد: مثال غير حقيقي</p><p>المرجع: <bdi>${o.id}</bdi></p><p>${o.late?'تحويل سابق، بياناته من البلاغ':'طريقة اصطناعية، الإصدار ١'}</p></div>`;
}
function receipt(){
 const o=current();
 return `<form class="stack" data-form="receipt" novalidate>${head(o.status==='rejected'?'تصحيح الإيصال':'إثبات التحويل','لا يضاف المبلغ للإجمالي إلا بعد المراجعة والاعتماد.')}
 ${o.reason?msg(`سبب الرفض السابق: ${escape(o.reason)}`,'warning'):''}
 ${sampleReceipt(o)}<label class="check"><input name="sample" type="checkbox" checked> استخدام صورة الإيصال الاصطناعية</label>${msg('في التطبيق تُقبل صورة JPEG أو PNG حتى ٨ ميبيبايت. لا يُرفع أي ملف من هذه الصفحة.')}${notice()}${submit('إرسال للمراجعة التجريبية')}</form>`;
}
function my(){
 const rows=state.orders.filter(o=>o.own);
 return `<div class="stack">${head('متابعة طلباتي','هنا تظهر فقط الطلبات التي أنشأتها في هذه الجلسة. معرفة المرجع لا تتيح الوصول إلى طلب غيرك.')}
 ${rows.length?rows.map(o=>`<button type="button" class="card" data-action="track" data-id="${o.id}"><span><bdi>${o.id}</bdi> · ${orderLabel(o)}</span><small>${state.campaigns[o.camp].title}</small></button>`).join(''):msg('لم تنشئ طلباً تجريبياً بعد.')}${btn('عرض الحالات','donor')}</div>`;
}
function track(){
 const o=current();
 return `<div class="stack">${head('حالة طلبك',state.campaigns[o.camp].title)}<p class="chip"><bdi>${o.id}</bdi> · ${orderLabel(o)}</p><p>المبلغ: ${amount(o.amount)}</p>
 ${o.status==='rejected'?msg(`سبب الرفض: ${escape(o.reason)}`,'warning'):o.status==='review'?msg('استلمنا الإثبات التجريبي. لم يدخل المبلغ في المؤكد.'):o.reversal?msg('عُكس القيد بالكامل في المحاكاة؛ يبقى قرار الاعتماد الأصلي محفوظاً.'):o.status==='approved'?msg('دخل كامل المبلغ في إجمالي الحالة في المحاكاة.'):''}
 ${['awaiting','rejected'].includes(o.status)?primary(o.status==='rejected'?'إرفاق صورة مصححة':'إرفاق الإيصال','receipt'):''}${btn('كل طلباتي','my')}</div>`;
}
function admin(){
 const reviewer = ['reviewer','manager'].includes(state.role);
 const canDraft = ['campaigns','manager'].includes(state.role);
 const queue = state.orders.filter(o=>o.status==='review' && (!o.held || state.role==='manager'));
 const staffRows=Object.entries(state.campaigns).map(([key,c])=>btn(c.title,'admin-case',{id:key})).join('');
 return `<div class="stack">${head('مساحة الإدارة','يُحاكى هنا ما يراه كل دور. هذه ليست مصادقة أو صلاحيات خادم.')}
 ${field('role','الدور في النموذج',`<select id="role" class="role">${Object.entries(roles).map(([k,v])=>`<option value="${k}" ${state.role===k?'selected':''}>${v}</option>`).join('')}</select>`)}
 ${reviewer?`<section class="stack rule"><h3>الإيصالات بانتظار المراجعة</h3>${queue.length?queue.map(o=>`<button type="button" class="card" data-action="review-item" data-id="${o.id}"><span class="split"><bdi>${o.id}</bdi><strong>${amount(o.amount)}</strong></span><small>${state.campaigns[o.camp].title}${o.late?' · تحويل سابق':''}${o.held?' · محال للمدير':''}</small></button>`).join(''):msg('لا إيصالات بانتظار المراجعة.')}</section>`:''}
 ${canDraft?`<section class="stack rule"><h3>إدارة الحالات وإثبات التنفيذ</h3>${staffRows}</section>`:''}
 ${state.role==='reports'?msg('قارئ التقارير لا يرى إيصالات المتبرعين أو إجراءات اعتمادها. واجهة التقارير تُستكمل في دفعة تصميم لاحقة.'):''}</div>`;
}
function review(){
 const o=current();
 return `<form class="stack" data-form="review" novalidate>${head('مراجعة الإيصال',state.campaigns[o.camp].title)}
 ${o.late?msg('تحويل سابق. تُراجع بيانات البلاغ والإيصال دون افتراض نسخة تاريخية لوسيلة التحويل.','warning'):''}
 ${sampleReceipt(o)}<div class="item"><p>المبلغ المسجّل: ${amount(o.amount)}</p><p>${o.late?`تاريخ البلاغ: <bdi>${escape(o.date)}</bdi>`:'طريقة التحويل المسجلة: نسخة الطلب التجريبية الثابتة'}</p></div>
 ${msg('قارن المبلغ والمستفيد وطريقة التحويل. الصورة ليست تحققاً بنكياً.')}
 <label class="check"><input name="matched" type="checkbox"> راجعت بيانات الصورة وطابقتها مع الطلب</label>
 ${field('review-reason','سبب القرار','<textarea id="review-reason" name="reason" rows="2" maxlength="180"></textarea>')}
 ${notice()}<div class="actions"><button type="submit" name="decision" value="approve" class="primary">اعتماد تجريبي</button><button type="submit" name="decision" value="reject" class="danger-button">رفض</button>${state.role!=='manager'?'<button type="submit" name="decision" value="hold">إحالة للمدير</button>':''}</div></form>`;
}
function adminCase(){
 const c=campaign(), {remaining}=money(state.campaign);
 const active=state.orders.filter(o=>o.camp===state.campaign&&o.status==='approved'&&!o.reversal);
 return `<div class="stack">${head(c.title,funding(c))}${leadMoney(state.campaign)}<div class="rule stack"><h3>إثبات التنفيذ</h3><p>${c.proof?'تحديث منشور في النموذج.':c.draft?'مسودة خاصة بانتظار مراجعة المدير.':'لا توجد مسودة أو مادة منشورة.'}</p>
 ${primary(c.draft?'فتح مسودة الإثبات':'إعداد إثبات التنفيذ','proof')}
 ${state.role==='manager'&&c.draft?btn('مراجعة المسودة للنشر','publish'):''}</div>
 ${state.role==='manager'?`<section class="rule stack"><h3>إجراءات مدير المنصة</h3>
 ${active.map(o=>btn(`بدء عكس القيد <bdi>${o.id}</bdi>`,'reverse',{id:o.id,cls:'danger-button'})).join('')}
 ${c.closed&&remaining>0&&!c.proof?btn('إعادة فتح الحالة','reopen'):''}
 ${c.closed&&c.proof?msg('لا تُفتح حالة موثقة التنفيذ.'):''}
 <p>العكس لا يعيد فتح الحالة تلقائياً.</p></section>`:''}</div>`;
}
function proofPage(publish=false){
 const c=campaign(), d=c.draft;
 if(publish) return `<form class="stack" data-form="publish" novalidate>${head('مراجعة إثبات التنفيذ',c.title)}
 ${art(c.layout)}<p>${escape(d.description)}</p><p>التاريخ: <bdi>${escape(d.date)}</bdi></p>
 <p>الصورة: ${d.photo?'مرفقة (عينة)':'غير مرفقة'} · الفيديو: ${d.video?'مرفق (عينة)':'غير مرفق'}</p>
 <label class="check"><input name="rights" type="checkbox"> تحققت من الحقوق والخصوصية في المحاكاة</label>${notice()}${submit('نشر الإثبات التجريبي')}</form>`;
 return `<form class="stack" data-form="proof" novalidate>${head('مسودة إثبات التنفيذ','هذه المواد منفصلة عن إيصالات المتبرعين ولا تظهر للعامة قبل نشر المدير.')}
 ${field('proof-description','وصف ما تم',`<textarea id="proof-description" name="description" rows="3" maxlength="220">${escape(d?.description??'وصف اصطناعي: جرى تسليم مستلزمات الحالة في المثال التدريبي.')}</textarea>`)}
 ${field('proof-date','تاريخ التنفيذ',`<input id="proof-date" name="date" type="date" dir="ltr" max="2026-12-04" value="${d?.date??date()}">`)}
 <label class="check"><input name="photo" type="checkbox" ${(d?.photo??true)?'checked':''}> صورة اصطناعية</label><label class="check"><input name="video" type="checkbox" ${(d?.video??true)?'checked':''}> عينة عنصر فيديو</label>
 ${notice()}${submit('حفظ مسودة خاصة')}</form>`;
}
function sensitive(action){
 const reopening=action==='reopen';
 return `<form class="stack" data-form="${action}" novalidate>${head(reopening?'إعادة فتح الحالة':'عكس القيد بالكامل',campaign().title)}
 ${msg(reopening?'إجراء مستقل عن العكس. لا ينشئ أي قيد مالي.':'يحفظ القيد الأصلي، ويعرض قيداً عكسياً مرتبطاً به. لا يعيد فتح الحالة.','warning')}
 ${field('manager-reason','السبب','<textarea id="manager-reason" name="reason" rows="2" maxlength="180"></textarea>')}
 <label class="check"><input name="verify" type="checkbox"> محاكاة إعادة تحقق المدير، لا مصادقة حقيقية</label>${notice()}${submit(reopening?'تأكيد الفتح التجريبي':'تأكيد العكس التجريبي')}</form>`;
}
const views = {
  home,detail,request:()=>requestPage(false),late:()=>requestPage(true),instructions,receipt,my,track,
  otp:()=>`<div class="stack">${head('حساب الهاتف')}${msg('تسجيل الدخول برمز الهاتف غير متاح حالياً. يمكنك التبرع ومتابعة طلباتك كضيف.','warning')}${primary('العودة إلى الحالات','donor')}</div>`,
  admin,review,'admin-case':adminCase,proof:()=>proofPage(),publish:()=>proofPage(true),
  reverse:()=>sensitive('reverse'),reopen:()=>sensitive('reopen'),
  'proof-video':()=>`<div class="stack">${head('فيديو توضيحي اصطناعي','عينة حركة بلا صوت، لا تعرض أشخاصاً ولا تثبت واقعة حقيقية.')}<video controls playsinline preload="metadata" src="proof-sample.webm" aria-label="فيديو توضيحي اصطناعي بلا صوت"></video></div>`
};
function render(focus=true){
  document.querySelector('#appname').textContent = state.mode==='admin'?'عطاء · الإدارة':'عطاء';
  document.querySelector('[data-action="back"]').hidden = !state.back.length;
  for(const key of ['donor','admin']) document.querySelector(`.modes [data-action="${key}"]`).setAttribute('aria-pressed',String(state.mode===key));
  const special = {
    loading:['جارٍ التحميل','انتظر ظهور محتوى هذه الشاشة. هذه حالة عرض ثابتة.'],
    empty:['لا توجد نتائج','لا توجد عناصر لعرضها في هذه الحالة التجريبية.'],
    error:['تعذّر تحميل الشاشة','حاول مرة أخرى. لا حاجة لإعادة إدخال البيانات.']
  };
  const stateView=special[state.network];
  screen.innerHTML = stateView
    ? `<div class="stack">${head(...stateView)}${btn(state.network==='loading'?'إنهاء محاكاة التحميل':'إعادة المحاولة','retry')}</div>`
    : `${state.network==='offline'?msg('الاتصال ضعيف في المحاكاة. المدخلات تبقى كما هي، ولا تُرسل عملية جديدة.','warning'):''}
       ${state.alert?msg(escape(state.alert)):''}${views[state.page]()}`;
  if (focus) screen.focus({preventScroll:true});
}
function go(page, args={}){
  state.back.push({page:state.page,campaign:state.campaign,order:state.order});
  Object.assign(state,args,{page,alert:''}); render();
}
function replace(page,text=''){
  state.page=page; state.back=[]; state.alert=text; render();
}
function formError(form,message,name){
  const output=form.querySelector('#form-msg');
  output.textContent=message;output.hidden=false;
  const control=name&&form.elements.namedItem(name);
  if(control){control.setAttribute('aria-invalid','true');control.focus();}
}
function allowedReview(){return ['reviewer','manager'].includes(state.role);}
function allowedDraft(){return ['campaigns','manager'].includes(state.role);}
function resetView(mode){
  state.mode=mode; state.order=null; state.alert='';state.back=[];
  state.page=mode==='admin'?'admin':'home';render();
}
function persistInputs(){
  const form=screen.querySelector('form');
  if(!form)return;
  state.input={page:state.page,data:[...new FormData(form).entries()]};
}
function restoreInputs(){
  if(state.input?.page!==state.page)return;
  const form=screen.querySelector('form');
  if(!form)return;
  const saved=new Map(state.input.data);
  for(const control of form.elements){
    if(!control.name || control.type==='submit')continue;
    if(control.type==='checkbox')control.checked=saved.has(control.name);
    else if(saved.has(control.name))control.value=saved.get(control.name);
  }
  state.input=null;
}
function network(next){
  persistInputs();state.network=next;labState.value=next;render(false);restoreInputs();
  live.textContent=next==='normal'?'أعيد عرض الشاشة.':'تغيرت حالة العرض.';
}
document.addEventListener('change', e=>{
  if(e.target===labState)network(labState.value);
  if(e.target.id==='role'){
    state.role=e.target.value;render(false);document.querySelector('#role').focus();
  }
});
document.addEventListener('click', e=>{
  const control=e.target.closest('[data-action]');
  if(!control)return;
  const {action,id}=control.dataset;
  const actions={
    donor:()=>resetView('donor'),admin:()=>resetView('admin'),
    reset:()=>{state=initial();labState.value='normal';render();},
    retry:()=>{network('normal'); screen.focus();},
    intro:()=>intro.showModal(),
    'intro-close':()=>intro.close(),
    back:()=>{const to=state.back.pop();if(to){Object.assign(state,to,{alert:''});render();}},
    details:()=>go('detail',{campaign:id}),
    start:()=>{if(!campaign().closed&&!campaign().upcoming)go('request');},
    late:()=>{if(campaign().closed)go('late');},
    receipt:()=>{if(current()?.own&&['awaiting','rejected'].includes(current().status))go('receipt');},
    my:()=>go('my'),otp:()=>go('otp'),
    track:()=>{const o=state.orders.find(x=>x.id===id&&x.own);if(o)go('track',{order:id,campaign:o.camp});},
    'review-item':()=>{const o=state.orders.find(x=>x.id===id&&x.status==='review');if(allowedReview()&&o&&(!o.held||state.role==='manager'))go('review',{order:id,campaign:o.camp});},
    'admin-case':()=>{if(allowedDraft())go('admin-case',{campaign:id});},
    proof:()=>{if(allowedDraft())go('proof');},
    publish:()=>{if(state.role==='manager'&&campaign().draft)go('publish');},
    reverse:()=>{if(state.role==='manager')go('reverse',{order:id});},
    reopen:()=>{if(state.role==='manager')go('reopen');},
    'proof-video':()=>{if(campaign().proof)go('proof-video');}
  };
  actions[action]?.();
});
intro.addEventListener('close',()=>intro.querySelector('video').pause());
function normalizeDigits(s) {
  return s.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c<='٩'?0x660:0x6f0)));
}
document.addEventListener('submit', e=>{
  const form=e.target;
  if(!form.dataset.form)return;
  e.preventDefault();
  if(state.network!=='normal')return formError(form,'لم تُحفظ العملية. أعد الحالة إلى «عادية» ثم حاول مجدداً؛ مدخلاتك باقية.');
  const data=new FormData(form), job=form.dataset.form, c=campaign(), o=current();
  const get=(key)=>String(data.get(key)??'').trim();
  const error=(text,name)=>formError(form,text,name);
  const reason=get('reason');
  if(job==='request'){
    const late=state.page==='late', value=normalizeDigits(get('amount')), n=Number(value);
    if(late!==c.closed || c.upcoming)return error('مسار التبرع غير متاح لهذه الحالة.');
    if(!/^\d+$/.test(value)||n<1||n>1e12)return error('أدخل مبلغاً صحيحاً بالريال اليمني ضمن الحد الموضح.','amount');
    if(late&&!validDate(get('date')))return error('أدخل تاريخ تحويل سابق أو تاريخ اليوم التجريبي.','date');
    const id='DEMO-'+String(state.next++).padStart(2,'0');
    state.orders.push({id,camp:state.campaign,amount:n,late,date:get('date'),status:'awaiting',own:true,sample:false,reason:'',name:get('identity')==='named'?'اسم تجريبي':'فاعل خير',held:false});
    state.order=id;go(late?'receipt':'instructions');return;
  }
  if(job==='receipt'){
    if(!o?.own||!['awaiting','rejected'].includes(o.status))return error('لا يمكن إرسال إثبات لهذا الطلب.');
    if(!data.has('sample'))return error('اختر الإيصال الاصطناعي للمتابعة.','sample');
    o.sample=true;o.status='review';o.reason='';replace('track','أُرسل الإثبات التجريبي إلى قائمة المراجعة.');return;
  }
  if(job==='review'){
    if(!allowedReview()||o?.status!=='review'||(o.held&&state.role!=='manager'))return error('المراجعة غير متاحة لهذا الطلب.');
    const decision=e.submitter?.value;
    if(!reason)return error('اكتب سبب القرار لتوثيق المراجعة.','reason');
    if(decision==='approve'){
      if(!o.sample||!data.has('matched'))return error('أكّد مطابقة بيانات الصورة أولاً.','matched');
      o.status='approved';
      if(!c.closed&&money(o.camp).net>=c.target)c.closed=true;
      replace('admin','اعتمدت المحاكاة كامل المبلغ.');return;
    }
    if(decision==='reject'){o.status='rejected';o.held=false;o.reason=reason;replace('admin','رُفض الإيصال التجريبي مع حفظ السبب.');return;}
    if(decision==='hold'&&state.role==='reviewer'){o.held=true;o.reason=reason;replace('admin','أُحيل الإيصال للمدير دون احتساب.');return;}
  }
  if(job==='proof'){
    if(!allowedDraft())return error('إعداد المسودة ليس متاحاً لهذا الدور.');
    if(!get('description'))return error('اكتب وصفاً موجزاً للتنفيذ.','description');
    if(!validDate(get('date')))return error('أدخل تاريخاً صالحاً غير مستقبلي.','date');
    c.draft={description:get('description'),date:get('date'),photo:data.has('photo'),video:data.has('video')};
    go('admin-case',{alert:''});return;
  }
  if(job==='publish'){
    if(state.role!=='manager'||!c.draft)return error('نشر التوثيق لمدير المنصة فقط.');
    if(!c.draft.photo||!c.draft.video)return error('أضف صورة وفيديو إلى المسودة قبل نشرها.');
    if(!data.has('rights'))return error('أكّد مراجعة الحقوق والخصوصية في المحاكاة.','rights');
    c.proof={...c.draft};c.draft=null;replace('admin-case','ظهر الإثبات في صفحة الحالة العامة التجريبية.');return;
  }
  if(job==='reverse'||job==='reopen'){
    if(state.role!=='manager')return error('هذا الإجراء لمدير المنصة فقط.');
    if(!reason)return error('اكتب سبب الإجراء.','reason');
    if(!data.has('verify'))return error('أكّد محاكاة إعادة التحقق.','verify');
    if(job==='reverse'){
      if(o?.status!=='approved'||o.reversal||o.camp!==state.campaign)return error('لا يمكن عكس هذا القيد.');
      o.reversal={original:o.id,amount:o.amount,reason};
      replace('admin-case','عُكس القيد في العرض. لم تُفتح الحالة تلقائياً.');return;
    }
    if(!c.closed||c.proof||money(state.campaign).remaining<=0)return error('الحالة غير مؤهلة لإعادة الفتح.');
    c.closed=false;replace('admin-case','فُتحت الحالة في المحاكاة دون إنشاء قيد مالي.');
  }
});
render(false);
