import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { normalize } from '../features/session/model';
import { Button, Copy, Notice, Section } from '../ui';

export function CampaignEditorScreen() {
  const {
    canCampaign,
    blocked,
    setMessage,
    manager,
    values,
    checks,
    setErrors,
  } = useAdminPreview();
  const { deny, field, check, hasReason } = useAdminForm();

  function previewFinancialEdit() {
    if (blocked || !manager) return;
    const n = normalize(values.newTarget || '');
    const next: Record<string, string> = {};
    if (
      !/^[0-9]+$/.test(n) ||
      BigInt(n || '0') <= 0n ||
      BigInt(n || '0') > 1000000000000n
    )
      next.newTarget = 'أدخل هدفاً صحيحاً موجباً ضمن الحدود.';
    if (!(values.newBeneficiary || '').trim())
      next.newBeneficiary = 'اسم المستفيد المقترح مطلوب.';
    if (!hasReason('financialReason') || !checks.financialReauth)
      next.financialReason = 'سبب التغيير ومحاكاة إعادة التحقق مطلوبان.';
    setErrors(next);
    if (!Object.keys(next).length)
      setMessage(
        'معاينة فرق فقط: الهدف المقترح ' +
          n +
          ' ر.ي. يبقى الصافي 90,000 والحالة مغلقة. تغيير حساب المستفيد يحتاج إصداراً معتمداً جديداً؛ snapshots القديمة ثابتة.',
      );
  }
  return !canCampaign ? (
    deny
  ) : (
    <>
      <Notice>مسودة خاصة؛ الحفظ ليس نشراً أو اعتماد حساب.</Notice>
      {field('campaignTitle', 'عنوان الحالة')}
      {field('campaignStory', 'وصف الاحتياج', true)}
      {field('campaignTarget', 'الهدف بالريال اليمني')}
      {field('beneficiaryName', 'اسم المستفيد المصرح بعرضه')}
      {field('startsAt', 'البداية الاختيارية YYYY-MM-DD')}
      {field('endsAt', 'النهاية الاختيارية YYYY-MM-DD')}
      {field('coverAlt', 'وصف صورة غلاف مرخصة')}
      <Button
        title="حفظ مسودة في الذاكرة"
        onPress={() => {
          if (!blocked && canCampaign)
            setMessage('حفظت مسودة محلية دون نشر أو تغيير مالي.');
        }}
        disabled={blocked}
      />
      <Button
        title="النشر غير متاح قبل اكتمال الوسائط وطريقة معتمدة"
        onPress={() => {}}
        disabled
      />
      {manager && (
        <Section title="معاينة تعديل بيانات تحصيل منشورة">
          <Copy>
            الحالة مغلقة، هدفها 100,000 وصافيها 90,000 ر.ي. رفع الهدف لا يعيد
            فتحها.
          </Copy>
          {field('newTarget', 'الهدف المقترح')}
          {field('newBeneficiary', 'المستفيد المقترح')}
          {field('financialReason', 'سبب التغيير ومراجعة الفرق', true)}
          {check('financialReauth', 'محاكاة إعادة تحقق المدير')}
          <Button
            title="معاينة الأثر دون تطبيق تغيير مالي"
            onPress={previewFinancialEdit}
            secondary
            disabled={blocked}
          />
        </Section>
      )}
    </>
  );
}
