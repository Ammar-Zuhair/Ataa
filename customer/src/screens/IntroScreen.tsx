import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Button, Copy, IntroVideo } from '../ui';

export function IntroScreen() {
  const { go } = useDonationFlow();

  return (
    <>
      <IntroVideo />
      <Button title="تخطي المقدمة وتصفح الحالات" onPress={() => go('home')} />
      <Copy muted>
        المقدمة اختيارية ولا تؤخر التبرع. الصوت صامت افتراضياً؛ الحقوق والمراجعة
        السمعية والاختبار على الجهاز ما زالت مفتوحة.
      </Copy>
    </>
  );
}
