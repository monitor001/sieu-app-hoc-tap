import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const failures = [];
const notes = [];

function ok(cond, msg) {
  if (!cond) failures.push(msg);
}

function extractQuotedStrings(source, anchor) {
  const idx = source.indexOf(anchor);
  if (idx < 0) return [];
  const start = source.indexOf('{', idx);
  const end = source.indexOf('};', start);
  if (start < 0 || end < 0) return [];
  const body = source.slice(start, end);
  const out = [];
  const re = /'([^']+)'\s*:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(body))) out.push([m[1], m[2]]);
  return out;
}

function extractArrayStrings(source, anchor) {
  const idx = source.indexOf(anchor);
  if (idx < 0) return [];
  const start = source.indexOf('[', idx);
  const end = source.indexOf(']', start);
  if (start < 0 || end < 0) return [];
  const body = source.slice(start, end);
  return [...body.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

// CSP
const html = read('index.html');
ok(html.includes('Content-Security-Policy'), 'index.html missing CSP meta');
ok(html.includes("default-src 'self'"), 'CSP missing default-src self');
ok(html.includes("script-src 'self'"), 'CSP missing script-src self');

// schemaVersion
const ui = read('src/ui.js');
ok(ui.includes('PROGRESS_SCHEMA_VERSION'), 'ui.js missing PROGRESS_SCHEMA_VERSION');
ok(ui.includes('schemaVersion !== PROGRESS_SCHEMA_VERSION'), 'ui.js missing schemaVersion guard');
ok(ui.includes('schemaVersion: PROGRESS_SCHEMA_VERSION'), 'ui.js missing schemaVersion write');

// local src guards
ok(ui.includes('isLocalSrc'), 'ui.js missing local src guard');
const speech = read('src/speech.js');
ok(speech.includes('isLocalAudioSrc'), 'speech.js missing local audio src guard');

// audio clips
const clipsSrc = read('src/audio-clips.js');
const clips = extractQuotedStrings(clipsSrc, 'export const AUDIO_CLIPS');
ok(clips.length > 0, 'audio-clips.js has no entries');
const seenKeys = new Set();
for (const [key, rel] of clips) {
  if (seenKeys.has(key)) failures.push(`duplicate audio key: ${key}`);
  seenKeys.add(key);
  ok(rel.startsWith('assets/audio/'), `audio key ${key} points outside assets/audio: ${rel}`);
  ok(exists(rel), `missing audio file for ${key}: ${rel}`);
}

// illustration assets
const sceneArt = read('src/scene-art.js');
const illus = extractArrayStrings(sceneArt, 'export const ILLUSTRATION_FILES');
ok(illus.length > 0, 'scene-art.js has no ILLUSTRATION_FILES');
for (const rel of illus) {
  const normalized = rel.replace(/^\.\//, '');
  ok(exists(normalized), `missing illustration: ${rel}`);
}

// index static local assets
for (const m of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)) {
  const rel = m[1].replace(/^\.\//, '').split('?')[0];
  if (rel === '') continue;
  ok(exists(rel), `missing local asset referenced by index.html: ${m[1]}`);
}

// dead code / precache hygiene
const sw = read('sw.js');
const seriesImported = /from\s+['"]\.\/series\.js['"]/.test(ui) || /from\s+['"]\.\/series\.js['"]/.test(read('src/game.js'));
if (!seriesImported) {
  notes.push('series.js has no runtime imports (dead code).');
  if (sw.includes("'./src/series.js'") || sw.includes('"./src/series.js"')) {
    failures.push('sw.js precaches dead src/series.js (remove from precache)');
  }
  const seriesSrc = read('src/series.js');
  if (!/DEAD CODE|NOT USED|KHONG DUNG/i.test(seriesSrc)) {
    notes.push('series.js is not marked as dead code in-file.');
  }
} else {
  notes.push('series.js is imported; not dead.');
}

console.log(`self-check: ${failures.length === 0 ? 'PASS' : 'FAIL'}`);
console.log(`audio keys: ${clips.length}`);
console.log(`illustrations: ${illus.length}`);
for (const n of notes) console.log(`note: ${n}`);
for (const f of failures) console.log(`FAIL: ${f}`);
process.exit(failures.length === 0 ? 0 : 1);
