#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  VI_ALPHABET,
  TONE_FAMILIES,
  DIGRAPHS,
  SIMPLE_RHYMES,
  BUILD_EXERCISES,
  FILL_EXERCISES,
} from './src/data.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const errors = [];
const warnings = [];

function ok(cond, msg) {
  if (!cond) errors.push(msg);
}

function warn(cond, msg) {
  if (!cond) warnings.push(msg);
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function isSafeKey(key) {
  return typeof key === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) && !key.includes('..');
}

// Core files
for (const rel of [
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'icon.svg',
  'src/app.js',
  'src/data.js',
  'serve.mjs',
]) {
  ok(exists(rel), `Missing required file: ${rel}`);
}

// index.html checks
const html = exists('index.html') ? read('index.html') : '';
ok(html.includes('Content-Security-Policy'), 'index.html missing CSP meta');
ok(html.includes("default-src 'self'"), 'index.html CSP missing default-src \'self\'');
ok(/script-src\s+'self'/.test(html), 'index.html CSP missing script-src \'self\'');
ok(!/__proto__|javascript:\s*|<script[^>]*src=["']https?:/i.test(html), 'index.html contains suspicious script/URL pattern');
ok(html.includes('type="module"') && html.includes('src="./src/app.js'), 'index.html missing module entry for ./src/app.js');

// Static refs from index/manifest
for (const rel of ['styles.css', 'icon.svg', 'manifest.webmanifest', 'src/app.js']) {
  ok(exists(rel), `Referenced asset missing: ${rel}`);
}

// Manifest icon
try {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  ok(icons.length > 0, 'manifest.webmanifest has no icons');
  for (const icon of icons) {
    const src = String(icon?.src || '').replace(/^\.\//, '');
    if (src) ok(exists(src), `Manifest icon missing: ${src}`);
  }
} catch (e) {
  errors.push(`manifest.webmanifest invalid JSON: ${e.message}`);
}

// Data integrity + audio refs
const seenAudioKeys = new Set();
function collectAudioKey(key, ctx) {
  ok(isSafeKey(key), `Unsafe audio key in ${ctx}: ${String(key)}`);
  if (typeof key !== 'string') return;
  if (seenAudioKeys.has(key)) return;
  seenAudioKeys.add(key);
  const rel = `assets/audio/${key}.mp3`;
  ok(exists(rel), `Missing audio asset: ${rel} (${ctx})`);
}

ok(Array.isArray(VI_ALPHABET) && VI_ALPHABET.length === 29, `VI_ALPHABET must have 29 items (got ${VI_ALPHABET?.length})`);
const letterKeys = new Set();
for (const item of VI_ALPHABET || []) {
  const k = item?.key;
  ok(isSafeKey(k), `Invalid letter key: ${String(k)}`);
  ok(!letterKeys.has(k), `Duplicate letter key: ${String(k)}`);
  letterKeys.add(k);
  collectAudioKey(`let-${k}`, `VI_ALPHABET:${k}`);
  ok(typeof item?.upper === 'string' && item.upper.length > 0, `Missing upper for letter ${String(k)}`);
  ok(typeof item?.lower === 'string' && item.lower.length > 0, `Missing lower for letter ${String(k)}`);
}

function checkItems(list, name) {
  ok(Array.isArray(list) && list.length > 0, `${name} is empty or invalid`);
  const seen = new Set();
  for (const it of list || []) {
    const key = it?.key;
    ok(isSafeKey(key), `Invalid key in ${name}: ${String(key)}`);
    ok(!seen.has(key), `Duplicate key in ${name}: ${String(key)}`);
    seen.add(key);
    collectAudioKey(key, name);
    ok(typeof it?.tts === 'string' && it.tts.trim().length > 0, `Missing tts in ${name}:${String(key)}`);
  }
}

const toneItems = (TONE_FAMILIES || []).flatMap((f) => Array.isArray(f?.items) ? f.items : []);
checkItems(toneItems, 'TONE_FAMILIES.items');
checkItems(DIGRAPHS, 'DIGRAPHS');
checkItems(SIMPLE_RHYMES, 'SIMPLE_RHYMES');

for (const ex of BUILD_EXERCISES || []) {
  collectAudioKey(ex?.audioKey, 'BUILD_EXERCISES');
  ok(typeof ex?.result === 'string' && ex.result.length > 0, 'BUILD_EXERCISES item missing result');
}
for (const ex of FILL_EXERCISES || []) {
  collectAudioKey(ex?.audioKey, 'FILL_EXERCISES');
  ok(typeof ex?.answer === 'string' && ex.answer.length > 0, 'FILL_EXERCISES item missing answer');
}

// Praise SFX/voice
collectAudioKey('praise-ok', 'praise');
collectAudioKey('praise-try', 'praise');

// Guard check: app.js should reference safe audio key guard
const app = exists('src/app.js') ? read('src/app.js') : '';
ok(app.includes('safeAudioKey'), 'src/app.js missing safeAudioKey guard');
ok(app.includes('VALID_AUDIO_KEYS'), 'src/app.js missing VALID_AUDIO_KEYS allowlist');
ok(app.includes('VALID_LETTER_KEYS'), 'src/app.js missing VALID_LETTER_KEYS guard');
ok(app.includes('localStorage'), 'src/app.js missing localStorage handling');
ok(/schema|Array\.isArray|VALID_LETTER_KEYS/.test(app), 'src/app.js missing localStorage schema validation markers');

// No obvious remote audio/fetch
warn(!/https?:\/\/|fetch\(|XMLHttpRequest/.test(app), 'src/app.js contains network/fetch pattern (review if intended)');

console.log(`Self-check: ${errors.length} error(s), ${warnings.length} warning(s).`);
for (const w of warnings) console.log(`WARN: ${w}`);
for (const e of errors) console.log(`ERROR: ${e}`);
if (errors.length > 0) process.exit(1);
console.log('OK: assets refs and guards look good.');
