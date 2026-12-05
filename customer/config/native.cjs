const fs = require('node:fs');
const path = require('node:path');

module.exports = function nativeConfig(config, env, root) {
  const variant = env.APP_VARIANT || 'development';
  if (!['development', 'preview'].includes(variant)) throw new Error('APP_VARIANT must be development or preview');
  const environment = env.EXPO_PUBLIC_APP_ENV || 'local';
  if (!['local', 'staging'].includes(environment)) throw new Error('EXPO_PUBLIC_APP_ENV must be local or staging for the P3 foundation');
  const push = env.EXPO_PUBLIC_ENABLE_PUSH || 'false';
  if (!['true', 'false'].includes(push)) throw new Error('EXPO_PUBLIC_ENABLE_PUSH must be true or false');
  const apiUrl = env.EXPO_PUBLIC_API_URL;
  if (apiUrl) {
    let url;
    try { url = new URL(apiUrl); } catch { throw new Error('Invalid EXPO_PUBLIC_API_URL'); }
    const local = environment === 'local' && ['localhost', '127.0.0.1', '10.0.2.2', '[::1]'].includes(url.hostname) && url.protocol === 'http:';
    if ((!local && url.protocol !== 'https:') || url.username || url.password || url.search || url.hash || !['', '/', '/api/v1', '/api/v1/'].includes(url.pathname)) throw new Error('Invalid EXPO_PUBLIC_API_URL');
  }
  const projectId = env.EAS_PROJECT_ID;
  if (projectId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(projectId)) throw new Error('Invalid EAS_PROJECT_ID');
  const android = { ...config.android, allowBackup: false, package: config.android.package + (variant === 'development' ? '.dev' : '.preview') };
  if (env.GOOGLE_SERVICES_FILE) {
    const filename = path.resolve(root, env.GOOGLE_SERVICES_FILE);
    if (!fs.existsSync(filename)) throw new Error('GOOGLE_SERVICES_FILE does not exist');
    const firebase = JSON.parse(fs.readFileSync(filename, 'utf8'));
    if (!firebase.client?.some(client => client.client_info?.android_client_info?.package_name === android.package)) throw new Error('Firebase Android package does not match this app variant');
    android.googleServicesFile = filename;
  }
  if (push === 'true' && !android.googleServicesFile) throw new Error('Push requires GOOGLE_SERVICES_FILE; Firebase is not configured');
  return { ...config, name: config.name + (variant === 'development' ? ' (تطوير)' : ' (معاينة)'), scheme: config.scheme + '-' + variant,
    android, plugins: [
      ['expo-dev-client', { launchMode: 'most-recent' }],
      ['expo-build-properties', { android: { minSdkVersion: 24, compileSdkVersion: 37, targetSdkVersion: 36, buildToolsVersion: '37.0.0', usesCleartextTraffic: variant === 'development' } }],
      ['expo-notifications', { defaultChannel: 'ataa-updates' }],
      'expo-system-ui',
      ['expo-image-picker', { photosPermission: 'اختيار صورة إيصال للمراجعة عند طلبك.', cameraPermission: false, microphonePermission: false }],
    ], extra: { ...config.extra, previewOnly: true, environment, pushEnabled: push === 'true', ...(projectId ? { eas: { projectId } } : {}) } };
};
