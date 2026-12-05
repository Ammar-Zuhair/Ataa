import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, Notice } from '../ui';

export function ReopenCampaignScreen() {
  const {
    manager,
    closedArchived,
    blocked,
    closedReopened,
    checks,
    values,
    setErrors,
    setClosedReopened,
    setMessage,
  } = useAdminPreview();
  const { deny, field, check, hasReason } = useAdminForm();

  function reopen() {
    if (blocked || !manager || closedReopened || closedArchived) return;
    const next: Record<string, string> = {};
    if (!hasReason('reopenReason'))
      next.reopenReason = 'سبب إعادة الفتح مطلوب.';
    if (!checks.reopenReauth)
      next.reopenReauth = 'أكمل محاكاة إعادة تحقق حديثة للمدير.';
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(values.newEnd || '') ||
      !Number.isFinite(Date.parse(values.newEnd || '')) ||
      (values.newEnd || '') <= '2026-12-04'
    )
      next.newEnd = 'حدد نهاية بعد تاريخ المثال 4 ديسمبر 2026.';
    setErrors(next);
    if (!Object.keys(next).length) {
      setClosedReopened(true);
      setMessage(
        'أعيد فتح الحالة المؤهلة بفعل مستقل في المثال؛ الصافي 90,000 والهدف 100,000، ولم يتغير المال.',
      );
    }
  }
  return !manager ? (
    deny
  ) : closedArchived ? (
    <Notice warning>الحالة مؤرشفة؛ لا تعاد للنشر في الإصدار الأول.</Notice>
  ) : (
    <>
      <Notice>
        مثال مؤهل منفصل: مغلقة، الصافي 90,000 والهدف 100,000 ر.ي، ولم يوثق
        تنفيذها. العكس السابق لم يفتحها تلقائياً.
      </Notice>
      {field('reopenReason', 'سبب إعادة الفتح', true)}
      {field('newEnd', 'نهاية مستقبلية YYYY-MM-DD')}
      {check('reopenReauth', 'محاكاة إعادة تحقق حديثة للمدير')}
      <Button
        title="تأكيد إعادة الفتح المستقلة في المثال"
        onPress={reopen}
        disabled={blocked || closedReopened}
      />
      {closedReopened && (
        <Notice>أعيد فتح الحالة بفعل مستقل دون تغيير المال.</Notice>
      )}
    </>
  );
}
