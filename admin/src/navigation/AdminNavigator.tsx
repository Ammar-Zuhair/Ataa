import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import screenMetadata from '../screens.json';
import { AuditScreen } from '../screens/AuditScreen';
import { CampaignEditorScreen } from '../screens/CampaignEditorScreen';
import { CampaignsScreen } from '../screens/CampaignsScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ExecutionProofScreen } from '../screens/ExecutionProofScreen';
import { PaymentMethodScreen } from '../screens/PaymentMethodScreen';
import { ReceiptReviewScreen } from '../screens/ReceiptReviewScreen';
import { ReopenCampaignScreen } from '../screens/ReopenCampaignScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { ReversalScreen } from '../screens/ReversalScreen';
import { ReviewQueueScreen } from '../screens/ReviewQueueScreen';
import { ScreenPicker } from '../screens/ScreenPicker';
import { StaffLoginScreen } from '../screens/StaffLoginScreen';
import { StaffScreen } from '../screens/StaffScreen';
import { Notice, Shell, Tab } from '../ui';
const screens: Record<string, React.ComponentType> = {
  login: StaffLoginScreen,
  dashboard: DashboardScreen,
  queue: ReviewQueueScreen,
  review: ReceiptReviewScreen,
  campaigns: CampaignsScreen,
  edit: CampaignEditorScreen,
  payment: PaymentMethodScreen,
  proof: ExecutionProofScreen,
  reverse: ReversalScreen,
  reopen: ReopenCampaignScreen,
  users: StaffScreen,
  reports: ReportsScreen,
  audit: AuditScreen,
};
export function AdminNavigator() {
  const { nav, mode, setMode, message, go, errors } = useAdminPreview();

  const metadata = screenMetadata.find((s) => s.id === `admin/${nav.route}`);
  const Screen = screens[nav.route] || ScreenPicker;
  return (
    <Shell
      route={nav.route}
      landing={nav.route === 'dashboard'}
      app="admin"
      title={metadata?.title || 'شاشات المعاينة'}
      mode={mode}
      setMode={setMode}
      back={nav.canBack ? nav.back : undefined}
      message={message}
      onScreens={() => go('screens')}
      footer={
        <>
          <Tab
            routes={['dashboard', 'users', 'audit', 'payment', 'login']}
            label="الرئيسية"
            onPress={() => go('dashboard')}
          />
          <Tab
            routes={['queue', 'review', 'reverse']}
            label="المراجعة"
            onPress={() => go('queue')}
          />
          <Tab
            routes={['campaigns', 'edit', 'proof', 'reopen']}
            label="الحالات"
            onPress={() => go('campaigns')}
          />
          <Tab
            routes={['reports']}
            label="التقارير"
            onPress={() => go('reports')}
          />
        </>
      }
    >
      {!!Object.keys(errors).length && (
        <Notice error>{Object.values(errors).join(' ')}</Notice>
      )}
      <Screen />
    </Shell>
  );
}
