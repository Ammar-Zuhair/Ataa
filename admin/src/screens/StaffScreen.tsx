import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, Copy, Notice, Section } from '../ui';

export function StaffScreen() {
  const {
    manager,
    staffDisabled,
    blocked,
    setErrors,
    setStaffDisabled,
    setMessage,
  } = useAdminPreview();
  const { deny, field, hasReason } = useAdminForm();

  return !manager ? (
    deny
  ) : (
    <>
      <Notice>لا دعوات فعلية أو تغييرات صلاحيات خادم في هذه المعاينة.</Notice>
      <Section title="مراجع تجريبي">
        <Copy>{staffDisabled ? 'معطل في المثال' : 'نشط في المثال'}</Copy>
        <Copy>
          يراجع الإيصالات ويقرأ التقارير؛ لا عكس أو فتح أو اعتماد حساب أو نشر
          إثبات.
        </Copy>
        {field('disableReason', 'سبب تعطيل الموظف')}
        <Button
          title="تأكيد تعطيل الموظف في المثال"
          onPress={() => {
            if (blocked || !manager || staffDisabled) return;
            if (!hasReason('disableReason'))
              return setErrors({ disableReason: 'سبب التعطيل مطلوب.' });
            setStaffDisabled(true);
            setErrors({});
            setMessage(
              'تعطيل واجهة تمثيلي فقط؛ رفض الجلسة التالية يحتاج تنفيذ الخادم.',
            );
          }}
          secondary
          disabled={blocked || staffDisabled}
        />
      </Section>
      {field('inviteEmail', 'بريد الموظف المدعو')}
      <Button
        title="معاينة دعوة دون إرسال بريد"
        onPress={() => {
          if (!blocked && manager)
            setMessage(
              'لم يرسل بريد أو ينشأ حساب. منح دور المدير إجراء محجوز مع إعادة تحقق وتدقيق في النظام اللاحق.',
            );
        }}
        secondary
        disabled={blocked}
      />
    </>
  );
}
