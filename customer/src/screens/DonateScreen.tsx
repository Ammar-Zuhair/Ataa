import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { useCreateRequest } from '../features/donations/useCreateRequest';
import {
  Button,
  Choice,
  Copy,
  Field,
  HumanNote,
  JourneySteps,
  Notice,
  Section,
} from '../ui';

export function DonateScreen() {
  const {
    campaign,
    amount,
    setAmount,
    errors,
    method,
    setMethod,
    goodwill,
    setGoodwill,
    name,
    setName,
    phone,
    setPhone,
    blocked,
  } = useDonationFlow();
  const createRequest = useCreateRequest();

  return campaign.funding !== 'published' ? (
    <Notice warning>
      الحالة مغلقة، ولا يبدأ تحويل جديد. استخدم مسار إثبات تحويل سابق إذا وقع
      بالفعل.
    </Notice>
  ) : (
    <>
      <Copy>{campaign.title}</Copy>
      <JourneySteps current={1} />
      <HumanNote>اختر ما يناسبك؛ للعطاء مساحةٌ في كل قلب.</HumanNote>
      <Field
        id="amount"
        label="المبلغ بالريال اليمني"
        value={amount}
        onChange={setAmount}
        keyboard="numeric"
        ltr
        error={errors.amount}
        hint="ريالات صحيحة؛ المبلغ لا يحتسب قبل اعتماد المراجع."
      />
      <Section title="طريقة التحويل الخاصة بالحالة">
        <Choice
          label="بنك تجريبي"
          checked={method === 'bank'}
          onChange={() => setMethod('bank')}
          radio
        />
        <Choice
          label="محفظة تجريبية"
          checked={method === 'wallet'}
          onChange={() => setMethod('wallet')}
          radio
        />
      </Section>
      <Choice
        label="أظهر مساهمتي باسم فاعل خير"
        checked={goodwill}
        onChange={setGoodwill}
      />
      <Field
        id="name"
        label="الاسم الكامل عند اختيار إظهاره"
        value={name}
        onChange={setName}
        error={errors.name}
        hint="لا ينشر الاسم عند اختيار فاعل خير."
      />
      <Field
        id="phone"
        label="رقم الهاتف"
        value={phone}
        onChange={setPhone}
        keyboard="phone-pad"
        ltr
        error={errors.phone}
        hint="استخدم بيانات مصطنعة فقط؛ لا ترسل هذه المعاينة رسائل."
      />
      <Button
        title="متابعة إلى تعليمات التحويل"
        onPress={() => createRequest(false)}
        disabled={blocked}
      />
    </>
  );
}
