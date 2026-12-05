export type PushAdapter = {
  platform: string;
  expoGo: boolean;
  permission: () => Promise<boolean>;
  requestPermission: () => Promise<boolean>;
  deviceToken: () => Promise<string>;
};
export type PushRegistration =
  | {
      status:
        | 'disabled'
        | 'unsupported'
        | 'permission_required'
        | 'permission_denied'
        | 'unavailable';
    }
  | { status: 'registered_locally'; provider: 'fcm'; token: string };

export async function preparePushRegistration(
  adapter: PushAdapter,
  enabled: boolean,
  requestPermission = false,
): Promise<PushRegistration> {
  if (!enabled) return { status: 'disabled' };
  if (adapter.platform !== 'android' || adapter.expoGo)
    return { status: 'unsupported' };
  try {
    let granted = await adapter.permission();
    if (!granted && !requestPermission)
      return { status: 'permission_required' };
    if (!granted) granted = await adapter.requestPermission();
    if (!granted) return { status: 'permission_denied' };
    const token = await adapter.deviceToken();
    return token
      ? { status: 'registered_locally', provider: 'fcm', token }
      : { status: 'unavailable' };
  } catch {
    return { status: 'unavailable' };
  }
}
