import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Copy, Notice, Section } from '../ui';

export function CampaignUpdatesScreen() {
  const { campaign } = useDonationFlow();

  return campaign.fulfillment !== 'documented' ? (
    <Notice>
      لم ينشر توثيق التنفيذ بعد؛ اكتمال التمويل لا يثبت تسليم الحالة.
    </Notice>
  ) : (
    <>
      <Copy heading>{campaign.title}</Copy>
      <Notice>
        تحديث تنفيذ مصطنع منشور في المثال؛ لا يمثل مشروعاً حقيقياً.
      </Notice>
      <Copy>4 ديسمبر 2026 · موضع وصف ما تم تنفيذه وتاريخه.</Copy>
      <Section title="صور التنفيذ المنشورة">
        <Notice>
          موضع صور مرخصة مستقلة عن إيصالات المتبرعين. لا توجد مواد مستفيدين
          فعلية مرفقة.
        </Notice>
      </Section>
      <Section title="فيديو التنفيذ المنشور">
        <Copy>
          موضع فيديو بوصف وتفريغ نصي؛ لا مادة تنفيذ مرخصة مرفقة في هذه المعاينة.
        </Copy>
      </Section>
    </>
  );
}
