import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const errors = [];
const warnings = [];
let checkedRefs = 0;

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}
function exists(rel) {
  return fs.existsSync(path.join(root, rel.replace(/^\.\//, '')));
}
function addRef(ref, source) {
  if (!ref || typeof ref !== 'string') return;
  if (/^(https?:|data:|mailto:|tel:|#|blob:)/i.test(ref)) return;
  const clean = ref.split('?')[0].split('#')[0].trim();
  if (!clean || clean === '.' || clean === './') return;
  if (!(clean.startsWith('./') || clean.startsWith('assets/') || clean.startsWith('src/') || clean.startsWith('icons/'))) return;
  const norm = clean.startsWith('./') ? clean : `./${clean}`;
  checkedRefs += 1;
  if (!exists(norm)) errors.push(`MISSING ${norm} (from ${source})`);
}
function collectRegex(text, regex, source, group = 1) {
  for (const m of text.matchAll(regex)) addRef(m[group], source);
}

// --- index.html refs + CSP ---
const indexHtml = read('index.html');
collectRegex(indexHtml, /\b(?:src|href)="([^"]+)"/g, 'index.html');
collectRegex(indexHtml, /content="([^"]+)"(?=[^>]*name="theme-color")/g, 'index.html'); // no-op safe

if (!/Content-Security-Policy/i.test(indexHtml)) {
  errors.push('MISSING Content-Security-Policy meta in index.html');
}
const csp = (indexHtml.match(/Content-Security-Policy"\s+content="([^"]+)"/i) || [])[1] || '';
for (const token of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'self'"]) {
  if (!csp.includes(token)) errors.push(`CSP missing token: ${token}`);
}
if (/script-src[^;]*'unsafe-inline'/i.test(csp)) errors.push("CSP must not allow unsafe-inline scripts");
if (/connect-src[^;]*\*/i.test(csp)) errors.push('CSP connect-src must not be wildcard');

// --- manifest ---
const manifest = JSON.parse(read('manifest.webmanifest'));
for (const icon of manifest.icons || []) addRef(icon.src, 'manifest.webmanifest');
addRef(manifest.start_url, 'manifest.webmanifest');
if (!manifest.name || !manifest.start_url) errors.push('manifest.webmanifest missing name/start_url');

// --- app.js guards ---
const app = read('src/app.js');
for (const needle of [
  'SCHEMA_VERSION',
  'VALID_DONE_IDS',
  'AUDIO_KEYS',
  'AUDIO_KEY_RE',
  'isSafeAudioKey',
  'resolveAudioSrc',
  'isPlainObject',
  'normalizeTab',
  'normalizeSongId',
  'normalizeTimbre',
  'normalizeRhymeRate',
  'schemaVersion',
]) {
  if (!app.includes(needle)) errors.push(`app.js missing guard token: ${needle}`);
}
// must not build audio path from raw key without guard
if (/new Audio\(\`\.\/assets\/audio\/\$\{key\}\.mp3/.test(app)) {
  errors.push('app.js builds Audio src from raw key without allowlist guard');
}
if (!/resolveAudioSrc\(key\)/.test(app)) {
  errors.push('app.js does not route audio playback through resolveAudioSrc(key)');
}
// localStorage schema validation signals
for (const needle of ['localStorage.getItem', 'JSON.parse', 'normalizeTab', 'normalizeSongId', 'normalizeTimbre', 'normalizeRhymeRate']) {
  if (!app.includes(needle)) errors.push(`app.js missing storage/validation token: ${needle}`);
}

// --- data.js audio ids -> actual files ---
const data = read('src/data.js');
const rhymeIds = [...data.matchAll(/id:\s*'([a-z0-9-]+)'[\s\S]*?title:/g)].map((m) => m[1]);
const yogaIds = [...data.matchAll(/id:\s*'(td-[a-z0-9-]+)'/g)].map((m) => m[1]);

const seen = new Set();
function uniq(arr) { return arr.filter((x) => (seen.has(x) ? false : (seen.add(x), true))); }
const uniqRhymes = uniq(rhymeIds);
const uniqYoga = uniq([...new Set(yogaIds)]); // reset not needed; yoga ids distinct prefix

// More reliable: parse blocks by looking for the two export arrays.
function extractIds(blockName, prefix = '') {
  const re = new RegExp(`export const ${blockName} = \\[([\\s\\S]*?)\\];`);
  const m = data.match(re);
  if (!m) return [];
  const ids = [...m[1].matchAll(/id:\s*'([^']+)'/g)].map((x) => x[1]);
  return ids.filter((id) => (prefix ? id.startsWith(prefix) : true));
}
const folkIds = extractIds('FOLK_RHYMES');
const poseIds = extractIds('YOGA_POSES');
if (folkIds.length === 0) errors.push('data.js: no FOLK_RHYMES ids found');
if (poseIds.length === 0) errors.push('data.js: no YOGA_POSES ids found');

const expectedAudio = [
  ...folkIds.map((id) => `assets/audio/rhyme-${id}.mp3`),
  ...poseIds.map((id) => `assets/audio/yoga-${id}.mp3`),
];
for (const rel of expectedAudio) {
  checkedRefs += 1;
  if (!exists(rel)) errors.push(`MISSING audio file: ./${rel}`);
}

// detect orphan audio files (warn only)
const audioDir = path.join(root, 'assets', 'audio');
if (fs.existsSync(audioDir)) {
  const actual = fs.readdirSync(audioDir).filter((f) => f.toLowerCase().endsWith('.mp3'));
  const expectedSet = new Set(expectedAudio.map((p) => path.basename(p)));
  for (const f of actual) {
    if (!expectedSet.has(f)) warnings.push(`ORPHAN audio file not referenced by data.js: assets/audio/${f}`);
  }
}

// --- module/script sanity ---
if (!/type="module"\s+src="\.\/src\/app\.js/.test(indexHtml)) {
  errors.push('index.html missing module script for ./src/app.js');
}

const uniqueErrors = [...new Set(errors)];
console.log(`self-check: checked ${checkedRefs} local refs`);
console.log(`self-check: rhymes=${folkIds.length} yoga=${poseIds.length} audio-files=${expectedAudio.length}`);
for (const w of [...new Set(warnings)]) console.warn(`WARN: ${w}`);
if (uniqueErrors.length) {
  console.error(`self-check: FAILED (${uniqueErrors.length})`);
  for (const e of uniqueErrors) console.error(`- ${e}`);
  process.exit(1);
}
console.log('self-check: OK');
