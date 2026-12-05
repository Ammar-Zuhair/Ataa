export type Role =
  | 'platform_manager'
  | 'campaign_manager'
  | 'financial_reviewer'
  | 'report_reader';
export type Review = 'under_review' | 'approved' | 'rejected' | 'reversed';
export const roleNames: Record<Role, string> = {
  platform_manager: 'مدير المنصة',
  campaign_manager: 'مدير حملات',
  financial_reviewer: 'مراجع مالي',
  report_reader: 'قارئ تقارير',
};
export const reviewNames: Record<Review, string> = {
  under_review: 'قيد المراجعة',
  approved: 'معتمد في المثال',
  rejected: 'مرفوض في المثال',
  reversed: 'معكوس مع بقاء أصل الاعتماد',
};
export const normalize = (value: string) =>
  value.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
