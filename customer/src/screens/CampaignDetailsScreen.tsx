import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import {
  Button,
  CampaignArt,
  Copy,
  HumanNote,
  Notice,
  Section,
  Summary,
} from '../ui';

export function CampaignDetailsScreen() {
  const { campaign, setAmount, go, blocked } = useDonationFlow();

  return (
    <>
      <CampaignArt campaign={campaign} />
      <Copy heading style={{ marginTop: 18 }}>
        {campaign.title}
      </Copy>
      <Copy muted>{campaign.location}</Copy>
      <Summary campaign={campaign} />
      {campaign.funding === 'published' ? (
        <Button
          title="ساهم لهذه الحالة"
          onPress={() => {
            setAmount('3000');
            go('donate');
          }}
          disabled={blocked}
          gold
        />
      ) : (
        <Notice warning>
          استقبال تحويلات جديدة مغلق؛ يمكنك تقديم إثبات تحويل وقع سابقاً.
        </Notice>
      )}
      <Section title="قصة الحالة">
        <Copy>{campaign.story}</Copy>
      </Section>
      <HumanNote>
        خلف كل احتياج حكاية إنسان. بعطائك، تشارك في كتابة فصلٍ يحمل الأمل.
      </HumanNote>
      <Section title="تنفيذ الحالة">
        <Notice>
          {campaign.fulfillment === 'documented'
            ? 'توثيق منشور في بيانات المثال المصطنعة'
            : 'لم ينشر توثيق التنفيذ بعد؛ اكتمال التمويل لا يثبت التنفيذ.'}
        </Notice>
        <Button
          title="عرض تحديثات التنفيذ"
          onPress={() => go('updates')}
          secondary
        />
      </Section>
      <Button
        title="لدي تحويل سابق"
        onPress={() => {
          setAmount('15000');
          go('late');
        }}
        secondary
      />
      <Button
        title="المشاركة والإشعارات"
        onPress={() => go('notifications')}
        secondary
      />
    </>
  );
}
