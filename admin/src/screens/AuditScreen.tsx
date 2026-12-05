import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { reviewNames, roleNames } from '../features/session/model';
import { Copy, KeyValue, Notice } from '../ui';

export function AuditScreen() {
  const { manager, role, review, proof } = useAdminPreview();
  const { deny } = useAdminForm();

  return !manager ? (
    deny
  ) : (
    <>
      <Copy>سجل تمثيلي منقح للقراءة فقط؛ لا أزرار تعديل أو حذف.</Copy>
      <KeyValue
        label="حدث في المثال"
        value="فتح شاشة المراجعة · DEMO-REQUEST-01"
      />
      <KeyValue label="الدور" value={roleNames[role]} />
      <KeyValue label="حالة المراجعة في المثال" value={reviewNames[review]} />
      <KeyValue
        label="إثبات التنفيذ"
        value={
          proof === 'published'
            ? 'منشور في المثال'
            : proof === 'withdrawn'
              ? 'مسحوب في المثال'
              : 'مسودة خاصة'
        }
      />
      <Notice>لا صور إيصالات أو هواتف أو أسرار تتبع ضمن السجل.</Notice>
    </>
  );
}
