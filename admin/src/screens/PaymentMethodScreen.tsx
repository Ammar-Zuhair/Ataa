import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, KeyValue, Notice } from '../ui';

export function PaymentMethodScreen() {
  const {
    canCampaign,
    account,
    blocked,
    setMessage,
    manager,
    checks,
    setErrors,
    setAccount,
    values,
  } = useAdminPreview();
  const { deny, field, check, hasReason } = useAdminForm();

  function approveAccount() {
    if (blocked || !manager || account !== 'proposed') return;
    const next: Record<string, string> = {};
    if (!(values.evidence || '').trim())
      next.evidence = 'مرجع دليل الاعتماد الداخلي مطلوب.';
    if (!hasReason('accountReason'))
      next.accountReason = 'سبب اعتماد الإصدار مطلوب.';
    if (!checks.accountReauth)
      next.accountReauth = 'أكمل محاكاة إعادة تحقق المدير.';
    setErrors(next);
    if (!Object.keys(next).length) {
      setAccount('approved');
      setMessage(
        'اعتماد إصدار مصطنع رقم 2؛ لم يفعل حساب أو يتغير snapshot طلب قديم.',
      );
    }
  }
  return !canCampaign ? (
    deny
  ) : (
    <>
      <Notice>
        {account === 'proposed'
          ? 'الإصدار 2 مقترح وغير نشط'
          : account === 'approved'
            ? 'الإصدار 2 معتمد في المثال فقط'
            : 'سحب اعتماد الإصدار 2 في المثال'}
      </Notice>
      <KeyValue label="نوع المالك" value="مستفيد" />
      <KeyValue label="اسم المالك" value="مستفيد تجريبي" />
      <KeyValue label="معرف غير صالح للتحويل" value="DEMO-NOT-AN-ACCOUNT" ltr />
      <Button
        title="إرسال اقتراح الإصدار للمدير في المثال"
        onPress={() => {
          if (!blocked && canCampaign)
            setMessage('اقتراح إصدار فقط؛ لا تفعيل ضمني أو إرسال فعلي.');
        }}
        secondary
        disabled={blocked}
      />
      {manager ? (
        <>
          {field('evidence', 'مرجع دليل الاعتماد الداخلي')}
          {field('accountReason', 'سبب اعتماد الإصدار', true)}
          {check('accountReauth', 'محاكاة إعادة تحقق حديثة للمدير')}
          <Button
            title="اعتماد الإصدار في المعاينة"
            onPress={approveAccount}
            disabled={blocked || account !== 'proposed'}
          />
          {account === 'approved' && (
            <>
              {field('suspendReason', 'سبب سحب اعتماد الإصدار', true)}
              <Button
                title="تأكيد سحب اعتماد الإصدار"
                onPress={() => {
                  if (blocked || !manager || account !== 'approved') return;
                  if (!hasReason('suspendReason') || !checks.accountReauth)
                    return setErrors({
                      suspendReason: 'سبب السحب وإعادة تحقق المدير مطلوبان.',
                    });
                  setErrors({});
                  setAccount('suspended');
                  setMessage(
                    'سحب اعتماد مصطنع. لا تتغير snapshots القديمة، وفي النظام اللاحق تتوقف الطلبات الجديدة على الإصدار.',
                  );
                }}
                danger
              />
            </>
          )}
        </>
      ) : (
        <Notice warning>
          يمكنك اقتراح الحساب؛ اعتماده رسمياً للمدير وحده.
        </Notice>
      )}
      <Notice>
        لا حسابات حقيقية في هذه النسخة ولا أدلة جهة جرى التحقق منها.
      </Notice>
    </>
  );
}
