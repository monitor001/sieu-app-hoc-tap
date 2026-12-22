import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.join(root, 'index.html');

function readText(p) {
  return fs.readFileSync(p, 'utf8');
}

function existsRel(ref) {
  const clean = ref.replace(/^[.][/\\]/, '').split(/[?#]/)[0];
  return { ref, clean, ok: fs.existsSync(path.join(root, clean)) };
}

function collectStaticRefs(text) {
  const refs = new Set();
  const re = /(?:src|href)=["'](\.\/[^"']+)["']|["'`](\.\/(?:assets|audio|illustrations|favicon)[^"'`\s)]+)["'`]/g;
  let m;
  while ((m = re.exec(text))) {
    const v = m[1] || m[2];
    if (!v) continue;
    if (v.includes('${')) continue; // dynamic template, resolved separately
    refs.add(v);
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

if (!/name=["']referrer["']\s+content=["']strict-origin-when-cross-origin["']/i.test(indexHtml)) {
  errors.push('index.html missing/invalid referrer policy (expected strict-origin-when-cross-origin)');
} else {
  notes.push('referrer policy: strict-origin-when-cross-origin');
}

const cspMatch = indexHtml.match(/http-equiv=["']Content-Security-Policy["'][\s\S]*?content="([\s\S]*?)"/i);
if (!cspMatch) {
  errors.push('index.html missing Content-Security-Policy meta');
} else {
  const csp = cspMatch[1];
  notes.push('CSP meta: present');
  const required = ["default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self'", "media-src 'self'"];
  for (const token of required) {
    if (!csp.includes(token)) errors.push(`CSP missing directive/token: ${token}`);
  }
  const usesGoogleFonts = /fonts\.googleapis\.com/i.test(indexHtml) || /fonts\.gstatic\.com/i.test(indexHtml);
  if (usesGoogleFonts) {
    if (!csp.includes('https://fonts.googleapis.com')) errors.push('CSP missing https://fonts.googleapis.com (Google Fonts CSS)');
    if (!csp.includes('https://fonts.gstatic.com')) errors.push('CSP missing https://fonts.gstatic.com (Google Fonts files)');
    if (csp.includes('https://fonts.googleapis.com') && csp.includes('https://fonts.gstatic.com')) {
      notes.push('CSP allows Google Fonts domains');
    }
  } else {
    notes.push('Google Fonts not referenced; font-domain CSP not required');
  }
}

const refs = collectStaticRefs(indexHtml);
for (const ref of refs) {
  const r = existsRel(ref);
  if (!r.ok) errors.push(`Missing referenced file from index.html: ${ref}`);
}

const assetsDir = path.join(root, 'assets');
const assetFiles = fs.existsSync(assetsDir)
  ? fs.readdirSync(assetsDir).filter((f) => /\.(js|css)$/i.test(f)).map((f) => path.join(assetsDir, f))
  : [];

const resolvedAudio = new Set();
for (const file of assetFiles) {
  const text = readText(file);
  for (const ref of collectStaticRefs(text)) {
    const r = existsRel(ref);
    if (!r.ok) errors.push(`Missing referenced file from ${path.basename(file)}: ${ref}`);
  }
  if (text.includes('audio/story/')) {
    for (const name of collectAudioNames(text)) {
      const ref = `./audio/story/${name}.mp3`;
      resolvedAudio.add(ref);
      const r = existsRel(ref);
      if (!r.ok) errors.push(`Missing referenced audio from ${path.basename(file)}: ${ref}`);
    }
  }
}

// Sanity: index should reference existing built assets
for (const must of ['./assets', './favicon.svg']) {
  // no-op placeholder; actual checks above
}

console.log('UNICEF self-check');
console.log(`Root: ${root}`);
console.log(`Index refs checked: ${refs.size}`);
console.log(`Asset files scanned: ${assetFiles.length}`);
for (const n of notes) console.log(`- ${n}`);
if (resolvedAudio.size) {
  const arr = [...resolvedAudio].sort();
  console.log(`- audio/story refs resolved: ${arr.length} (${path.basename(arr[0])} .. ${path.basename(arr[arr.length - 1])})`);
}

if (errors.length) {
  console.error('\nFAILED');
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}

console.log('\nPASS');