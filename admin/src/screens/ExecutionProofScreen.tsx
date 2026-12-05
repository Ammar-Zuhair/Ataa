import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, Copy, Notice, Section } from '../ui';

export function ExecutionProofScreen() {
  const {
    canCampaign,
    proof,
    manager,
    blocked,
    setErrors,
    setProof,
    setMessage,
    values,
    checks,
  } = useAdminPreview();
  const { deny, field, check, hasReason } = useAdminForm();

  function publishProof() {
    if (blocked || !manager || proof === 'published') return;
    const next: Record<string, string> = {};
    if (!hasReason('proofText')) next.proofText = 'صف ما تم تنفيذه.';
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(values.proofDate || '') ||
      (values.proofDate || '') > '2026-12-04'
    )
      next.proofDate = 'حدد تاريخ تنفيذ وقع حتى تاريخ المثال.';
    if (!checks.proofImage || !checks.proofVideo)
      next.proofMedia =
        'إعلان التنفيذ الموثق يحتاج صورة وفيديو منشورين على الأقل.';
    if (!checks.proofRights)
      next.proofRights = 'راجع مرجع الحقوق والخصوصية وطمس البيانات.';
    if (!checks.proofReauth)
      next.proofReauth = 'أكمل محاكاة إعادة تحقق المدير.';
    setErrors(next);
    if (!Object.keys(next).length) {
      setProof('published');
      setMessage(
        'نشر مواضع إثبات اصطناعية في بيانات هذه المعاينة فقط؛ لا ملفات أو حقوق فعلية جرى اعتمادها.',
      );
    }
  }
  return !canCampaign ? (
    deny
  ) : (
    <>
      <Notice>
        {proof === 'draft'
          ? 'مسودة إثبات خاصة'
          : proof === 'published'
            ? 'تحديث مصطنع منشور في المثال'
            : 'سحب آخر إثبات؛ لا يبقى ادعاء توثيق عام'}
      </Notice>
      {field('proofText', 'وصف ما تم تنفيذه', true)}
      {field('proofDate', 'تاريخ التنفيذ YYYY-MM-DD')}
      {check('proofImage', 'توفر موضع صورة تنفيذ تجريبية مفحوصة')}
      {check('proofVideo', 'توفر موضع فيديو تنفيذ تجريبي مفحوص')}
      {check(
        'proofRights',
        'مراجعة مرجع الحقوق والخصوصية وطمس المعلومات الحساسة',
      )}
      <Copy muted>
        المربعات تحاكي توفر المواد للتصميم؛ لا ترفع ملفات أو تعتمد حقوقاً فعلية.
      </Copy>
      {manager ? (
        <>
          {check('proofReauth', 'محاكاة إعادة تحقق حديثة للمدير')}
          <Button
            title="نشر إثبات التنفيذ في المثال"
            onPress={publishProof}
            disabled={blocked || proof === 'published'}
          />
          {proof === 'published' && (
            <>
              {field('withdrawReason', 'سبب سحب آخر إثبات', true)}
              <Button
                title="سحب الإثبات من العرض العام في المثال"
                onPress={() => {
                  if (blocked || !manager || proof !== 'published') return;
                  if (!hasReason('withdrawReason'))
                    return setErrors({
                      withdrawReason: 'سبب سحب آخر إثبات مطلوب.',
                    });
                  setErrors({});
                  setProof('withdrawn');
                  setMessage(
                    'سحب آخر إثبات وأزيل وصف التنفيذ الموثق؛ المال والتاريخ محفوظان في مثال الواجهة.',
                  );
                }}
                danger
              />
            </>
          )}
        </>
      ) : (
        <Button
          title="حفظ مسودة الإثبات دون نشر"
          onPress={() => {
            if (!blocked && canCampaign)
              setMessage('حفظت مسودة خاصة؛ نشر الإثبات وسحبه للمدير فقط.');
          }}
          disabled={blocked}
        />
      )}
      <Section title="معاينة العرض العام">
        <Copy>
          {proof === 'published'
            ? 'تنفيذ موثق في بيانات المثال بصورة وفيديو موصوفين. لا إيصالات متبرعين في هذا العرض.'
            : proof === 'withdrawn'
              ? 'توثيق التنفيذ غير متاح حالياً؛ لا ادعاء documented بلا إثبات ظاهر.'
              : 'لم ينشر توثيق التنفيذ بعد؛ اكتمال التمويل مستقل عنه.'}
        </Copy>
      </Section>
    </>
  );
}
