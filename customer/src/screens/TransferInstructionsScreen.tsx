import * as Clipboard from 'expo-clipboard';
import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Button, Copy, JourneySteps, KeyValue, Money, Notice } from '../ui';

export function TransferInstructionsScreen() {
  const { request, go, blocked, setMessage } = useDonationFlow();

  async function copyAccount() {
    try {
      await Clipboard.setStringAsync('DEMO-NOT-AN-ACCOUNT');
      setMessage('نسخت قيمة تجريبية غير قابلة للتحويل.');
    } catch {
      setMessage('تعذر النسخ. القيمة التجريبية: DEMO-NOT-AN-ACCOUNT');
    }
  }
  return !request ? (
    <Notice>ابدأ باختيار مبلغ وطريقة لإنشاء طلب معاينة.</Notice>
  ) : request.status === 'cancelled' ? (
    <Notice warning>هذا الطلب ملغي؛ لا تستخدم تعليماته لبدء تحويل.</Notice>
  ) : request.late ? (
    <>
      <Notice>بلاغ تحويل سابق؛ لا تعرض هذه الرحلة تعليمات تحويل جديد.</Notice>
      <Button title="إرفاق إثبات التحويل" onPress={() => go('receipt')} />
    </>
  ) : (
    <>
      <JourneySteps current={2} />
      <Copy heading>خطوة أقرب إلى مساهمتك</Copy>
      <Money value={request.amount} />
      <KeyValue label="مرجع الطلب" value={request.reference} ltr />
      <KeyValue
        label="الطريقة"
        value={request.method === 'bank' ? 'بنك تجريبي' : 'محفظة تجريبية'}
      />
      <KeyValue label="صاحب الحساب" value="مستفيد تجريبي" />
      <KeyValue
        label="معرف التجربة غير القابل للتحويل"
        value="DEMO-NOT-AN-ACCOUNT"
        ltr
      />
      <Notice>
        هذه نسخة تعليمات مصطنعة؛ في التطبيق يحفظ الخادم snapshot ولا تغيرها
        تعديلات الطريقة اللاحقة. لا تحول إلى بيانات DEMO.
      </Notice>
      <Button
        title="نسخ معرف التجربة"
        onPress={() => void copyAccount()}
        secondary
      />
      <Button
        title="أرفق صورة الإيصال"
        onPress={() => go('receipt')}
        disabled={blocked}
      />
    </>
  );
}
