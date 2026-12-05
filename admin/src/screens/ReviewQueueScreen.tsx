import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { reviewNames } from '../features/session/model';
import { Button, Copy, KeyValue, Money, Notice, Section } from '../ui';

export function ReviewQueueScreen() {
  const { canReview, receipt, baseCampaign, review, go } = useAdminPreview();
  const { deny } = useAdminForm();

  return !canReview ? (
    deny
  ) : (
    <>
      <Copy>الطلبات قيد المراجعة أو المرفوضة لا تدخل الإجمالي.</Copy>
      <Section title={receipt.reference}>
        <Money value={receipt.amount} />
        <Copy>{baseCampaign.title}</Copy>
        <Notice warning>تحويل سابق لحالة مغلقة · {reviewNames[review]}</Notice>
        <KeyValue label="المصدر" value={receipt.source} />
        <KeyValue label="التاريخ المبلغ عنه" value={receipt.reportedDate} ltr />
        <Button
          title="فتح الإيصال الخاص للمراجعة"
          onPress={() => go('review')}
        />
      </Section>
    </>
  );
}
