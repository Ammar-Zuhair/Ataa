import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Button, Copy, Notice } from '../ui';

export function AccountScreen() {
  const { go } = useDonationFlow();

  return (
    <>
      <Notice>
        حساب الهاتف غير متاح حتى تهيئة مزود OTP واختباره. لا ترسل المعاينة رمزاً
        ولا تسجل دخولاً وهمياً.
      </Notice>
      <Button title="إرسال رمز التحقق غير متاح" onPress={() => {}} disabled />
      <Copy>
        المساهمة والتتبع كضيف متاحان. ربط الطلب بحساب لاحقاً يحتاج إثبات المورد
        والهاتف معاً.
      </Copy>
      <Button title="متابعة مساهمتي" onPress={() => go('tracking')} />
    </>
  );
}
