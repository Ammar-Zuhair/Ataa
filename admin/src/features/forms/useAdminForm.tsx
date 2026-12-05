import { Choice, Field, Notice } from '../../ui';
import { useAdminPreview } from '../session/AdminPreviewProvider';

export function useAdminForm() {
  const { setValues, values, errors, checks, setChecks } = useAdminPreview();
  const put = (key: string, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const field = (
    id: string,
    label: string,
    multiline = false,
    hint?: string,
  ) => (
    <Field
      id={id}
      label={label}
      value={values[id] || ''}
      onChange={(value) => put(id, value)}
      error={errors[id]}
      multiline={multiline}
      hint={hint}
      ltr={[
        'evidence',
        'newEnd',
        'proofDate',
        'campaignTarget',
        'newTarget',
      ].includes(id)}
      keyboard={
        ['campaignTarget', 'newTarget'].includes(id) ? 'numeric' : 'default'
      }
    />
  );
  const check = (id: string, label: string) => (
    <Choice
      label={label}
      checked={checks[id] || false}
      onChange={(value) =>
        setChecks((current) => ({ ...current, [id]: value }))
      }
    />
  );
  const hasReason = (id: string) => (values[id] || '').trim().length >= 4;
  const deny = (
    <Notice warning>
      هذا الدور لا يملك هذا الإجراء أو قراءة المورد الخاص. تغيير الدور في هذه
      النسخة محاكاة للواجهة فقط؛ التفويض الفعلي في الخادم غير منفذ.
    </Notice>
  );
  return { put, field, check, hasReason, deny };
}
