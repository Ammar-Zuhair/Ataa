import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { publicEnvironment } from '../config/runtime';
import { preparePushRegistration } from './push-registration';

// Called only after an explicit user action; it never runs during app startup.
export async function prepareNativePush(requestPermission = false) {
  const enabled = publicEnvironment().pushEnabled;
  const expoGo = Constants.executionEnvironment === 'storeClient';
  if (!enabled || expoGo || Platform.OS !== 'android')
    return { status: !enabled ? 'disabled' : 'unsupported' } as const;
  const notifications = await import('expo-notifications');
  return preparePushRegistration(
    {
      platform: Platform.OS,
      expoGo,
      permission: async () =>
        (await notifications.getPermissionsAsync()).granted,
      requestPermission: async () => {
        await notifications.setNotificationChannelAsync('ataa-updates', {
          name: 'تحديثات عطاء',
          importance: notifications.AndroidImportance.DEFAULT,
        });
        return (await notifications.requestPermissionsAsync()).granted;
      },
      deviceToken: async () => {
        const token = await notifications.getDevicePushTokenAsync();
        return token.type === 'android' && typeof token.data === 'string'
          ? token.data
          : '';
      },
    },
    enabled,
    requestPermission,
  );
}
