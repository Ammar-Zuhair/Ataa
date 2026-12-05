import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { Button, Field, Notice } from '../ui';

export function StaffLoginScreen() {
  const { values, setValues, go } = useAdminPreview();
  const { put } = useAdminForm();

  return (
    <>
      <Notice>
        دخول الموظفين في الإنتاج بدعوة وبريد/كلمة مرور، وTOTP للمدير والمراجع.
        هذه الشاشة لا تتصل بمزود مصادقة؛ لا تدخل أسراراً فعلية.
      </Notice>
      <Field
        id="staff-email"
        label="البريد الوظيفي"
        value={values.staffEmail || ''}
        onChange={(value) => put('staffEmail', value)}
        keyboard="email-address"
        ltr
      />
      <Field
        id="staff-password"
        label="كلمة المرور"
        value={values.staffPassword || ''}
        onChange={(value) => put('staffPassword', value)}
        secure
      />
      <Field
        id="staff-totp"
        label="رمز التحقق الإضافي عند طلبه"
        value={values.staffTotp || ''}
        onChange={(value) => put('staffTotp', value)}
        keyboard="numeric"
        ltr
      />
      <Button
        title="فتح مساحة التجربة دون تسجيل دخول فعلي"
        onPress={() => {
          setValues((current) => ({
            ...current,
            staffEmail: '',
            staffPassword: '',
            staffTotp: '',
          }));
          go('dashboard');
        }}
      />
    </>
  );
}
