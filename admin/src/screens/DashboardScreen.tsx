import { View } from 'react-native';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import { roleNames, type Role } from '../features/session/model';
import fixtures from '../fixtures.json';
import {
  ActionTile,
  AdminOverview,
  Choice,
  Copy,
  HumanNote,
  Section,
} from '../ui';

export function DashboardScreen() {
  const {
    canReview,
    review,
    go,
    role,
    canCampaign,
    manager,
    canReports,
    setRole,
    setErrors,
    setMessage,
  } = useAdminPreview();

  return (
    <>
      <AdminOverview
        pending={canReview && review === 'under_review' ? 1 : 0}
        campaigns={fixtures.campaigns.length}
        canReview={canReview}
        onReview={() => go('queue')}
      />
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 22,
        }}
      >
        <Copy heading>مساحة العمل</Copy>
        <Copy muted>{roleNames[role]}</Copy>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {canCampaign && (
          <ActionTile
            title="إدارة الحالات وتوثيق التنفيذ"
            subtitle="الحكاية، التمويل، ثم أثر التنفيذ"
            icon="albums-outline"
            onPress={() => go('campaigns')}
          />
        )}
        {manager && (
          <>
            <ActionTile
              title="اعتماد حساب تحويل"
              subtitle="راجع الإصدار قبل اعتماده"
              icon="wallet-outline"
              onPress={() => go('payment')}
              warm
            />
            <ActionTile
              title="الموظفون والصلاحيات"
              subtitle="أدوار واضحة لكل مسؤولية"
              icon="people-outline"
              onPress={() => go('users')}
            />
            <ActionTile
              title="قراءة سجل التدقيق"
              subtitle="مسار محفوظ لكل قرار"
              icon="shield-checkmark-outline"
              onPress={() => go('audit')}
              warm
            />
          </>
        )}
        {canReports && (
          <ActionTile
            title="عرض الملخص المالي"
            subtitle="الصافي والفائض في مكان واحد"
            icon="bar-chart-outline"
            onPress={() => go('reports')}
          />
        )}
      </View>
      <HumanNote>
        وراء كل إيصال ثقة. امنح المراجعة وقتها، واحفظ أمانة من أعطى.
      </HumanNote>
      <Section title="دور المعاينة فقط">
        {(Object.keys(roleNames) as Role[]).map((value) => (
          <Choice
            key={value}
            label={roleNames[value]}
            checked={role === value}
            radio
            onChange={() => {
              setRole(value);
              setErrors({});
              setMessage('تغير دور المعاينة فقط؛ ليست مصادقة أو RBAC حقيقياً.');
            }}
          />
        ))}
      </Section>
    </>
  );
}
