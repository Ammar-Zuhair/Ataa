import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Button, Copy, Notice } from '../ui';

export function TrackingSupportScreen() {
  const { go } = useDonationFlow();

  return (
    <>
      <Copy>
        المرجع أو الهاتف وحدهما لا يكفيان لاسترجاع سجل مساهمات. فقد سر متابعة
        الضيف يحتاج مسار دعم موثق يثبت ملكية الطلب.
      </Copy>
      <Notice>
        قناة الدعم الرسمية قيد الإعداد. لا رقم مختلق ولا بلاغ دعم مرسل من
        المعاينة.
      </Notice>
      <Button
        title="العودة إلى المتابعة"
        onPress={() => go('tracking')}
        secondary
      />
    </>
  );
}
