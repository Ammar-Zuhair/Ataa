import { createApplication } from './application';
import { readConfig } from './config';

async function main() {
  const config = readConfig();
  const app = await createApplication(config);
  await app.listen(config.port, config.host);
}

void main().catch(() => {
  // Startup errors can contain credentials from an external provider's message.
  process.stderr.write(JSON.stringify({ event: 'startup_failed', code: 'CONFIGURATION_OR_LISTEN_ERROR' }) + '\n');
  process.exitCode = 1;
});
