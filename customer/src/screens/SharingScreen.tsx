import { Share } from 'react-native';
import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { Button, Choice, Copy, Notice } from '../ui';

export function SharingScreen() {
  const { notifications, setNotifications, campaign, setMessage } =
    useDonationFlow();

  return (
    <>
      <Choice
        label="أرغب بإشعارات الحالات الجديدة"
        checked={notifications}
        onChange={setNotifications}
      />
      <Copy muted>
        تفضيل في الذاكرة فقط؛ لا يطلب إذن إشعارات نظام أو يوصل FCM.
      </Copy>
      <Button
        title="مشاركة رابط عام تمثيلي"
        onPress={() => {
          void Share.share({
            message: `عطاء — ${campaign.title}\nhttps://ataa.invalid/campaigns/${campaign.id}`,
          }).catch(() => setMessage('تعذر فتح نافذة المشاركة.'));
        }}
      />
      <Notice>
        الرابط العام التمثيلي بلا هاتف أو مرجع تبرع أو مفتاح متابعة؛ نطاقه غير
        عامل.
      </Notice>
    </>
  );
}
