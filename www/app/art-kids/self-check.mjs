#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = __dirname;
const indexPath = path.join(root, 'index.html');
const appPath = path.join(root, 'app.js');
const gamesDir = path.join(root, 'games');

const errors = [];
const warnings = [];
const ok = (msg) => console.log('OK  - ' + msg);
const bad = (msg) => { errors.push(msg); console.error('ERR - ' + msg); };
const warn = (msg) => { warnings.push(msg); console.warn('WARN- ' + msg); };

function readText(p) {
  return fs.readFileSync(p, 'utf8');
}

function extractGameList(source) {
  // Supports "const GAMES = Object.freeze([ ... Object.freeze({...}) ... ])" and plain arrays.
  const marker = 'const GAMES';
  const start = source.indexOf(marker);
  if (start === -1) return null;
  const arrStart = source.indexOf('[', start);
  if (arrStart === -1) return null;
  let depth = 0;
  let end = -1;
  let inStr = false;
  let strCh = '';
  let escNext = false;
  for (let i = arrStart; i < source.length; i++) {
    const ch = source[i];
    if (inStr) {
      if (escNext) { escNext = false; continue; }
      if (ch === '\\') { escNext = true; continue; }
      if (ch === strCh) { inStr = false; strCh = ''; }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === String.fromCharCode(96)) { inStr = true; strCh = ch; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) { end = i; break; }
    }
  }
  if (end === -1) return null;
  const body = source.slice(arrStart, end + 1);
  const entries = [];
  const re = /Object\.freeze\(\{([\s\S]*?)\}\)/g;
  let m;
  while ((m = re.exec(body))) {
    const block = m[1] || '';
    const get = (key) => {
      const r = new RegExp(key + '\\s*:\\s*"([^"]*)"');
      const mm = block.match(r);
      return mm ? mm[1] : null;
    };
    const id = get('id');
    const file = get('file');
    if (!id && !file) continue;
    entries.push({ id, file, category: get('category'), name: get('name') });
  }
  if (entries.length > 0) return entries;
  // Fallback: plain object literals
  const re2 = /\{([\s\S]*?)\}/g;
  while ((m = re2.exec(body))) {
    const block = m[1] || '';
    const get = (key) => {
      const r = new RegExp(key + '\\s*:\\s*"([^"]*)"');
      const mm = block.match(r);
      return mm ? mm[1] : null;
    };
    const id = get('id');
    const file = get('file');
    if (!id && !file) continue;
    entries.push({ id, file, category: get('category'), name: get('name') });
  }
  return entries;
}

function checkIndexCsp(html) {
  const metaRe = /<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i;
  const m = html.match(metaRe);
  if (!m) {
    bad('index.html thi?u meta CSP (http-equiv="Content-Security-Policy").');
    return;
  }
  const csp = m[1];
  ok('index.html c? meta CSP.');
  const required = [
    ["default-src 'self'", /default-src\s+'self'/],
    ["script-src 'self'", /script-src\s+'self'/],
    ["style-src 'self'", /style-src\s+'self'/],
    ["object-src 'none'", /object-src\s+'none'/],
    ["base-uri 'self'", /base-uri\s+'self'/],
    ["form-action 'none'", /form-action\s+'none'/],
  ];
  for (const [label, rx] of required) {
    if (rx.test(csp)) ok('CSP c? ' + label + '.');
    else bad('CSP thi?u ch? th?: ' + label + '.');
  }
  if (/script-src[^;]*'unsafe-inline'/.test(csp)) bad("CSP ?ang cho ph?p script 'unsafe-inline' (kh?ng mong mu?n).");
  if (/script-src[^;]*'unsafe-eval'/.test(csp)) bad("CSP ?ang cho ph?p script 'unsafe-eval' (kh?ng mong mu?n).");
}

function checkAppSafety(app) {
  const checks = [
    ['c? h?m esc()', /function\s+esc\s*\(/],
    ['validate shape localStorage (normalizeProgress + isObj + safeParse)', /function\s+normalizeProgress\s*\(/],
    ['c? isObj() guard', /function\s+isObj\s*\(/],
    ['c? safeParse() try/catch JSON', /function\s+safeParse\s*\(/],
    ['l?c key/id game h?p l? (GAME_IDS)', /GAME_IDS/],
    ['ch?n file name kh?ng h?p l? (GAME_FILE_RE/isSafeFileName)', /GAME_FILE_RE|isSafeFileName/],
    ['l?c filter h?p l? (ALLOWED_FILTERS)', /ALLOWED_FILTERS/],
    ['sanitizeGameRecord cho d? li?u render', /function\s+sanitizeGameRecord\s*\(/],
    ['d?ng textContent thay innerHTML khi clear', /textContent\s*=\s*""/],
  ];
  for (const [label, rx] of checks) {
    if (rx.test(app)) ok('app.js ' + label + '.');
    else bad('app.js thi?u: ' + label + '.');
  }

  // ensure dynamic render escapes fields
  const renderUsesEsc =
    (/esc\(g\.name\)|esc\(safe\.name\)/.test(app)) &&
    (/esc\(g\.desc\)|esc\(safe\.desc\)/.test(app)) &&
    (/esc\(g\.categoryLabel\)|esc\(safe\.categoryLabel\)/.test(app)) &&
    (/esc\(g\.file\)|esc\(href\)|esc\(safe\.file\)/.test(app)) &&
    (/esc\(g\.color\)|esc\(safe\.color\)/.test(app)) &&
    (/esc\(g\.icon\)|esc\(safe\.icon\)/.test(app)) &&
    (/esc\(g\.id\)|esc\(safe\.id\)/.test(app));
  if (renderUsesEsc) ok('app.js escape c?c field render (name/desc/categoryLabel/file/color/icon/id).');
  else bad('app.js ch?a escape ?? field khi render card.');

  // innerHTML usage is only for static modal/card templates; flag count for visibility
  const innerHtmlCount = (app.match(/\.innerHTML\s*=/g) || []).length;
  if (innerHtmlCount <= 2) ok('app.js d?ng innerHTML c? ki?m so?t (' + innerHtmlCount + ' ch?).');
  else warn('app.js c? ' + innerHtmlCount + ' ch? g?n innerHTML, n?n r? tay.');

  // ensure localStorage parse is guarded
  if (/JSON\.parse\(raw\)/.test(app) && /try\s*\{[\s\S]*JSON\.parse\(raw\)/.test(app)) {
    ok('app.js parse localStorage trong try/catch.');
  } else {
    warn('Kh?ng x?c nh?n ???c JSON.parse localStorage ???c b?c try/catch.');
  }

  // no eval / new Function
  if (/\beval\s*\(|new\s+Function\s*\(/.test(app)) bad('app.js c? eval/new Function.');
  else ok('app.js kh?ng d?ng eval/new Function.');
}

function checkGames(app) {
  const list = extractGameList(app);
  if (!list || list.length === 0) {
    bad('Kh?ng tr?ch xu?t ???c danh s?ch GAMES t? app.js.');
    return;
  }
  ok('Tr?ch xu?t ???c ' + list.length + ' game t? app.js.');
  const ids = new Set();
  for (const g of list) {
    if (!g.id || !g.file) { bad('Game entry thi?u id/file: ' + JSON.stringify(g)); continue; }
    if (ids.has(g.id)) bad('Tr?ng id game: ' + g.id);
    ids.add(g.id);
    const p = path.join(gamesDir, g.file);
    if (fs.existsSync(p)) ok('T?n t?i games/' + g.file + ' (id=' + g.id + ').');
    else bad('Thi?u file games/' + g.file + ' (id=' + g.id + ').');
    if (!/^[a-z0-9-]+\.html$/.test(g.file)) bad('T?n file kh?ng an to?n: ' + g.file);
  }
  // Check for orphan html files in games dir
  if (fs.existsSync(gamesDir)) {
    const actual = fs.readdirSync(gamesDir).filter((f) => f.toLowerCase().endsWith('.html'));
    const declared = new Set(list.map((g) => g.file).filter(Boolean));
    for (const f of actual) {
      if (!declared.has(f)) warn('File games/' + f + ' t?n t?i nh?ng kh?ng ???c khai b?o trong GAMES.');
    }
  }
}

function main() {
  console.log('== Art Kids self-check ==');
  console.log('Root: ' + root);
  for (const p of [indexPath, appPath, gamesDir]) {
    if (!fs.existsSync(p)) {
      bad('Kh?ng t?m th?y: ' + p);
    }
  }
  if (errors.length) {
    summarize();
    process.exit(1);
  }

  const html = readText(indexPath);
  const app = readText(appPath);

  checkIndexCsp(html);
  checkAppSafety(app);
  checkGames(app);

  // Extra: index references app.js and no inline script
  if (/<script[^>]*src=["']\.\/app\.js/.test(html)) ok('index.html n?p ./app.js.');
  else bad('index.html kh?ng n?p ./app.js nh? mong ??i.');
  const inlineScript = html.match(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i);
  if (inlineScript) bad('index.html c? inline <script> (xung ??t CSP).');
  else ok('index.html kh?ng c? inline script.');

  summarize();
  process.exit(errors.length ? 1 : 0);
}

function summarize() {
  console.log('---');
  console.log('T?ng k?t: ' + (errors.length ? 'FAIL' : 'PASS') + ' | errors=' + errors.length + ' | warnings=' + warnings.length);
  if (errors.length) {
    console.log('L?i:');
    for (const e of errors) console.log(' - ' + e);
  }
  if (warnings.length) {
    console.log('C?nh b?o:');
    for (const w of warnings) console.log(' - ' + w);
  }
}

main();
