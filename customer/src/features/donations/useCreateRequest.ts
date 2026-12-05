import { useDonationFlow } from './DonationFlowProvider';
import { normalize, validAmount } from './model';

export function useCreateRequest() {
  const {
    blocked,
    campaign,
    amount,
    goodwill,
    name,
    phone,
    transferDate,
    recipient,
    lateConfirmed,
    setErrors,
    setRequest,
    selectedId,
    setReceipt,
    setMessage,
    nav,
    method,
  } = useDonationFlow();
  function createRequest(late: boolean) {
    if (blocked || (!late && campaign.funding !== 'published')) return;
    const next: Record<string, string> = {};
    if (!validAmount(amount))
      next.amount = 'أدخل ريالات صحيحة موجبة حتى 1,000,000,000,000.';
    if (!late && !goodwill && !name.trim())
      next.name = 'أدخل الاسم الكامل أو اختر فاعل خير.';
    if (!phone.trim()) next.phone = 'رقم الهاتف مطلوب ولا ينشر للعامة.';
    if (
      late &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(transferDate) ||
        !Number.isFinite(Date.parse(transferDate)) ||
        transferDate > '2026-12-04')
    )
      next.transferDate =
        'حدد تاريخ تحويل وقع حتى تاريخ بيانات التجربة 4 ديسمبر 2026.';
    if (late && !recipient.trim())
      next.recipient = 'اكتب المستفيد المقروء في الإيصال.';
    if (late && !lateConfirmed)
      next.lateConfirmed = 'أكد أن هذا بلاغ تحويل وقع سابقاً.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setRequest({
      reference: `DEMO-${late ? 'L' : 'G'}${Date.now().toString(36).slice(-5).toUpperCase()}`,
      amount: normalize(amount),
      campaignId: selectedId,
      status: 'awaiting_receipt',
      late,
      method,
      recipient,
    });
    setReceipt(null);
    setMessage('أنشئ طلب تجريبي في الذاكرة؛ لم يُحتسب مبلغ أو يُرسل إلى خدمة.');
    nav.go(late ? 'receipt' : 'instructions');
  }
  return createRequest;
}
