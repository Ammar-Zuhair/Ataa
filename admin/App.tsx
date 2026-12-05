import React, { useState } from 'react';
import { View } from 'react-native';
import fixtures from './src/fixtures.json';
import screenMetadata from './src/screens.json';
import { colors, ActionTile, AdminOverview, HumanNote, Button, Choice, Copy, Field, KeyValue, Money, Notice, PreviewRoot, Section, Shell, Summary, Tab, useNavigation, type Mode, type Campaign } from './src/ui';

type Role = 'platform_manager' | 'campaign_manager' | 'financial_reviewer' | 'report_reader';
type Review = 'under_review' | 'approved' | 'rejected' | 'reversed';
const roleNames: Record<Role,string> = { platform_manager: 'مدير المنصة', campaign_manager: 'مدير حملات', financial_reviewer: 'مراجع مالي', report_reader: 'قارئ تقارير' };
const reviewNames: Record<Review,string> = { under_review: 'قيد المراجعة', approved: 'معتمد في المثال', rejected: 'مرفوض في المثال', reversed: 'معكوس مع بقاء أصل الاعتماد' };
const normalize = (value: string) => value.trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

export default function App() { return <PreviewRoot><AdminApp /></PreviewRoot>; }

function AdminApp() {
  const nav = useNavigation('dashboard');
  const [mode, setMode] = useState<Mode>('ready');
  const [role, setRole] = useState<Role>('platform_manager');
  const [review, setReview] = useState<Review>('under_review');
  const [account, setAccount] = useState<'proposed'|'approved'|'suspended'>('proposed');
  const [proof, setProof] = useState<'draft'|'published'|'withdrawn'>('draft');
  const [waterPaused, setWaterPaused] = useState(false);
  const [closedReopened, setClosedReopened] = useState(false);
  const [closedArchived, setClosedArchived] = useState(false);
  const [staffDisabled, setStaffDisabled] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [values, setValues] = useState<Record<string,string>>({ evidence: 'DEMO-EVIDENCE-02', proofDate: '2026-12-03', newEnd: '2027-01-01', campaignTarget: '100000', newTarget: '120000', newBeneficiary: 'مستفيد تجريبي', campaignTitle: 'حالة تجريبية جديدة' });
  const [checks, setChecks] = useState<Record<string,boolean>>({});
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [message, setMessage] = useState('');
  const manager = role === 'platform_manager';
  const canReview = manager || role === 'financial_reviewer';
  const canCampaign = manager || role === 'campaign_manager';
  const canReports = manager || role === 'financial_reviewer' || role === 'report_reader';
  const blocked = mode !== 'ready';
  const receipt = fixtures.review;
  const baseCampaign = fixtures.campaigns.find(c => c.id === 'care')!;
  const totals: Campaign = { ...baseCampaign, ...(review === 'approved' ? fixtures.reviewResults.approved : review === 'reversed' ? fixtures.reviewResults.reversed : {}), count: review === 'approved' ? baseCampaign.count + 1 : baseCampaign.count };
  const go = (route: string) => { setErrors({}); setMessage(''); nav.go(route); };
  const put = (key: string, value: string) => setValues(current => ({ ...current, [key]: value }));
  const field = (id: string, label: string, multiline = false, hint?: string) => <Field id={id} label={label} value={values[id] || ''} onChange={value => put(id,value)} error={errors[id]} multiline={multiline} hint={hint} ltr={['evidence','newEnd','proofDate','campaignTarget','newTarget'].includes(id)} keyboard={['campaignTarget','newTarget'].includes(id) ? 'numeric' : 'default'} />;
  const check = (id: string, label: string) => <Choice label={label} checked={checks[id] || false} onChange={value => setChecks(current => ({ ...current, [id]: value }))} />;
  const hasReason = (id: string) => (values[id] || '').trim().length >= 4;
  const deny = <Notice warning>هذا الدور لا يملك هذا الإجراء أو قراءة المورد الخاص. تغيير الدور في هذه النسخة محاكاة للواجهة فقط؛ التفويض الفعلي في الخادم غير منفذ.</Notice>;

  function approve() {
    if (blocked || !canReview || review !== 'under_review') return;
    const next: Record<string,string> = {};
    if (!checks.matchAmount || !checks.matchRecipient || !checks.matchReadable) next.match = 'طابق المبلغ والمستفيد والطريقة ووضوح الصورة وإشارات التكرار قبل الاعتماد.';
    if (!hasReason('reviewReason')) next.reviewReason = 'سجل سبب الاعتماد بعد المراجعة.';
    setErrors(next);
    if (!Object.keys(next).length) { setReview('approved'); setMessage('قرار اصطناعي واحد: صافي المثال 150,000 وفائضه 50,000 ر.ي. لم تجر معاملة أو يتحقق استلام بنكي.'); }
  }
  function reject() {
    if (blocked || !canReview || review !== 'under_review') return;
    if (!hasReason('reviewReason')) return setErrors({ reviewReason: 'سبب الرفض مطلوب ليفهم المالك طريقة التصحيح.' });
    setErrors({}); setReview('rejected'); setMessage('رفض تمثيلي مسبب، دون إضافة مبلغ إلى الصافي.');
  }
  function reverse() {
    if (blocked || !manager || review !== 'approved') return;
    const next: Record<string,string> = {};
    if (!hasReason('reverseReason')) next.reverseReason = 'سجل سبب العكس وأدلة التصحيح.';
    if (!checks.reverseReauth) next.reverseReauth = 'أكمل محاكاة إعادة تحقق حديثة للمدير.';
    setErrors(next);
    if (!Object.keys(next).length) { setReview('reversed'); setMessage('عكس كامل مصطنع مرتبط بالأصل مرة واحدة. الصافي عاد إلى 120,000؛ تبقى الحالة مغلقة ولم يحذف التاريخ.'); }
  }
  function reopen() {
    if (blocked || !manager || closedReopened || closedArchived) return;
    const next: Record<string,string> = {};
    if (!hasReason('reopenReason')) next.reopenReason = 'سبب إعادة الفتح مطلوب.';
    if (!checks.reopenReauth) next.reopenReauth = 'أكمل محاكاة إعادة تحقق حديثة للمدير.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.newEnd || '') || !Number.isFinite(Date.parse(values.newEnd || '')) || (values.newEnd || '') <= '2026-12-04') next.newEnd = 'حدد نهاية بعد تاريخ المثال 4 ديسمبر 2026.';
    setErrors(next);
    if (!Object.keys(next).length) { setClosedReopened(true); setMessage('أعيد فتح الحالة المؤهلة بفعل مستقل في المثال؛ الصافي 90,000 والهدف 100,000، ولم يتغير المال.'); }
  }
  function publishProof() {
    if (blocked || !manager || proof === 'published') return;
    const next: Record<string,string> = {};
    if (!hasReason('proofText')) next.proofText = 'صف ما تم تنفيذه.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.proofDate || '') || (values.proofDate || '') > '2026-12-04') next.proofDate = 'حدد تاريخ تنفيذ وقع حتى تاريخ المثال.';
    if (!checks.proofImage || !checks.proofVideo) next.proofMedia = 'إعلان التنفيذ الموثق يحتاج صورة وفيديو منشورين على الأقل.';
    if (!checks.proofRights) next.proofRights = 'راجع مرجع الحقوق والخصوصية وطمس البيانات.';
    if (!checks.proofReauth) next.proofReauth = 'أكمل محاكاة إعادة تحقق المدير.';
    setErrors(next);
    if (!Object.keys(next).length) { setProof('published'); setMessage('نشر مواضع إثبات اصطناعية في بيانات هذه المعاينة فقط؛ لا ملفات أو حقوق فعلية جرى اعتمادها.'); }
  }
  function approveAccount() {
    if (blocked || !manager || account !== 'proposed') return;
    const next: Record<string,string> = {};
    if (!(values.evidence || '').trim()) next.evidence = 'مرجع دليل الاعتماد الداخلي مطلوب.';
    if (!hasReason('accountReason')) next.accountReason = 'سبب اعتماد الإصدار مطلوب.';
    if (!checks.accountReauth) next.accountReauth = 'أكمل محاكاة إعادة تحقق المدير.';
    setErrors(next);
    if (!Object.keys(next).length) { setAccount('approved'); setMessage('اعتماد إصدار مصطنع رقم 2؛ لم يفعل حساب أو يتغير snapshot طلب قديم.'); }
  }
  function previewFinancialEdit() {
    if (blocked || !manager) return;
    const n = normalize(values.newTarget || '');
    const next: Record<string,string> = {};
    if (!/^[0-9]+$/.test(n) || BigInt(n || '0') <= 0n || BigInt(n || '0') > 1000000000000n) next.newTarget = 'أدخل هدفاً صحيحاً موجباً ضمن الحدود.';
    if (!(values.newBeneficiary || '').trim()) next.newBeneficiary = 'اسم المستفيد المقترح مطلوب.';
    if (!hasReason('financialReason') || !checks.financialReauth) next.financialReason = 'سبب التغيير ومحاكاة إعادة التحقق مطلوبان.';
    setErrors(next);
    if (!Object.keys(next).length) setMessage('معاينة فرق فقط: الهدف المقترح '+n+' ر.ي. يبقى الصافي 90,000 والحالة مغلقة. تغيير حساب المستفيد يحتاج إصداراً معتمداً جديداً؛ snapshots القديمة ثابتة.');
  }

  let content: React.ReactNode;
  switch (nav.route) {
    case 'login': content = <><Notice>دخول الموظفين في الإنتاج بدعوة وبريد/كلمة مرور، وTOTP للمدير والمراجع. هذه الشاشة لا تتصل بمزود مصادقة؛ لا تدخل أسراراً فعلية.</Notice><Field id="staff-email" label="البريد الوظيفي" value={values.staffEmail || ''} onChange={value => put('staffEmail',value)} keyboard="email-address" ltr /><Field id="staff-password" label="كلمة المرور" value={values.staffPassword || ''} onChange={value => put('staffPassword',value)} secure /><Field id="staff-totp" label="رمز التحقق الإضافي عند طلبه" value={values.staffTotp || ''} onChange={value => put('staffTotp',value)} keyboard="numeric" ltr /><Button title="فتح مساحة التجربة دون تسجيل دخول فعلي" onPress={() => { setValues(current => ({ ...current, staffEmail: '', staffPassword: '', staffTotp: '' })); go('dashboard'); }} /></>; break;
    case 'dashboard': content = <><AdminOverview pending={canReview && review === 'under_review' ? 1 : 0} campaigns={fixtures.campaigns.length} canReview={canReview} onReview={() => go('queue')} /><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22 }}><Copy heading>مساحة العمل</Copy><Copy muted>{roleNames[role]}</Copy></View><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{canCampaign && <ActionTile title="إدارة الحالات وتوثيق التنفيذ" subtitle="الحكاية، التمويل، ثم أثر التنفيذ" icon="albums-outline" onPress={() => go('campaigns')} />}{manager && <><ActionTile title="اعتماد حساب تحويل" subtitle="راجع الإصدار قبل اعتماده" icon="wallet-outline" onPress={() => go('payment')} warm /><ActionTile title="الموظفون والصلاحيات" subtitle="أدوار واضحة لكل مسؤولية" icon="people-outline" onPress={() => go('users')} /><ActionTile title="قراءة سجل التدقيق" subtitle="مسار محفوظ لكل قرار" icon="shield-checkmark-outline" onPress={() => go('audit')} warm /></>}{canReports && <ActionTile title="عرض الملخص المالي" subtitle="الصافي والفائض في مكان واحد" icon="bar-chart-outline" onPress={() => go('reports')} />}</View><HumanNote>وراء كل إيصال ثقة. امنح المراجعة وقتها، واحفظ أمانة من أعطى.</HumanNote><Section title="دور المعاينة فقط">{(Object.keys(roleNames) as Role[]).map(value => <Choice key={value} label={roleNames[value]} checked={role === value} radio onChange={() => { setRole(value); setErrors({}); setMessage('تغير دور المعاينة فقط؛ ليست مصادقة أو RBAC حقيقياً.'); }} />)}</Section></>; break;
    case 'queue': content = !canReview ? deny : <><Copy>الطلبات قيد المراجعة أو المرفوضة لا تدخل الإجمالي.</Copy><Section title={receipt.reference}><Money value={receipt.amount} /><Copy>{baseCampaign.title}</Copy><Notice warning>تحويل سابق لحالة مغلقة · {reviewNames[review]}</Notice><KeyValue label="المصدر" value={receipt.source} /><KeyValue label="التاريخ المبلغ عنه" value={receipt.reportedDate} ltr /><Button title="فتح الإيصال الخاص للمراجعة" onPress={() => go('review')} /></Section></>; break;
    case 'review': content = !canReview ? deny : <><Copy ltr>{receipt.reference}</Copy><Notice>{reviewNames[review]}</Notice><Notice warning>مراجعة بشرية لصورة الإيصال؛ لا تحقق بنكي آلي. الإيصال هنا تمثيل نصي مصطنع.</Notice><Section title="إثبات تحويل تجريبي غير مصرفي"><View style={{ padding: 16, borderWidth: 1, borderColor: colors['border-control'] }}><Copy style={{ fontSize: zoomed ? 24 : 16, lineHeight: zoomed ? 40 : 28 }}>المبلغ: {receipt.amount} ر.ي{ '\n' }المستفيد: {receipt.beneficiary}{ '\n' }الطريقة: {receipt.method}{ '\n' }المعرف: DEMO-NOT-AN-ACCOUNT{ '\n' }التاريخ: {receipt.reportedDate}</Copy></View><Button title={zoomed ? 'الحجم العادي للإيصال' : 'تكبير الإيصال التمثيلي'} onPress={() => setZoomed(!zoomed)} secondary /></Section>{review === 'under_review' ? <Section title="مطابقة حقول الصورة">{check('matchAmount','المبلغ يطابق مبلغ الطلب')}{check('matchRecipient','المستفيد والطريقة يطابقان الطلب')}{check('matchReadable','الصورة واضحة وإشارات التكرار محسومة')}{field('reviewReason','سبب القرار أو ملاحظة المراجعة',true)}<Button title="تأكيد اعتماد المبلغ كاملاً في المثال" onPress={approve} disabled={blocked} /><Button title="رفض مع حفظ السبب" onPress={reject} disabled={blocked} danger /><Button title="إحالة الاشتباه إلى المدير دون اعتماد" onPress={() => { if (!blocked) setMessage('إحالة تمثيلية؛ يبقى الطلب قيد المراجعة دون تغيير المال.'); }} disabled={blocked} secondary /></Section> : <Notice>حفظ قرار المثال مرة واحدة؛ إعادة الطلب لا تضيف مبلغاً ثانياً في النموذج. الذرية وidempotency الحقيقيان لم ينفذا.</Notice>}{manager && review === 'approved' && <Button title="عكس القيد المعتمد" onPress={() => go('reverse')} secondary />}<Button title="مراجعة أثر القرار في الملخص" onPress={() => go('reports')} secondary /></>; break;
    case 'campaigns': content = !canCampaign ? deny : <><Button title="إعداد مسودة حالة" onPress={() => go('edit')} />{fixtures.campaigns.map(c => <Section title={c.title} key={c.id}><Summary campaign={c.id === 'water' && waterPaused ? { ...c, funding: 'paused' } : c.id === 'closed' && closedReopened ? { ...c, funding: 'published' } : c} />{c.id === 'closed' && closedArchived && <Notice>مؤرشفة، مخفية من الاكتشاف دون حذف السجل.</Notice>}</Section>)}<Section title="إيقاف الحالة المفتوحة">{field('pauseReason','سبب إيقاف استقبال مساهمات جديدة')}<Button title="تأكيد الإيقاف في المثال" onPress={() => { if (blocked || !canCampaign || waterPaused) return; if (!hasReason('pauseReason')) return setErrors({ pauseReason: 'سبب الإيقاف مطلوب.' }); setErrors({}); setWaterPaused(true); setMessage('أوقف الاستقبال في المثال دون مساس بالمال أو طلبات الإثبات السابقة.'); }} secondary disabled={blocked || waterPaused} /></Section>{manager && <Section title="الحالة المغلقة بعد التصحيح"><Button title="مراجعة إعادة الفتح المستقلة" onPress={() => go('reopen')} secondary />{field('archiveReason','سبب الأرشفة')}{check('archiveReauth','محاكاة إعادة تحقق المدير')}<Button title="تأكيد إخفاء المغلق من الاكتشاف" onPress={() => { if (blocked || !manager || closedArchived || closedReopened) return; if (!hasReason('archiveReason') || !checks.archiveReauth) return setErrors({ archiveReason: 'سبب الأرشفة وإعادة التحقق مطلوبان.' }); setErrors({}); setClosedArchived(true); setMessage('أرشفة مصطنعة دون حذف القيود أو سجل الحالة.'); }} secondary disabled={blocked || closedArchived || closedReopened} /></Section>}<Button title="إعداد مسودة إثبات تنفيذ" onPress={() => go('proof')} secondary /></>; break;
    case 'edit': content = !canCampaign ? deny : <><Notice>مسودة خاصة؛ الحفظ ليس نشراً أو اعتماد حساب.</Notice>{field('campaignTitle','عنوان الحالة')}{field('campaignStory','وصف الاحتياج',true)}{field('campaignTarget','الهدف بالريال اليمني')}{field('beneficiaryName','اسم المستفيد المصرح بعرضه')}{field('startsAt','البداية الاختيارية YYYY-MM-DD')}{field('endsAt','النهاية الاختيارية YYYY-MM-DD')}{field('coverAlt','وصف صورة غلاف مرخصة')}<Button title="حفظ مسودة في الذاكرة" onPress={() => { if (!blocked && canCampaign) setMessage('حفظت مسودة محلية دون نشر أو تغيير مالي.'); }} disabled={blocked} /><Button title="النشر غير متاح قبل اكتمال الوسائط وطريقة معتمدة" onPress={() => {}} disabled />{manager && <Section title="معاينة تعديل بيانات تحصيل منشورة"><Copy>الحالة مغلقة، هدفها 100,000 وصافيها 90,000 ر.ي. رفع الهدف لا يعيد فتحها.</Copy>{field('newTarget','الهدف المقترح')}{field('newBeneficiary','المستفيد المقترح')}{field('financialReason','سبب التغيير ومراجعة الفرق',true)}{check('financialReauth','محاكاة إعادة تحقق المدير')}<Button title="معاينة الأثر دون تطبيق تغيير مالي" onPress={previewFinancialEdit} secondary disabled={blocked} /></Section>}</>; break;
    case 'payment': content = !canCampaign ? deny : <><Notice>{account === 'proposed' ? 'الإصدار 2 مقترح وغير نشط' : account === 'approved' ? 'الإصدار 2 معتمد في المثال فقط' : 'سحب اعتماد الإصدار 2 في المثال'}</Notice><KeyValue label="نوع المالك" value="مستفيد" /><KeyValue label="اسم المالك" value="مستفيد تجريبي" /><KeyValue label="معرف غير صالح للتحويل" value="DEMO-NOT-AN-ACCOUNT" ltr /><Button title="إرسال اقتراح الإصدار للمدير في المثال" onPress={() => { if (!blocked && canCampaign) setMessage('اقتراح إصدار فقط؛ لا تفعيل ضمني أو إرسال فعلي.'); }} secondary disabled={blocked} />{manager ? <>{field('evidence','مرجع دليل الاعتماد الداخلي')}{field('accountReason','سبب اعتماد الإصدار',true)}{check('accountReauth','محاكاة إعادة تحقق حديثة للمدير')}<Button title="اعتماد الإصدار في المعاينة" onPress={approveAccount} disabled={blocked || account !== 'proposed'} />{account === 'approved' && <>{field('suspendReason','سبب سحب اعتماد الإصدار',true)}<Button title="تأكيد سحب اعتماد الإصدار" onPress={() => { if (blocked || !manager || account !== 'approved') return; if (!hasReason('suspendReason') || !checks.accountReauth) return setErrors({ suspendReason: 'سبب السحب وإعادة تحقق المدير مطلوبان.' }); setErrors({}); setAccount('suspended'); setMessage('سحب اعتماد مصطنع. لا تتغير snapshots القديمة، وفي النظام اللاحق تتوقف الطلبات الجديدة على الإصدار.'); }} danger /></>}</> : <Notice warning>يمكنك اقتراح الحساب؛ اعتماده رسمياً للمدير وحده.</Notice>}<Notice>لا حسابات حقيقية في هذه النسخة ولا أدلة جهة جرى التحقق منها.</Notice></>; break;
    case 'proof': content = !canCampaign ? deny : <><Notice>{proof === 'draft' ? 'مسودة إثبات خاصة' : proof === 'published' ? 'تحديث مصطنع منشور في المثال' : 'سحب آخر إثبات؛ لا يبقى ادعاء توثيق عام'}</Notice>{field('proofText','وصف ما تم تنفيذه',true)}{field('proofDate','تاريخ التنفيذ YYYY-MM-DD')}{check('proofImage','توفر موضع صورة تنفيذ تجريبية مفحوصة')}{check('proofVideo','توفر موضع فيديو تنفيذ تجريبي مفحوص')}{check('proofRights','مراجعة مرجع الحقوق والخصوصية وطمس المعلومات الحساسة')}<Copy muted>المربعات تحاكي توفر المواد للتصميم؛ لا ترفع ملفات أو تعتمد حقوقاً فعلية.</Copy>{manager ? <>{check('proofReauth','محاكاة إعادة تحقق حديثة للمدير')}<Button title="نشر إثبات التنفيذ في المثال" onPress={publishProof} disabled={blocked || proof === 'published'} />{proof === 'published' && <>{field('withdrawReason','سبب سحب آخر إثبات',true)}<Button title="سحب الإثبات من العرض العام في المثال" onPress={() => { if (blocked || !manager || proof !== 'published') return; if (!hasReason('withdrawReason')) return setErrors({ withdrawReason: 'سبب سحب آخر إثبات مطلوب.' }); setErrors({}); setProof('withdrawn'); setMessage('سحب آخر إثبات وأزيل وصف التنفيذ الموثق؛ المال والتاريخ محفوظان في مثال الواجهة.'); }} danger /></>}</> : <Button title="حفظ مسودة الإثبات دون نشر" onPress={() => { if (!blocked && canCampaign) setMessage('حفظت مسودة خاصة؛ نشر الإثبات وسحبه للمدير فقط.'); }} disabled={blocked} />}<Section title="معاينة العرض العام"><Copy>{proof === 'published' ? 'تنفيذ موثق في بيانات المثال بصورة وفيديو موصوفين. لا إيصالات متبرعين في هذا العرض.' : proof === 'withdrawn' ? 'توثيق التنفيذ غير متاح حالياً؛ لا ادعاء documented بلا إثبات ظاهر.' : 'لم ينشر توثيق التنفيذ بعد؛ اكتمال التمويل مستقل عنه.'}</Copy></Section></>; break;
    case 'reverse': content = !manager ? deny : <><Notice warning>عكس كامل مرتبط مرة واحدة، دون حذف أصل الاعتماد أو فتح الحالة تلقائياً.</Notice><Money value={receipt.amount} /><KeyValue label="القيد الأصلي" value="DEMO-LEDGER-01" ltr />{field('reverseReason','سبب العكس وأدلة التصحيح',true)}{check('reverseReauth','محاكاة إعادة تحقق حديثة للمدير')}<Button title="تأكيد عكس كامل المبلغ في المثال" onPress={reverse} disabled={blocked || review !== 'approved'} danger />{review !== 'approved' && <Notice>{review === 'reversed' ? 'عكس القيد مرة واحدة، ولا يسمح بعكس ثانٍ.' : 'اعتمد المثال من شاشة المراجعة أولاً لتجربة عكسه.'}</Notice>}<Button title="مراجعة الصافي بعد القرار" onPress={() => go('reports')} secondary /></>; break;
    case 'reopen': content = !manager ? deny : closedArchived ? <Notice warning>الحالة مؤرشفة؛ لا تعاد للنشر في الإصدار الأول.</Notice> : <><Notice>مثال مؤهل منفصل: مغلقة، الصافي 90,000 والهدف 100,000 ر.ي، ولم يوثق تنفيذها. العكس السابق لم يفتحها تلقائياً.</Notice>{field('reopenReason','سبب إعادة الفتح',true)}{field('newEnd','نهاية مستقبلية YYYY-MM-DD')}{check('reopenReauth','محاكاة إعادة تحقق حديثة للمدير')}<Button title="تأكيد إعادة الفتح المستقلة في المثال" onPress={reopen} disabled={blocked || closedReopened} />{closedReopened && <Notice>أعيد فتح الحالة بفعل مستقل دون تغيير المال.</Notice>}</>; break;
    case 'users': content = !manager ? deny : <><Notice>لا دعوات فعلية أو تغييرات صلاحيات خادم في هذه المعاينة.</Notice><Section title="مراجع تجريبي"><Copy>{staffDisabled ? 'معطل في المثال' : 'نشط في المثال'}</Copy><Copy>يراجع الإيصالات ويقرأ التقارير؛ لا عكس أو فتح أو اعتماد حساب أو نشر إثبات.</Copy>{field('disableReason','سبب تعطيل الموظف')}<Button title="تأكيد تعطيل الموظف في المثال" onPress={() => { if (blocked || !manager || staffDisabled) return; if (!hasReason('disableReason')) return setErrors({ disableReason: 'سبب التعطيل مطلوب.' }); setStaffDisabled(true); setErrors({}); setMessage('تعطيل واجهة تمثيلي فقط؛ رفض الجلسة التالية يحتاج تنفيذ الخادم.'); }} secondary disabled={blocked || staffDisabled} /></Section>{field('inviteEmail','بريد الموظف المدعو')}<Button title="معاينة دعوة دون إرسال بريد" onPress={() => { if (!blocked && manager) setMessage('لم يرسل بريد أو ينشأ حساب. منح دور المدير إجراء محجوز مع إعادة تحقق وتدقيق في النظام اللاحق.'); }} secondary disabled={blocked} /></>; break;
    case 'reports': content = !canReports ? deny : <><Copy heading>{baseCampaign.title}</Copy><Copy muted>بيانات مصطنعة حتى 4 ديسمبر 2026 · توقيت عدن</Copy><Summary campaign={totals} /><Notice>الصافي يشمل الفائض والمتأخر المعتمد؛ الطلبات المعلقة والمرفوضة لا تدخل الإجمالي.</Notice>{review === 'approved' && <KeyValue label="تأكيد مصطنع مرتبط" value="DEMO-LEDGER-01 · +30,000 ر.ي" ltr />}{review === 'reversed' && <><KeyValue label="تأكيد الأصل" value="+30,000 ر.ي" ltr /><KeyValue label="عكس مرتبط" value="−30,000 ر.ي" ltr /></>}{manager ? <><Button title="طلب تقرير PDF تجريبي" onPress={() => { if (!blocked && manager) setMessage('طلب تصدير تمثيلي؛ لم يولد ملف PDF. التصدير العربي واختبار مطابقته للدفتر في P8.'); }} secondary disabled={blocked} /><Button title="طلب تقرير Excel تجريبي" onPress={() => { if (!blocked && manager) setMessage('طلب تمثيلي دون ملف Excel أو بيانات حقيقية. الصلاحية والتنقيح ومنع الصيغ تختبر لاحقاً.'); }} secondary disabled={blocked} /></> : <Notice>التصدير إذن مستقل لا تمنحه قراءة التقرير افتراضياً.</Notice>}</>; break;
    case 'audit': content = !manager ? deny : <><Copy>سجل تمثيلي منقح للقراءة فقط؛ لا أزرار تعديل أو حذف.</Copy><KeyValue label="حدث في المثال" value="فتح شاشة المراجعة · DEMO-REQUEST-01" /><KeyValue label="الدور" value={roleNames[role]} /><KeyValue label="حالة المراجعة في المثال" value={reviewNames[review]} /><KeyValue label="إثبات التنفيذ" value={proof === 'published' ? 'منشور في المثال' : proof === 'withdrawn' ? 'مسحوب في المثال' : 'مسودة خاصة'} /><Notice>لا صور إيصالات أو هواتف أو أسرار تتبع ضمن السجل.</Notice></>; break;
    default: content = <View testID="screen-launcher"><Section title="شاشات تطبيق الإدارة">{screenMetadata.filter(s => s.id.startsWith('admin/')).map(s => <Button key={s.id} title={s.title} secondary onPress={() => go(s.id.split('/')[1]!)} />)}</Section></View>;
  }
  const metadata = screenMetadata.find(s => s.id === `admin/${nav.route}`);
  return <Shell route={nav.route} landing={nav.route === 'dashboard'} app="الإدارة" title={metadata?.title || 'شاشات المعاينة'} mode={mode} setMode={setMode}
    back={nav.canBack ? nav.back : undefined} message={message} onScreens={() => go('screens')}
    footer={<><Tab routes={['dashboard','users','audit','payment','login']} label="الرئيسية" onPress={() => go('dashboard')} /><Tab routes={['queue','review','reverse']} label="المراجعة" onPress={() => go('queue')} /><Tab routes={['campaigns','edit','proof','reopen']} label="الحالات" onPress={() => go('campaigns')} /><Tab routes={['reports']} label="التقارير" onPress={() => go('reports')} /></>}>
    {!!Object.keys(errors).length && <Notice error>{Object.values(errors).join(' ')}</Notice>}{content}
  </Shell>;
}
