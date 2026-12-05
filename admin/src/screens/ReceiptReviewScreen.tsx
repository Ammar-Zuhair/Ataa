import { useState } from 'react';
import { View } from 'react-native';
import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { reviewNames } from '../features/session/model';
import { Button, colors, Copy, Notice, Section } from '../ui';

export function ReceiptReviewScreen() {
  const {
    canReview,
    receipt,
    review,
    blocked,
    setMessage,
    manager,
    go,
    checks,
    setErrors,
    setReview,
  } = useAdminPreview();
  const { deny, check, field, hasReason } = useAdminForm();
  const [zoomed, setZoomed] = useState(false);
  function approve() {
    if (blocked || !canReview || review !== 'under_review') return;
    const next: Record<string, string> = {};
    if (!checks.matchAmount || !checks.matchRecipient || !checks.matchReadable)
      next.match =
        'طابق المبلغ والمستفيد والطريقة ووضوح الصورة وإشارات التكرار قبل الاعتماد.';
    if (!hasReason('reviewReason'))
      next.reviewReason = 'سجل سبب الاعتماد بعد المراجعة.';
    setErrors(next);
    if (!Object.keys(next).length) {
      setReview('approved');
      setMessage(
        'قرار اصطناعي واحد: صافي المثال 150,000 وفائضه 50,000 ر.ي. لم تجر معاملة أو يتحقق استلام بنكي.',
      );
    }
  }
  function reject() {
    if (blocked || !canReview || review !== 'under_review') return;
    if (!hasReason('reviewReason'))
      return setErrors({
        reviewReason: 'سبب الرفض مطلوب ليفهم المالك طريقة التصحيح.',
      });
    setErrors({});
    setReview('rejected');
    setMessage('رفض تمثيلي مسبب، دون إضافة مبلغ إلى الصافي.');
  }
  return !canReview ? (
    deny
  ) : (
    <>
      <Copy ltr>{receipt.reference}</Copy>
      <Notice>{reviewNames[review]}</Notice>
      <Notice warning>
        مراجعة بشرية لصورة الإيصال؛ لا تحقق بنكي آلي. الإيصال هنا تمثيل نصي
        مصطنع.
      </Notice>
      <Section title="إثبات تحويل تجريبي غير مصرفي">
        <View
          style={{
            padding: 16,
            borderWidth: 1,
            borderColor: colors['border-control'],
          }}
        >
          <Copy
            style={{ fontSize: zoomed ? 24 : 16, lineHeight: zoomed ? 40 : 28 }}
          >
            المبلغ: {receipt.amount} ر.ي{'\n'}المستفيد: {receipt.beneficiary}
            {'\n'}الطريقة: {receipt.method}
            {'\n'}المعرف: DEMO-NOT-AN-ACCOUNT{'\n'}التاريخ:{' '}
            {receipt.reportedDate}
          </Copy>
        </View>
        <Button
          title={zoomed ? 'الحجم العادي للإيصال' : 'تكبير الإيصال التمثيلي'}
          onPress={() => setZoomed(!zoomed)}
          secondary
        />
      </Section>
      {review === 'under_review' ? (
        <Section title="مطابقة حقول الصورة">
          {check('matchAmount', 'المبلغ يطابق مبلغ الطلب')}
          {check('matchRecipient', 'المستفيد والطريقة يطابقان الطلب')}
          {check('matchReadable', 'الصورة واضحة وإشارات التكرار محسومة')}
          {field('reviewReason', 'سبب القرار أو ملاحظة المراجعة', true)}
          <Button
            title="تأكيد اعتماد المبلغ كاملاً في المثال"
            onPress={approve}
            disabled={blocked}
          />
          <Button
            title="رفض مع حفظ السبب"
            onPress={reject}
            disabled={blocked}
            danger
          />
          <Button
            title="إحالة الاشتباه إلى المدير دون اعتماد"
            onPress={() => {
              if (!blocked)
                setMessage(
                  'إحالة تمثيلية؛ يبقى الطلب قيد المراجعة دون تغيير المال.',
                );
            }}
            disabled={blocked}
            secondary
          />
        </Section>
      ) : (
        <Notice>
          حفظ قرار المثال مرة واحدة؛ إعادة الطلب لا تضيف مبلغاً ثانياً في
          النموذج. الذرية وidempotency الحقيقيان لم ينفذا.
        </Notice>
      )}
      {manager && review === 'approved' && (
        <Button
          title="عكس القيد المعتمد"
          onPress={() => go('reverse')}
          secondary
        />
      )}
      <Button
        title="مراجعة أثر القرار في الملخص"
        onPress={() => go('reports')}
        secondary
      />
    </>
  );
}
