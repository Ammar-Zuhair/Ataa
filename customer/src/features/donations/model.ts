export type RequestStatus =
  | 'awaiting_receipt'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'cancelled';
export type Request = {
  reference: string;
  amount: string;
  campaignId: string;
  status: RequestStatus;
  late: boolean;
  method: string;
  recipient: string;
};
export const statusLabels: Record<RequestStatus, string> = {
  awaiting_receipt: 'بانتظار الإيصال',
  under_review: 'قيد المراجعة',
  approved: 'مقبول في بيانات التجربة',
  rejected: 'الصورة غير واضحة؛ تحتاج تصحيحاً',
  cancelled: 'ملغي قبل إرسال الإيصال',
};
export const normalize = (value: string) =>
  value
    .trim()
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
export function validAmount(value: string) {
  const clean = normalize(value);
  return (
    /^[0-9]+$/.test(clean) &&
    BigInt(clean) > 0n &&
    BigInt(clean) <= 1000000000000n
  );
}
