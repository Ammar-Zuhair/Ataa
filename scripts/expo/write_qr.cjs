const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { toQR } = require('toqr');
const snackRequire = createRequire(require.resolve('snack-sdk'));
const { parseRuntimeUrl } = snackRequire('snack-content/build/urls');
const out = path.resolve(__dirname, '../../docs/review/expo');

for (const app of ['customer', 'admin']) {
  const record = JSON.parse(fs.readFileSync(path.join(out, `snack-${app}.json`), 'utf8'));
  const parsed = parseRuntimeUrl(record.url);
  if (!parsed || parsed.channel || parsed.snack !== record.id || parsed.sdkVersion !== record.sdk) {
    throw new Error(`Invalid saved-snapshot launch URL for ${app}`);
  }
  const matrix = toQR(record.url);
  const width = Math.sqrt(matrix.length);
  const size = width + 8;
  const pixels = [];
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      if (matrix[y * width + x]) pixels.push(`M${x + 4} ${y + 4}h1v1h-1z`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="480" height="480" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="white"/><path d="${pixels.join('')}" fill="black"/></svg>\n`;
  fs.writeFileSync(path.join(out, `snack-${app}-qr.svg`), svg);
  console.log(`${app}: saved snapshot URL verified; QR written`);
}
