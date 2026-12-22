import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const fail = (msg) => { console.error(`FAIL: ${msg}`); process.exitCode = 1; };
const ok = (msg) => console.log(`OK: ${msg}`);

const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const index = read('index.html');
const app = read('src/app.js');
const audio = read('src/audio.js');
const serve = read('serve.mjs');

// CSP
const cspNeedles = [
  "Content-Security-Policy",
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
];
for (const n of cspNeedles) {
  if (index.includes(n)) ok(`index.html has CSP token: ${n}`);
  else fail(`index.html missing CSP token: ${n}`);
}
if (!/http-equiv="Content-Security-Policy"/i.test(index)) fail('index.html missing CSP meta tag');

// escape/render guards
if (app.includes('function escapeHTML(')) ok('app.js defines escapeHTML');
else fail('app.js missing escapeHTML');
if (/innerHTML\s*=\s*list\s*\.map\([\s\S]*\$\{story\.title\}/.test(app) || /innerHTML\s*=\s*list\s*\.map\([\s\S]*\$\{story\.summary\}/.test(app)) {
  fail('story list still interpolates raw story fields into innerHTML');
} else {
  ok('story list does not interpolate raw title/summary directly');
}
if (app.includes('STORY_ID_SET.has(storyId)')) ok('app.js validates storyId before open/use');
else fail('app.js missing storyId validation');

// localStorage schema guard
if (app.includes('function sanitizeIdList(')) ok('app.js has sanitizeIdList');
else fail('app.js missing sanitizeIdList');
if (app.includes('typeof parsed.lastStoryId === \'string\' && STORY_ID_SET.has(parsed.lastStoryId)')) ok('app.js validates lastStoryId schema');
else fail('app.js missing lastStoryId validation');

// audio key allowlist
if (audio.includes('ALLOWED_AUDIO_KEYS')) ok('audio.js has audio key allowlist');
else fail('audio.js missing audio key allowlist');
if (audio.includes("ALLOWED_AMBIENT_SOUNDS.has(mode)")) ok('audio.js validates ambient sound mode');
else fail('audio.js missing ambient sound mode validation');
if (/new Audio\(`\.\/assets\/audio\/\$\{safeKey\}\.mp3`\)/.test(audio)) ok('audio.js uses safeKey for local audio path');
else fail('audio.js not using safeKey for local audio path');

// import stories module and verify referenced audio files
const storiesMod = await import(pathToFileURL(path.join(root, 'src/stories.js')).href);
const stories = storiesMod.BEDTIME_STORIES;
if (!Array.isArray(stories) || stories.length === 0) fail('BEDTIME_STORIES missing/empty');
else ok(`BEDTIME_STORIES loaded (${stories.length} stories)`);

const idSet = new Set();
let totalPages = 0;
let missing = 0;
for (const s of stories) {
  if (!s || typeof s !== 'object') { fail('story entry is not object'); continue; }
  if (typeof s.id !== 'string' || !s.id) { fail('story missing id'); continue; }
  if (idSet.has(s.id)) fail(`duplicate story id: ${s.id}`);
  idSet.add(s.id);
  if (!Array.isArray(s.pages) || s.pages.length === 0) { fail(`story ${s.id} missing pages`); continue; }
  totalPages += s.pages.length;
  for (let i = 0; i < s.pages.length; i++) {
    const rel = `assets/audio/${s.id}-p${i}.mp3`;
    if (!fs.existsSync(path.join(root, rel))) {
      console.error(`MISSING: ${rel}`);
      missing++;
    }
  }
}
if (missing === 0) ok(`all story audio files exist (${totalPages} files checked)`);
else fail(`${missing} missing audio files`);

// bonus sanity: serve.mjs exists and has mime for mp3
if (serve.includes("'.mp3': 'audio/mpeg'")) ok('serve.mjs serves mp3 mime');
else fail('serve.mjs missing mp3 mime');

if (process.exitCode && process.exitCode !== 0) {
  console.error('SELF-CHECK FAILED');
} else {
  console.log('SELF-CHECK PASSED');
}
