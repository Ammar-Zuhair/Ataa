import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, KeyValue, Money, Notice } from '../ui';

export function ReversalScreen() {
  const {
    manager,
    receipt,
    blocked,
    review,
    go,
    checks,
    setErrors,
    setReview,
    setMessage,
  } = useAdminPreview();
  const { deny, field, check, hasReason } = useAdminForm();

  function reverse() {
    if (blocked || !manager || review !== 'approved') return;
    const next: Record<string, string> = {};
    if (!hasReason('reverseReason'))
      next.reverseReason = 'سجل سبب العكس وأدلة التصحيح.';
    if (!checks.reverseReauth)
      next.reverseReauth = 'أكمل محاكاة إعادة تحقق حديثة للمدير.';
    setErrors(next);
    if (!Object.keys(next).length) {
      setReview('reversed');
      setMessage(
        'عكس كامل مصطنع مرتبط بالأصل مرة واحدة. الصافي عاد إلى 120,000؛ تبقى الحالة مغلقة ولم يحذف التاريخ.',
      );
    }
  }
  return !manager ? (
    deny
  ) : (
    <>
      <Notice warning>
        عكس كامل مرتبط مرة واحدة، دون حذف أصل الاعتماد أو فتح الحالة تلقائياً.
      </Notice>
      <Money value={receipt.amount} />
      <KeyValue label="القيد الأصلي" value="DEMO-LEDGER-01" ltr />
      {field('reverseReason', 'سبب العكس وأدلة التصحيح', true)}
      {check('reverseReauth', 'محاكاة إعادة تحقق حديثة للمدير')}
      <Button
        title="تأكيد عكس كامل المبلغ في المثال"
        onPress={reverse}
        disabled={blocked || review !== 'approved'}
        danger
      />
      {review !== 'approved' && (
        <Notice>
          {review === 'reversed'
            ? 'عكس القيد مرة واحدة، ولا يسمح بعكس ثانٍ.'
            : 'اعتمد المثال من شاشة المراجعة أولاً لتجربة عكسه.'}
        </Notice>
      )}
      <Button
        title="مراجعة الصافي بعد القرار"
        onPress={() => go('reports')}
        secondary
      />
    </>
  );
}
