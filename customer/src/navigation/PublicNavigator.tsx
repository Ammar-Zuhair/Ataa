import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import screenMetadata from '../screens.json';
import { AccountScreen } from '../screens/AccountScreen';
import { CampaignDetailsScreen } from '../screens/CampaignDetailsScreen';
import { CampaignUpdatesScreen } from '../screens/CampaignUpdatesScreen';
import { DonateScreen } from '../screens/DonateScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { IntroScreen } from '../screens/IntroScreen';
import { LateTransferScreen } from '../screens/LateTransferScreen';
import { ReceiptScreen } from '../screens/ReceiptScreen';
import { ScreenPicker } from '../screens/ScreenPicker';
import { SharingScreen } from '../screens/SharingScreen';
import { TrackingScreen } from '../screens/TrackingScreen';
import { TrackingSupportScreen } from '../screens/TrackingSupportScreen';
import { TransferInstructionsScreen } from '../screens/TransferInstructionsScreen';
import { Notice, Shell, Tab } from '../ui';
const screens: Record<string, React.ComponentType> = {
  home: HomeScreen,
  detail: CampaignDetailsScreen,
  donate: DonateScreen,
  instructions: TransferInstructionsScreen,
  receipt: ReceiptScreen,
  tracking: TrackingScreen,
  late: LateTransferScreen,
  updates: CampaignUpdatesScreen,
  account: AccountScreen,
  support: TrackingSupportScreen,
  notifications: SharingScreen,
  intro: IntroScreen,
};
export function PublicNavigator() {
  const { nav, mode, setMode, message, go, errors } = useDonationFlow();
  const errorText = Object.values(errors).join(' ');
  const metadata = screenMetadata.find((s) => s.id === `donor/${nav.route}`);
  const Screen = screens[nav.route] || ScreenPicker;
  return (
    <Shell
      route={nav.route}
      landing={nav.route === 'home'}
      app="public"
      title={metadata?.title || 'شاشات المعاينة'}
      mode={mode}
      setMode={setMode}
      message={message}
      back={nav.canBack ? nav.back : undefined}
      onScreens={() => go('screens')}
      footer={
        <>
          <Tab
            routes={[
              'home',
              'detail',
              'donate',
              'instructions',
              'receipt',
              'late',
              'updates',
              'intro',
              'notifications',
            ]}
            label="الحالات"
            onPress={() => go('home')}
          />
          <Tab
            routes={['tracking', 'support']}
            label="متابعتي"
            onPress={() => go('tracking')}
          />
          <Tab
            routes={['account']}
            label="حسابي"
            onPress={() => go('account')}
          />
        </>
      }
    >
      {!!errorText && <Notice error>{errorText}</Notice>}
      <Screen />
    </Shell>
  );
}
