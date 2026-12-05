import React, { useState } from 'react';
import { Image, Share, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import fixtures from './src/fixtures.json';
import screenMetadata from './src/screens.json';
import { Button, Card, CampaignArt, CustomerWelcome, HumanNote, JourneySteps, Choice, Copy, Field, IntroVideo, KeyValue, Money, Notice, PreviewRoot, Section, Shell, Summary, Tab, useNavigation, type Mode, type Campaign } from './src/ui';

type RequestStatus = 'awaiting_receipt' | 'under_review' | 'approved' | 'rejected' | 'cancelled';
type Request = { reference: string; amount: string; campaignId: string; status: RequestStatus; late: boolean; method: string; recipient: string; };
const statusLabels: Record<RequestStatus, string> = { awaiting_receipt: 'بانتظار الإيصال', under_review: 'قيد المراجعة', approved: 'مقبول في بيانات التجربة', rejected: 'الصورة غير واضحة؛ تحتاج تصحيحاً', cancelled: 'ملغي قبل إرسال الإيصال' };
const normalize = (value: string) => value.trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
function validAmount(value: string) { const clean = normalize(value); return /^[0-9]+$/.test(clean) && BigInt(clean) > 0n && BigInt(clean) <= 1000000000000n; }

export default function App() { return <PreviewRoot><CustomerApp /></PreviewRoot>; }

function CustomerApp() {
  const nav = useNavigation('home');
  const [mode, setMode] = useState<Mode>('ready');
  const [selectedId, setSelectedId] = useState('water');
  const [request, setRequest] = useState<Request | null>(null);
  const [amount, setAmount] = useState('3000');
  const [method, setMethod] = useState('bank');
  const [goodwill, setGoodwill] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('DEMO-PHONE');
  const [recipient, setRecipient] = useState('مستفيد تجريبي');
  const [transferDate, setTransferDate] = useState('2026-12-03');
  const [lateConfirmed, setLateConfirmed] = useState(false);
  const [receipt, setReceipt] = useState<{ name: string; uri?: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [notifications, setNotifications] = useState(false);
  const [receiptBusy, setReceiptBusy] = useState(false);
  const campaign = fixtures.campaigns.find(c => c.id === selectedId) || fixtures.campaigns[0]!;
  const blocked = mode !== 'ready';
  const go = (route: string) => { setErrors({}); setMessage(''); nav.go(route); };
  const errorText = Object.values(errors).join(' ');
  const metadata = screenMetadata.find(s => s.id === `donor/${nav.route}`);

  function createRequest(late: boolean) {
    if (blocked || (!late && campaign.funding !== 'published')) return;
    const next: Record<string, string> = {};
    if (!validAmount(amount)) next.amount = 'أدخل ريالات صحيحة موجبة حتى 1,000,000,000,000.';
    if (!late && !goodwill && !name.trim()) next.name = 'أدخل الاسم الكامل أو اختر فاعل خير.';
    if (!phone.trim()) next.phone = 'رقم الهاتف مطلوب ولا ينشر للعامة.';
    if (late && (!/^\d{4}-\d{2}-\d{2}$/.test(transferDate) || !Number.isFinite(Date.parse(transferDate)) || transferDate > '2026-12-04')) next.transferDate = 'حدد تاريخ تحويل وقع حتى تاريخ بيانات التجربة 4 ديسمبر 2026.';
    if (late && !recipient.trim()) next.recipient = 'اكتب المستفيد المقروء في الإيصال.';
    if (late && !lateConfirmed) next.lateConfirmed = 'أكد أن هذا بلاغ تحويل وقع سابقاً.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setRequest({ reference: `DEMO-${late ? 'L' : 'G'}${Date.now().toString(36).slice(-5).toUpperCase()}`, amount: normalize(amount), campaignId: selectedId, status: 'awaiting_receipt', late, method, recipient });
    setReceipt(null); setMessage('أنشئ طلب تجريبي في الذاكرة؛ لم يُحتسب مبلغ أو يُرسل إلى خدمة.');
    nav.go(late ? 'receipt' : 'instructions');
  }

  async function pickReceipt() {
    if (blocked || receiptBusy) return;
    setReceiptBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, base64: false });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset || !asset.mimeType || !['image/jpeg', 'image/png'].includes(asset.mimeType) || !asset.fileSize || asset.fileSize > 8 * 1024 * 1024) {
        setReceipt(null); setErrors({ receipt: 'اختر JPEG أو PNG غير فارغة حتى 8MiB؛ تعذر تأكيد نوع أو حجم هذه الصورة محلياً.' }); return;
      }
      setReceipt({ name: asset.fileName || 'صورة إيصال محلية', uri: asset.uri }); setErrors({}); setMessage('الصورة على جهازك فقط. لم تُرفع أو تُنشر.');
    } catch { setErrors({ receipt: 'تعذر فتح منتقي الصور. يمكنك إعادة المحاولة أو استخدام المثال الوصفي.' }); }
    finally { setReceiptBusy(false); }
  }

  async function copyAccount() {
    try { await Clipboard.setStringAsync('DEMO-NOT-AN-ACCOUNT'); setMessage('نسخت قيمة تجريبية غير قابلة للتحويل.'); }
    catch { setMessage('تعذر النسخ. القيمة التجريبية: DEMO-NOT-AN-ACCOUNT'); }
  }
  function trackContent() {
    if (!request) return <><Notice>لا يوجد طلب محفوظ في ذاكرة هذه المعاينة. المرجع أو الهاتف وحدهما لا يكشفان مساهمة.</Notice><Button title="تصفح الحالات" onPress={() => go('home')} /><Button title="فقدت إمكانية التتبع" onPress={() => go('support')} secondary /></>;
    return <><Copy ltr>{request.reference}</Copy><Money value={request.amount} /><Notice>{statusLabels[request.status]}</Notice>
      <KeyValue label="الحالة" value={fixtures.campaigns.find(c => c.id === request.campaignId)?.title || ''} />
      {request.status === 'under_review' && <Notice>لم يحتسب المبلغ بعد. لا تحول مرة أخرى عند تأخر النتيجة.</Notice>}
      {['awaiting_receipt', 'rejected'].includes(request.status) && <Button title={request.status === 'rejected' ? 'إرفاق صورة مصححة بنفس المرجع' : 'إرفاق صورة الإيصال'} onPress={() => { setReceipt(null); go('receipt'); }} disabled={blocked} />}
      {request.status === 'rejected' && <Copy>السبب: الصورة غير واضحة. قرار الرفض السابق محفوظ في مسار المنتج، ولا يغيّر استبدال الصورة المبلغ أو الطريقة.</Copy>}
      {request.status === 'awaiting_receipt' && <Button title="إلغاء الطلب قبل إرسال الإيصال" onPress={() => { if (!blocked) setRequest({ ...request, status: 'cancelled' }); }} secondary disabled={blocked} />}
      <Section title="تجربة نتائج المتابعة"><Copy muted>الأزرار التالية خاصة بالمعاينة؛ لا تنفذ مراجعة مالية.</Copy>{(['under_review','rejected','approved'] as RequestStatus[]).map(status => <Button key={status} title={statusLabels[status]} onPress={() => { if (!blocked) setRequest({ ...request, status }); }} secondary disabled={blocked} />)}</Section>
      <Notice>في التطبيق يحفظ سر متابعة المورد بأمان. هذه النسخة لا تصدر سراً أو تثبت تفويضاً، وتُمسح حالتها بإعادة التحميل.</Notice><Button title="مساعدة في التتبع" onPress={() => go('support')} secondary /></>;
  }

  let content: React.ReactNode;
  switch (nav.route) {
    case 'home': content = <><CustomerWelcome /><View style={{ marginTop: 16 }}><Copy heading style={{ marginBottom: 0 }}>حكايات تنتظر عطاءك</Copy><Copy muted style={{ fontSize: 14 }}>اختر ما يلامس قلبك.</Copy></View>{fixtures.campaigns.map((c, index) => <React.Fragment key={c.id}><Card campaign={c} onPress={() => { setSelectedId(c.id); go('detail'); }} />{index === 0 && <HumanNote>حين نتقاسم الخير، تصبح المسافات أقصر… والأمل أقرب.</HumanNote>}</React.Fragment>)}<HumanNote>لست مضطرًا لأن تفعل كل شيء. مساهمةٌ تناسبك قد تكون بداية خير.</HumanNote></>; break;
    case 'detail': content = <><CampaignArt campaign={campaign} /><Copy heading style={{ marginTop: 18 }}>{campaign.title}</Copy><Copy muted>{campaign.location}</Copy><Summary campaign={campaign} />{campaign.funding === 'published' ? <Button title="ساهم لهذه الحالة" onPress={() => { setAmount('3000'); go('donate'); }} disabled={blocked} gold /> : <Notice warning>استقبال تحويلات جديدة مغلق؛ يمكنك تقديم إثبات تحويل وقع سابقاً.</Notice>}<Section title="قصة الحالة"><Copy>{campaign.story}</Copy></Section><HumanNote>خلف كل احتياج حكاية إنسان. بعطائك، تشارك في كتابة فصلٍ يحمل الأمل.</HumanNote><Section title="تنفيذ الحالة"><Notice>{campaign.fulfillment === 'documented' ? 'توثيق منشور في بيانات المثال المصطنعة' : 'لم ينشر توثيق التنفيذ بعد؛ اكتمال التمويل لا يثبت التنفيذ.'}</Notice><Button title="عرض تحديثات التنفيذ" onPress={() => go('updates')} secondary /></Section><Button title="لدي تحويل سابق" onPress={() => { setAmount('15000'); go('late'); }} secondary /><Button title="المشاركة والإشعارات" onPress={() => go('notifications')} secondary /></>; break;
    case 'donate': content = campaign.funding !== 'published' ? <Notice warning>الحالة مغلقة، ولا يبدأ تحويل جديد. استخدم مسار إثبات تحويل سابق إذا وقع بالفعل.</Notice> : <><Copy>{campaign.title}</Copy><JourneySteps current={1} /><HumanNote>اختر ما يناسبك؛ للعطاء مساحةٌ في كل قلب.</HumanNote><Field id="amount" label="المبلغ بالريال اليمني" value={amount} onChange={setAmount} keyboard="numeric" ltr error={errors.amount} hint="ريالات صحيحة؛ المبلغ لا يحتسب قبل اعتماد المراجع." /><Section title="طريقة التحويل الخاصة بالحالة"><Choice label="بنك تجريبي" checked={method === 'bank'} onChange={() => setMethod('bank')} radio /><Choice label="محفظة تجريبية" checked={method === 'wallet'} onChange={() => setMethod('wallet')} radio /></Section><Choice label="أظهر مساهمتي باسم فاعل خير" checked={goodwill} onChange={setGoodwill} /><Field id="name" label="الاسم الكامل عند اختيار إظهاره" value={name} onChange={setName} error={errors.name} hint="لا ينشر الاسم عند اختيار فاعل خير." /><Field id="phone" label="رقم الهاتف" value={phone} onChange={setPhone} keyboard="phone-pad" ltr error={errors.phone} hint="استخدم بيانات مصطنعة فقط؛ لا ترسل هذه المعاينة رسائل." /><Button title="متابعة إلى تعليمات التحويل" onPress={() => createRequest(false)} disabled={blocked} /></>; break;
    case 'instructions': content = !request ? <Notice>ابدأ باختيار مبلغ وطريقة لإنشاء طلب معاينة.</Notice> : request.status === 'cancelled' ? <Notice warning>هذا الطلب ملغي؛ لا تستخدم تعليماته لبدء تحويل.</Notice> : request.late ? <><Notice>بلاغ تحويل سابق؛ لا تعرض هذه الرحلة تعليمات تحويل جديد.</Notice><Button title="إرفاق إثبات التحويل" onPress={() => go('receipt')} /></> : <><JourneySteps current={2} /><Copy heading>خطوة أقرب إلى مساهمتك</Copy><Money value={request.amount} /><KeyValue label="مرجع الطلب" value={request.reference} ltr /><KeyValue label="الطريقة" value={request.method === 'bank' ? 'بنك تجريبي' : 'محفظة تجريبية'} /><KeyValue label="صاحب الحساب" value="مستفيد تجريبي" /><KeyValue label="معرف التجربة غير القابل للتحويل" value="DEMO-NOT-AN-ACCOUNT" ltr /><Notice>هذه نسخة تعليمات مصطنعة؛ في التطبيق يحفظ الخادم snapshot ولا تغيرها تعديلات الطريقة اللاحقة. لا تحول إلى بيانات DEMO.</Notice><Button title="نسخ معرف التجربة" onPress={() => void copyAccount()} secondary /><Button title="أرفق صورة الإيصال" onPress={() => go('receipt')} disabled={blocked} /></>; break;
    case 'receipt': content = !request ? <Notice>أنشئ طلب معاينة أو بلاغ تحويل سابق أولاً.</Notice> : ['under_review','approved','cancelled'].includes(request.status) ? <><Notice>لا يقبل هذا الطلب إرسال صورة جديدة في حالته الحالية.</Notice><Button title="متابعة الطلب" onPress={() => go('tracking')} /></> : <><JourneySteps current={3} /><Copy heading>أرفق الإيصال… وتابع خطوتك</Copy><Copy ltr>{request.reference}</Copy>{request.status === 'rejected' && <Notice warning>أرسل صورة أوضح؛ المرجع والمبلغ والطريقة لا تتغير وقرار الصورة السابقة لا يمحى.</Notice>}<Notice>JPEG أو PNG حتى 8MiB. الإيصال خاص ولا يظهر في توثيق تنفيذ الحالة. فحص المحتوى والأمان على الخادم غير منفذ في المعاينة.</Notice><Button title={receiptBusy ? 'فتح منتقي الصور…' : 'اختيار صورة من الجهاز'} onPress={() => void pickReceipt()} secondary disabled={blocked || receiptBusy} /><Button title="استخدام إيصال مصطنع وصفي دون صورة" onPress={() => { setReceipt({ name: 'إيصال تجريبي وصفي؛ ليس مستنداً بنكياً' }); setErrors({}); }} secondary disabled={blocked} />{receipt && <Section title="المرفق المختار"><Copy>{receipt.name}</Copy>{receipt.uri && <Image source={{ uri: receipt.uri }} accessibilityLabel="صورة الإيصال المختارة محلياً، غير منشورة" resizeMode="contain" style={{ width: '100%', height: 260 }} />}</Section>}<Button title={request.status === 'rejected' ? 'إرسال الصورة المصححة للمراجعة في المثال' : 'إرسال الإيصال للمراجعة في المثال'} onPress={() => { if (receipt && !blocked) { setRequest({ ...request, status: 'under_review' }); setMessage('انتقل الطلب التجريبي للمراجعة. لم يرفع ملف أو يحتسب مبلغ.'); nav.go('tracking'); } }} disabled={blocked || !receipt} /></>; break;
    case 'tracking': content = trackContent(); break;
    case 'late': content = <><Copy>{campaign.title}</Copy><Notice warning>هذا المسار لإثبات تحويل وقع سابقاً؛ لا تبدأ تحويلاً جديداً إلى حالة مغلقة. لا نعرض حساباً أو نخترع snapshot تاريخياً.</Notice><Field id="late-amount" label="مبلغ التحويل السابق بالريال" value={amount} onChange={setAmount} keyboard="numeric" ltr error={errors.amount} /><Field id="transfer-date" label="تاريخ التحويل المبلغ عنه" value={transferDate} onChange={setTransferDate} ltr hint="YYYY-MM-DD · بيانات التجربة حتى 4 ديسمبر 2026" error={errors.transferDate} /><Field id="recipient" label="المستفيد كما يظهر في الإيصال" value={recipient} onChange={setRecipient} error={errors.recipient} /><Field id="late-phone" label="رقم الهاتف" value={phone} onChange={setPhone} keyboard="phone-pad" ltr error={errors.phone} /><Choice label="أؤكد أنني أبلغ عن تحويل وقع سابقاً" checked={lateConfirmed} onChange={setLateConfirmed} /><Button title="متابعة إلى إرفاق الإثبات" onPress={() => createRequest(true)} disabled={blocked} /></>; break;
    case 'updates': content = campaign.fulfillment !== 'documented' ? <Notice>لم ينشر توثيق التنفيذ بعد؛ اكتمال التمويل لا يثبت تسليم الحالة.</Notice> : <><Copy heading>{campaign.title}</Copy><Notice>تحديث تنفيذ مصطنع منشور في المثال؛ لا يمثل مشروعاً حقيقياً.</Notice><Copy>4 ديسمبر 2026 · موضع وصف ما تم تنفيذه وتاريخه.</Copy><Section title="صور التنفيذ المنشورة"><Notice>موضع صور مرخصة مستقلة عن إيصالات المتبرعين. لا توجد مواد مستفيدين فعلية مرفقة.</Notice></Section><Section title="فيديو التنفيذ المنشور"><Copy>موضع فيديو بوصف وتفريغ نصي؛ لا مادة تنفيذ مرخصة مرفقة في هذه المعاينة.</Copy></Section></>; break;
    case 'account': content = <><Notice>حساب الهاتف غير متاح حتى تهيئة مزود OTP واختباره. لا ترسل المعاينة رمزاً ولا تسجل دخولاً وهمياً.</Notice><Button title="إرسال رمز التحقق غير متاح" onPress={() => {}} disabled /><Copy>المساهمة والتتبع كضيف متاحان. ربط الطلب بحساب لاحقاً يحتاج إثبات المورد والهاتف معاً.</Copy><Button title="متابعة مساهمتي" onPress={() => go('tracking')} /></>; break;
    case 'support': content = <><Copy>المرجع أو الهاتف وحدهما لا يكفيان لاسترجاع سجل مساهمات. فقد سر متابعة الضيف يحتاج مسار دعم موثق يثبت ملكية الطلب.</Copy><Notice>قناة الدعم الرسمية قيد الإعداد. لا رقم مختلق ولا بلاغ دعم مرسل من المعاينة.</Notice><Button title="العودة إلى المتابعة" onPress={() => go('tracking')} secondary /></>; break;
    case 'notifications': content = <><Choice label="أرغب بإشعارات الحالات الجديدة" checked={notifications} onChange={setNotifications} /><Copy muted>تفضيل في الذاكرة فقط؛ لا يطلب إذن إشعارات نظام أو يوصل FCM.</Copy><Button title="مشاركة رابط عام تمثيلي" onPress={() => { void Share.share({ message: `عطاء — ${campaign.title}\nhttps://ataa.invalid/campaigns/${campaign.id}` }).catch(() => setMessage('تعذر فتح نافذة المشاركة.')); }} /><Notice>الرابط العام التمثيلي بلا هاتف أو مرجع تبرع أو مفتاح متابعة؛ نطاقه غير عامل.</Notice></>; break;
    case 'intro': content = <><IntroVideo /><Button title="تخطي المقدمة وتصفح الحالات" onPress={() => go('home')} /><Copy muted>المقدمة اختيارية ولا تؤخر التبرع. الصوت صامت افتراضياً؛ الحقوق والمراجعة السمعية والاختبار على الجهاز ما زالت مفتوحة.</Copy></>; break;
    default: content = <View testID="screen-launcher"><Section title="شاشات تطبيق العميل">{screenMetadata.filter(s => s.id.startsWith('donor/')).map(s => <Button key={s.id} title={s.title} secondary onPress={() => go(s.id.split('/')[1]!)} />)}</Section></View>;
  }
  return <Shell route={nav.route} landing={nav.route === 'home'} app="العميل" title={metadata?.title || 'شاشات المعاينة'} mode={mode} setMode={setMode}
    message={message} back={nav.canBack ? nav.back : undefined} onScreens={() => go('screens')}
    footer={<><Tab routes={['home','detail','donate','instructions','receipt','late','updates','intro','notifications']} label="الحالات" onPress={() => go('home')} /><Tab routes={['tracking','support']} label="متابعتي" onPress={() => go('tracking')} /><Tab routes={['account']} label="حسابي" onPress={() => go('account')} /></>}>
    {!!errorText && <Notice error>{errorText}</Notice>}{content}
  </Shell>;
}
