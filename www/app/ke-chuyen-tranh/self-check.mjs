import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => fs.readFileSync(path.join(__dirname, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(__dirname, rel));

const issues = [];
const warn = (msg) => issues.push({ level: 'WARN', msg });
const fail = (msg) => issues.push({ level: 'FAIL', msg });

const storiesMod = await import(new URL('./src/stories.js', import.meta.url));
const hotspotMod = await import(new URL('./src/hotspot-audio.js', import.meta.url));
const stories = storiesMod.PICTURE_STORIES;
const hotspotAudioKeys = hotspotMod.HOTSPOT_AUDIO_KEYS;

if (!Array.isArray(stories) || stories.length === 0) fail('PICTURE_STORIES missing/empty');

const seenIds = new Set();
for (const story of stories || []) {
  const id = story?.id;
  if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) { fail(`invalid story id: ${String(id)}`); continue; }
  if (seenIds.has(id)) fail(`duplicate story id: ${id}`);
  seenIds.add(id);
  if (!Array.isArray(story.frames) || story.frames.length !== 4) fail(`${id}: frames must be 4`);
  (story.frames || []).forEach((frame, i) => {
    for (const key of ['caption', 'prompt']) {
      if (typeof frame?.[key] !== 'string' || !frame[key].trim()) fail(`${id} frame ${i}: missing ${key}`);
    }
    if (!Array.isArray(frame?.vocab)) fail(`${id} frame ${i}: vocab must be array`);
    const audioKey = `${id}-f${i}`;
    if (!exists(`assets/audio/${audioKey}.mp3`)) fail(`${id} frame ${i}: missing audio ${audioKey}.mp3`);
  });
}

// hotspot map -> files
for (const [hint, key] of Object.entries(hotspotAudioKeys || {})) {
  if (typeof hint !== 'string' || !hint.trim()) fail('hotspot map has empty hint key');
  if (typeof key !== 'string' || !/^[a-z0-9._-]+$/i.test(key)) fail(`hotspot key invalid for hint: ${hint}`);
  if (!exists(`assets/audio/${key}.mp3`)) fail(`hotspot audio missing: ${key}.mp3 (${hint})`);
}

// hints used in illustrations must be mapped
const illustrations = read('src/illustrations.js');
const literalHintMatches = [...illustrations.matchAll(/data-hint="([^"$`]+)"/g)].map((m) => m[1]);
const uniqueLiteralHints = [...new Set(literalHintMatches)];
for (const hint of uniqueLiteralHints) {
  if (hint.includes('${') || hint === '...') continue; // dynamic template / decorative placeholder
  if (!Object.prototype.hasOwnProperty.call(hotspotAudioKeys, hint)) {
    fail(`illustrations hint missing in HOTSPOT_AUDIO_KEYS: ${hint}`);
  }
}

// Every mapped hint should appear somewhere in illustrations source (literal or arg/default).
for (const hint of Object.keys(hotspotAudioKeys || {})) {
  if (!illustrations.includes(hint)) {
    warn(`mapped hint not found in illustrations source: ${hint}`);
  }
}

// special audio refs
for (const key of ['order-win']) {
  if (!exists(`assets/audio/${key}.mp3`)) fail(`missing special audio: ${key}.mp3`);
}

// index CSP / security markers
const html = read('index.html');
if (!/Content-Security-Policy/i.test(html)) fail('index.html missing CSP meta');
if (!/default-src\s+'self'/i.test(html)) fail("index.html CSP missing default-src 'self'");
if (!/script-src\s+'self'/i.test(html)) fail("index.html CSP missing script-src 'self'");
if (!/object-src\s+'none'/i.test(html)) warn("index.html CSP missing object-src 'none'");
if (!/base-uri\s+'self'/i.test(html)) warn("index.html CSP missing base-uri 'self'");
if (!/frame-ancestors/i.test(html)) warn('index.html CSP has no frame-ancestors (meta CSP cannot enforce it; acceptable)');
const htmlNoMeta = html.replace(/<meta[^>]+>/gi, '');
if (/\son\w+\s*=/i.test(htmlNoMeta)) warn('index.html contains inline event handler attribute');

// app/audio guards
const app = read('src/app.js');
const audio = read('src/audio.js');
for (const [name, src, needle] of [
  ['app.js', app, 'escapeHTML'],
  ['app.js', app, 'normalizeProgress'],
  ['app.js', app, 'MAX_STORED_PROGRESS_BYTES'],
  ['app.js', app, 'safeText'],
  ['app.js', app, 'JSON.parse'],
  ['app.js', app, 'localStorage'],
  ['audio.js', audio, 'sanitizeAudioKey'],
  ['audio.js', audio, 'revokeObjectURL'],
  ['audio.js', audio, 'dispose'],
  ['audio.js', audio, 'clearAllRecordings'],
]) {
  if (!src.includes(needle)) fail(`${name} missing guard marker: ${needle}`);
}

const fails = issues.filter((i) => i.level === 'FAIL');
const warns = issues.filter((i) => i.level === 'WARN');
if (issues.length) {
  console.error(`self-check: ${fails.length} fail, ${warns.length} warn`);
  for (const i of issues) console.error(`- ${i.level}: ${i.msg}`);
  process.exit(fails.length ? 1 : 0);
}
console.log(`self-check: OK (${stories.length} stories, ${uniqueLiteralHints.length} literal data-hints, ${Object.keys(hotspotAudioKeys).length} mapped audio hints)`);
