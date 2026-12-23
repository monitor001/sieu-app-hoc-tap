import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const errors = [];
const checked = new Set();

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function exists(rel) {
  const clean = rel.replace(/^\.\//, '');
  return fs.existsSync(path.join(root, clean));
}

function addRef(ref, source) {
  if (!ref || typeof ref !== 'string') return;
  if (/^(https?:|data:|mailto:|tel:|#|blob:)/i.test(ref)) return;
  const clean = ref.split('?')[0].split('#')[0].trim();
  if (!clean || clean === '.' || clean === './') return;
  // Only validate local relative/static paths.
  if (!(clean.startsWith('./') || clean.startsWith('assets/') || clean.startsWith('src/') || clean.startsWith('icons/') || clean.startsWith('content/'))) {
    return;
  }
  const norm = clean.startsWith('./') ? clean : `./${clean}`;
  const key = `${source} -> ${norm}`;
  if (checked.has(key)) return;
  checked.add(key);
  if (!exists(norm)) errors.push(`MISSING ${norm} (from ${source})`);
}

function collectRegex(text, regex, source, group = 1) {
  for (const m of text.matchAll(regex)) addRef(m[group], source);
}

// index.html: local href/src
const indexHtml = read('index.html');
collectRegex(indexHtml, /\b(?:src|href)="([^"]+)"/g, 'index.html');

// manifest icons
const manifest = JSON.parse(read('manifest.webmanifest'));
for (const icon of manifest.icons || []) addRef(icon.src, 'manifest.webmanifest');
addRef(manifest.start_url, 'manifest.webmanifest');

// SW shell refs
const sw = read('sw.js');
for (const m of sw.matchAll(/'(\.\/[^']+)'/g)) addRef(m[1], 'sw.js');

// audio clips
const audio = read('src/audio-clips.js');
collectRegex(audio, /'(\.\/assets\/audio\/[^']+)'/g, 'src/audio-clips.js');

// art assets
const art = read('src/art.js');
collectRegex(art, /'(\.\/assets\/art\/[^']+)'/g, 'src/art.js');

// CSP presence sanity check
if (!/Content-Security-Policy/i.test(indexHtml)) {
  errors.push('MISSING Content-Security-Policy meta in index.html');
}
if (!/default-src\s+'self'/i.test(indexHtml)) {
  errors.push("CSP default-src 'self' missing in index.html");
}

// basic localStorage guard sanity checks
const ui = read('src/ui.js');
const progress = read('src/progress.js');
for (const needle of ['schemaVersion', 'VALID_TRACKS']) {
  if (!ui.includes(needle)) errors.push(`ui.js missing expected guard token: ${needle}`);
}
for (const needle of ['normalizeProgress']) {
  if (!ui.includes(needle) && !progress.includes(needle)) errors.push(`ui.js/progress.js missing expected guard token: ${needle}`);
}
// reset logic should keep confirmation
for (const needle of ['resetConfirmPending', 'clearResetConfirmState']) {
  if (!ui.includes(needle)) errors.push(`ui.js missing expected reset-guard token: ${needle}`);
}
const hasResetCopy = ui.includes('đặt lại tiến độ') || ui.includes('Đặt lại tiến độ') || ui.includes('Dat lai') || /B.m l.i .*t l.i ti.n/.test(ui);
if (!hasResetCopy) errors.push('ui.js missing expected reset-guard token: reset-confirm-copy');

const speech = read('src/speech.js');
for (const needle of ['isSafeLocalAudioSrc', 'resolveSafeClipSrc']) {
  if (!speech.includes(needle)) errors.push(`speech.js missing expected guard token: ${needle}`);
}
const artJs = read('src/art.js');
for (const needle of ['isSafeLocalImageSrc', 'resolveSafeArtSrc']) {
  if (!artJs.includes(needle)) errors.push(`art.js missing expected guard token: ${needle}`);
}

const uniqueErrors = [...new Set(errors)];
console.log(`self-check: scanned ${checked.size} local refs`);
if (uniqueErrors.length) {
  console.error(`self-check: FAILED (${uniqueErrors.length})`);
  for (const e of uniqueErrors) console.error(`- ${e}`);
  process.exit(1);
}
console.log('self-check: OK');
