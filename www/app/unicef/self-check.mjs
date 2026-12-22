import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.join(root, 'index.html');

function readText(p) {
  return fs.readFileSync(p, 'utf8');
}

function existsRel(ref) {
  const clean = ref.replace(/^[.][/\\]/, '').split('?')[0].split('#')[0];
  const full = path.join(root, clean);
  return { ref, clean, full, ok: fs.existsSync(full) };
}

function collectRefs(text) {
  const refs = new Set();
  // HTML/JS/CSS static local refs
  const re = /(?:src|href)=["'](\.\/[^"']+)["']|["'`](\.\/(?:assets|audio|illustrations|favicon)[^"'`\s)]+)["'`]/g;
  let m;
  while ((m = re.exec(text))) {
    const v = m[1] || m[2];
    if (v) refs.add(v);
  }
  return refs;
}

function collectAudioNames(text) {
  const names = new Set();
  const re = /\b(bai-[a-z0-9-]+)\b/g;
  let m;
  while ((m = re.exec(text))) names.add(m[1]);
  return names;
}

const errors = [];
const notes = [];

if (!fs.existsSync(indexPath)) {
  console.error('FAIL: index.html not found');
  process.exit(1);
}

const indexHtml = readText(indexPath);

// QA checks for this scope
if (!/name=["']referrer["']/i.test(indexHtml)) errors.push('index.html missing referrer meta');
else notes.push('referrer meta: OK');
if (!/http-equiv=["']Content-Security-Policy["']/i.test(indexHtml)) errors.push('index.html missing CSP meta');
else notes.push('CSP meta: OK');
if (!/fonts\.googleapis\.com/i.test(indexHtml) || !/fonts\.gstatic\.com/i.test(indexHtml)) {
  notes.push('google fonts links: not detected (check if intended)');
} else {
  notes.push('google fonts links: present');
  const csp = indexHtml.match(/Content-Security-Policy"[\s\S]*?content="([\s\S]*?)"/i)?.[1] || '';
  if (!csp.includes('fonts.googleapis.com')) errors.push('CSP missing fonts.googleapis.com for styles');
  if (!csp.includes('fonts.gstatic.com')) errors.push('CSP missing fonts.gstatic.com for fonts');
  if (csp.includes('fonts.googleapis.com') && csp.includes('fonts.gstatic.com')) notes.push('CSP allows Google Fonts: OK');
}

// Referenced files from index.html
const refs = collectRefs(indexHtml);
for (const ref of refs) {
  const r = existsRel(ref);
  if (!r.ok) errors.push(`Missing referenced file: ${ref}`);
  else notes.push(`exists: ${ref}`);
}

// Scan built assets for local refs and dynamic audio names
const assetsDir = path.join(root, 'assets');
const assetFiles = fs.existsSync(assetsDir)
  ? fs.readdirSync(assetsDir).filter((f) => /\.(js|css)$/i.test(f)).map((f) => path.join(assetsDir, f))
  : [];

for (const file of assetFiles) {
  const text = readText(file);
  for (const ref of collectRefs(text)) {
    const r = existsRel(ref);
    if (!r.ok) errors.push(`Missing referenced file (${path.basename(file)}): ${ref}`);
  }
  // dynamic audio/story/${n}.mp3 pattern
  if (text.includes('./audio/story/') || text.includes('audio/story/')) {
    const names = collectAudioNames(text);
    if (names.size === 0) {
      notes.push(`audio/story referenced in ${path.basename(file)} but no bai-* names parsed (manual check)`);
    } else {
      for (const name of names) {
        const ref = `./audio/story/${name}.mp3`;
        const r = existsRel(ref);
        if (!r.ok) errors.push(`Missing referenced audio (${path.basename(file)}): ${ref}`);
        else notes.push(`exists: ${ref}`);
      }
    }
  }
}

// Also ensure every on-disk illustration/audio/asset file is accounted for? (sanity)
function listRel(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map((f) => path.join(dir, f));
}
for (const f of listRel(path.join(root, 'illustrations'))) {
  const rel = './' + path.relative(root, f).replace(/\\/g, '/');
  // not an error if unreferenced, but warn; core goal is referenced exists
}
for (const f of listRel(path.join(root, 'audio', 'story'))) {
  // existence is good; reference checked above via names
}

console.log('UNICEF self-check');
console.log('Root:', root);
console.log('Checked refs:', refs.size, '| asset files scanned:', assetFiles.length);
for (const n of notes.filter((n) => n.startsWith('referrer') || n.startsWith('CSP') || n.startsWith('google') || n.startsWith('exists: ./assets') || n.startsWith('exists: ./favicon'))) {
  console.log('- ' + n);
}
// Print audio/illustration existence summary compactly
const audioNames = [];
for (const file of assetFiles) {
  const text = readText(file);
  if (text.includes('audio/story/')) {
    for (const name of collectAudioNames(text)) audioNames.push(name);
  }
}
if (audioNames.length) console.log(`- audio refs resolved: ${audioNames.length} (${audioNames[0]} ... ${audioNames[audioNames.length-1]})`);

if (errors.length) {
  console.error('\nFAILED');
  for (const e of errors) console.error('- ' + e);
  process.exit(1);
}
console.log('\nPASS: referenced files exist; CSP/referrer present.');