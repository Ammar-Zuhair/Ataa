import { useAdminForm } from '../features/forms/useAdminForm';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import fixtures from '../fixtures.json';
import { Button, Notice, Section, Summary } from '../ui';

export function CampaignsScreen() {
  const {
    canCampaign,
    go,
    waterPaused,
    closedReopened,
    closedArchived,
    blocked,
    setErrors,
    setWaterPaused,
    setMessage,
    manager,
    checks,
    setClosedArchived,
  } = useAdminPreview();
  const { deny, field, hasReason, check } = useAdminForm();

  return !canCampaign ? (
    deny
  ) : (
    <>
      <Button title="إعداد مسودة حالة" onPress={() => go('edit')} />
      {fixtures.campaigns.map((c) => (
        <Section title={c.title} key={c.id}>
          <Summary
            campaign={
              c.id === 'water' && waterPaused
                ? { ...c, funding: 'paused' }
                : c.id === 'closed' && closedReopened
                  ? { ...c, funding: 'published' }
                  : c
            }
          />
          {c.id === 'closed' && closedArchived && (
            <Notice>مؤرشفة، مخفية من الاكتشاف دون حذف السجل.</Notice>
          )}
        </Section>
      ))}
      <Section title="إيقاف الحالة المفتوحة">
        {field('pauseReason', 'سبب إيقاف استقبال مساهمات جديدة')}
        <Button
          title="تأكيد الإيقاف في المثال"
          onPress={() => {
            if (blocked || !canCampaign || waterPaused) return;
            if (!hasReason('pauseReason'))
              return setErrors({ pauseReason: 'سبب الإيقاف مطلوب.' });
            setErrors({});
            setWaterPaused(true);
            setMessage(
              'أوقف الاستقبال في المثال دون مساس بالمال أو طلبات الإثبات السابقة.',
            );
          }}
          secondary
          disabled={blocked || waterPaused}
        />
      </Section>
      {manager && (
        <Section title="الحالة المغلقة بعد التصحيح">
          <Button
            title="مراجعة إعادة الفتح المستقلة"
            onPress={() => go('reopen')}
            secondary
          />
          {field('archiveReason', 'سبب الأرشفة')}
          {check('archiveReauth', 'محاكاة إعادة تحقق المدير')}
          <Button
            title="تأكيد إخفاء المغلق من الاكتشاف"
            onPress={() => {
              if (blocked || !manager || closedArchived || closedReopened)
                return;
              if (!hasReason('archiveReason') || !checks.archiveReauth)
                return setErrors({
                  archiveReason: 'سبب الأرشفة وإعادة التحقق مطلوبان.',
                });
              setErrors({});
              setClosedArchived(true);
              setMessage('أرشفة مصطنعة دون حذف القيود أو سجل الحالة.');
            }}
            secondary
            disabled={blocked || closedArchived || closedReopened}
          />
        </Section>
      )}
      <Button
        title="إعداد مسودة إثبات تنفيذ"
        onPress={() => go('proof')}
        secondary
      />
    </>
  );
}
