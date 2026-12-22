#!/usr/bin/env node
/**
 * Self-check: asset refs trong index.html + audio-clips.mjs ph?i l? local-relative an to?n
 * v? file ph?i t?n t?i tr?n ??a.
 * Ch?y: node tests/self-check-assets.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let errors = 0;
const warn = (msg) => { console.error('FAIL:', msg); errors += 1; };
const ok = (msg) => console.log('OK:', msg);

function isSafeLocalAssetPath(value) {
  if (typeof value !== 'string') return false;
  const s = value.trim();
  if (!s) return false;
  if (/^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|#)/.test(s)) return false;
  if (s.includes('\\') || s.includes('\0')) return false;
  if (s.startsWith('/')) return false;
  if (!(s.startsWith('./') || s.startsWith('../') || /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(s))) return false;
  if (s.includes('//')) return false;
  return true;
}

function checkRef(ref, from) {
  if (!isSafeLocalAssetPath(ref)) {
    warn(`${from}: ref kh?ng an to?n/local-relative: ${ref}`);
    return;
  }
  const clean = ref.split('?')[0].split('#')[0];
  const full = path.resolve(root, clean);
  if (!full.startsWith(root)) {
    warn(`${from}: ref tho?t root: ${ref}`);
    return;
  }
  if (!fs.existsSync(full)) {
    warn(`${from}: file kh?ng t?n t?i: ${ref} -> ${full}`);
    return;
  }
}

// 1) index.html refs
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((m) => m[1]);
for (const ref of refs) {
  if (ref.startsWith('#')) continue; // in-page anchor
  checkRef(ref, 'index.html');
}
ok(`index.html: ki?m tra ${refs.length} refs`);

// 2) CSP present
if (!/Content-Security-Policy/i.test(html)) warn('index.html: thi?u CSP meta');
else ok('index.html: c? CSP meta');
if (!/default-src\s+'self'/i.test(html)) warn('index.html: CSP thi?u default-src \'self\'');
if (/<script[^>]+src=["']https?:/i.test(html)) warn('index.html: c? script external');

// 3) audio-clips.mjs refs
const clipsPath = path.join(root, 'src', 'audio-clips.mjs');
if (fs.existsSync(clipsPath)) {
  const clipsSrc = fs.readFileSync(clipsPath, 'utf8');
  const clipRefs = [...clipsSrc.matchAll(/'([^']+\.mp3)'/g)].map((m) => m[1]);
  let bad = 0;
  for (const ref of clipRefs) {
    if (!isSafeLocalAssetPath(ref)) { warn(`audio-clips.mjs: ref kh?ng an to?n: ${ref}`); bad++; }
    else {
      const full = path.resolve(root, ref);
      if (!full.startsWith(root)) { warn(`audio-clips.mjs: tho?t root: ${ref}`); bad++; }
      else if (!fs.existsSync(full)) { warn(`audio-clips.mjs: file thi?u: ${ref}`); bad++; }
    }
  }
  ok(`audio-clips.mjs: ki?m tra ${clipRefs.length} clip refs (${bad} l?i)`);
} else {
  ok('audio-clips.mjs: kh?ng c? (b? qua)');
}

// 4) JS modules referenced from index.html exist
const moduleRefs = refs.filter((r) => r.endsWith('.mjs') || r.includes('.mjs?'));
for (const ref of moduleRefs) checkRef(ref, 'index.html module');

if (errors > 0) {
  console.error(`\nSELF-CHECK FAIL: ${errors} l?i`);
  process.exit(1);
}
console.log('\nSELF-CHECK PASS');
