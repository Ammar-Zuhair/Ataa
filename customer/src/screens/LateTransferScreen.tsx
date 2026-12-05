import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import { useCreateRequest } from '../features/donations/useCreateRequest';
import { Button, Choice, Copy, Field, Notice } from '../ui';

export function LateTransferScreen() {
  const {
    campaign,
    amount,
    setAmount,
    errors,
    transferDate,
    setTransferDate,
    recipient,
    setRecipient,
    phone,
    setPhone,
    lateConfirmed,
    setLateConfirmed,
    blocked,
  } = useDonationFlow();
  const createRequest = useCreateRequest();

  return (
    <>
      <Copy>{campaign.title}</Copy>
      <Notice warning>
        هذا المسار لإثبات تحويل وقع سابقاً؛ لا تبدأ تحويلاً جديداً إلى حالة
        مغلقة. لا نعرض حساباً أو نخترع snapshot تاريخياً.
      </Notice>
      <Field
        id="late-amount"
        label="مبلغ التحويل السابق بالريال"
        value={amount}
        onChange={setAmount}
        keyboard="numeric"
        ltr
        error={errors.amount}
      />
      <Field
        id="transfer-date"
        label="تاريخ التحويل المبلغ عنه"
        value={transferDate}
        onChange={setTransferDate}
        ltr
        hint="YYYY-MM-DD · بيانات التجربة حتى 4 ديسمبر 2026"
        error={errors.transferDate}
      />
      <Field
        id="recipient"
        label="المستفيد كما يظهر في الإيصال"
        value={recipient}
        onChange={setRecipient}
        error={errors.recipient}
      />
      <Field
        id="late-phone"
        label="رقم الهاتف"
        value={phone}
        onChange={setPhone}
        keyboard="phone-pad"
        ltr
        error={errors.phone}
      />
      <Choice
        label="أؤكد أنني أبلغ عن تحويل وقع سابقاً"
        checked={lateConfirmed}
        onChange={setLateConfirmed}
      />
      <Button
        title="متابعة إلى إرفاق الإثبات"
        onPress={() => createRequest(true)}
        disabled={blocked}
      />
    </>
  );
}
