import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, Copy, KeyValue, Notice, Summary } from '../ui';

export function ReportsScreen() {
  const {
    canReports,
    baseCampaign,
    totals,
    review,
    manager,
    blocked,
    setMessage,
  } = useAdminPreview();
  const { deny } = useAdminForm();

  return !canReports ? (
    deny
  ) : (
    <>
      <Copy heading>{baseCampaign.title}</Copy>
      <Copy muted>بيانات مصطنعة حتى 4 ديسمبر 2026 · توقيت عدن</Copy>
      <Summary campaign={totals} />
      <Notice>
        الصافي يشمل الفائض والمتأخر المعتمد؛ الطلبات المعلقة والمرفوضة لا تدخل
        الإجمالي.
      </Notice>
      {review === 'approved' && (
        <KeyValue
          label="تأكيد مصطنع مرتبط"
          value="DEMO-LEDGER-01 · +30,000 ر.ي"
          ltr
        />
      )}
      {review === 'reversed' && (
        <>
          <KeyValue label="تأكيد الأصل" value="+30,000 ر.ي" ltr />
          <KeyValue label="عكس مرتبط" value="−30,000 ر.ي" ltr />
        </>
      )}
      {manager ? (
        <>
          <Button
            title="طلب تقرير PDF تجريبي"
            onPress={() => {
              if (!blocked && manager)
                setMessage(
                  'طلب تصدير تمثيلي؛ لم يولد ملف PDF. التصدير العربي واختبار مطابقته للدفتر في P8.',
                );
            }}
            secondary
            disabled={blocked}
          />
          <Button
            title="طلب تقرير Excel تجريبي"
            onPress={() => {
              if (!blocked && manager)
                setMessage(
                  'طلب تمثيلي دون ملف Excel أو بيانات حقيقية. الصلاحية والتنقيح ومنع الصيغ تختبر لاحقاً.',
                );
            }}
            secondary
            disabled={blocked}
          />
        </>
      ) : (
        <Notice>التصدير إذن مستقل لا تمنحه قراءة التقرير افتراضياً.</Notice>
      )}
    </>
  );
}
