export type AppEnvironment = 'local' | 'test' | 'staging' | 'production';
export interface RuntimeConfig { environment: AppEnvironment; port: number; host: string; corsOrigins: string[]; }

export function readConfig(env: NodeJS.ProcessEnv = process.env): RuntimeConfig {
  const environment = env.APP_ENV || 'local';
  if (!['local', 'test', 'staging', 'production'].includes(environment)) throw new Error('Invalid APP_ENV');
  const port = Number(env.PORT || '4000');
  if (!/^\d+$/.test(env.PORT || '4000') || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  const host = env.HOST || '127.0.0.1';
  if (!['127.0.0.1', '0.0.0.0', '::1'].includes(host)) throw new Error('Invalid HOST');
  const corsOrigins = (env.CORS_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
  for (const origin of corsOrigins) {
    let url: URL;
    try { url = new URL(origin); } catch { throw new Error('Invalid CORS_ORIGINS'); }
    const localHttp = ['local', 'test'].includes(environment) && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && url.protocol === 'http:';
    if ((url.protocol !== 'https:' && !localHttp) || url.origin !== origin || url.username || url.password) throw new Error('Invalid CORS_ORIGINS');
  }
  return { environment: environment as AppEnvironment, port, host, corsOrigins };
}
