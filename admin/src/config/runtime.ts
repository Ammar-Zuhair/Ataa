export type PublicEnvironment = {
  environment: 'local' | 'staging';
  apiUrl?: string;
  pushEnabled: boolean;
};

export function parsePublicEnvironment(values: {
  environment?: string;
  apiUrl?: string;
  enablePush?: string;
}): PublicEnvironment {
  const environment = values.environment || 'local';
  if (environment !== 'local' && environment !== 'staging')
    throw new Error('Invalid public environment');
  if (
    values.enablePush !== undefined &&
    !['true', 'false'].includes(values.enablePush)
  )
    throw new Error('Invalid push feature flag');
  if (values.apiUrl) {
    let url: URL;
    try {
      url = new URL(values.apiUrl);
    } catch {
      throw new Error('Invalid public API URL');
    }
    const local =
      environment === 'local' &&
      ['localhost', '127.0.0.1', '10.0.2.2', '[::1]'].includes(url.hostname) &&
      url.protocol === 'http:';
    if (
      (!local && url.protocol !== 'https:') ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !['', '/', '/api/v1', '/api/v1/'].includes(url.pathname)
    )
      throw new Error('Invalid public API URL');
  }
  return {
    environment,
    apiUrl: values.apiUrl,
    pushEnabled: values.enablePush === 'true',
  };
}

export function publicEnvironment() {
  return parsePublicEnvironment({
    environment: process.env.EXPO_PUBLIC_APP_ENV,
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
    enablePush: process.env.EXPO_PUBLIC_ENABLE_PUSH,
  });
}
