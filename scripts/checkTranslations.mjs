import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const messagesDir = path.resolve(__dirname, '../messages');

function flattenKeys(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (k === '_meta') continue;
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenKeys(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

const enRaw = JSON.parse(fs.readFileSync(path.join(messagesDir, 'en.json'), 'utf8'));
const enKeys = Object.keys(flattenKeys(enRaw));

const files = fs.readdirSync(messagesDir).filter((f) => f.endsWith('.json')).sort();
let hasErrors = false;

console.log(`Reference en.json keys: ${enKeys.length}\n`);
console.log('Locale | Keys | Coverage | Missing | Extra | Review Status');
console.log('-------|------|----------|---------|-------|--------------');

for (const file of files) {
  const code = file.replace(/\.json$/, '');
  const data = JSON.parse(fs.readFileSync(path.join(messagesDir, file), 'utf8'));
  const flat = flattenKeys(data);
  const keys = Object.keys(flat);
  const missing = enKeys.filter((k) => !(k in flat) || flat[k] === '');
  const extra = keys.filter((k) => !(k in flattenKeys(enRaw)));
  const pct = enKeys.length ? (((enKeys.length - missing.length) / enKeys.length) * 100).toFixed(1) : '100.0';
  const review = data._meta?.reviewStatus || 'unknown';
  console.log(`${code.padEnd(6)} | ${String(keys.length).padEnd(4)} | ${pct.padStart(6)}%  | ${String(missing.length).padEnd(7)} | ${String(extra.length).padEnd(5)} | ${review}`);
  if (missing.length > 0) {
    hasErrors = true;
    console.error(`  Missing in ${file}: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '...' : ''}`);
  }
}

if (hasErrors) {
  process.exit(1);
}
console.log('\nAll 20 locale files pass 100% key parity.');
