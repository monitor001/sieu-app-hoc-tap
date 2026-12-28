// Kiểm thử tích hợp APP Tô màu trong Siêu App (Edge headless + CDP).
// Chạy: node tests/to-mau-integration.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, '..');
const EDGE = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 5180;
const CDP_PORT = 9223;
const BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const IS_LOCAL = !process.env.BASE_URL;
const SHOTS = path.join(APP_DIR, 'docs');
fs.mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
  }
  async open() {
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(msg.error.message));
          else p.resolve(msg.result);
        }
      } else if (msg.method) {
        const hs = this.handlers.get(msg.method) || [];
        for (const h of hs) h(msg.params);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, handler) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(handler);
  }
  close() {
    try { this.ws.close(); } catch (e) { /* ignore */ }
  }
}

async function waitHttp(url, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const r = await fetch(url);
      if (r.ok) return true;
    } catch (e) { /* retry */ }
    await sleep(200);
  }
  throw new Error('Timeout waiting for ' + url);
}

async function main() {
  let server = null;
  if (IS_LOCAL) {
    try {
      await waitHttp(BASE + '/', 1500);
    } catch (e) {
      server = spawn(process.execPath, ['serve.mjs'], { cwd: APP_DIR, stdio: 'ignore' });
      await waitHttp(BASE + '/');
    }
  } else {
    await waitHttp(BASE + '/');
  }

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'edgeprof-sieu-'));
  const edge = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${CDP_PORT}`, '--window-size=1280,900',
    'about:blank',
  ], { stdio: 'ignore' });

  let cdp;
  const consoleErrors = [];
  const results = [];
  try {
    await waitHttp(`http://127.0.0.1:${CDP_PORT}/json/version`);
    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json();
    const pageTarget = targets.find((t) => t.type === 'page');
    if (!pageTarget) throw new Error('No page target');
    cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.open();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    cdp.on('Runtime.exceptionThrown', (p) => {
      consoleErrors.push('EXCEPTION: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text));
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') consoleErrors.push('CONSOLE: ' + p.args.map((a) => a.value || a.description || '').join(' '));
    });

    async function evalJS(expression) {
      const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) {
        throw new Error('JS exception: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      }
      return r.result.value;
    }
    async function waitFor(fn, timeout = 10000, interval = 150) {
      const start = Date.now();
      while (Date.now() - start < timeout) {
        if (await fn()) return true;
        await sleep(interval);
      }
      throw new Error('Timeout in waitFor');
    }
    async function test(name, fn) {
      try {
        const detail = await fn();
        results.push({ name, ok: true, detail: detail || '' });
        console.log('PASS', name, detail || '');
      } catch (e) {
        results.push({ name, ok: false, detail: e.message });
        console.log('FAIL', name, '-', e.message);
      }
    }

    const loaded = new Promise((resolve) => cdp.on('Page.loadEventFired', resolve));
    await cdp.send('Page.navigate', { url: BASE + '/' });
    await loaded;
    await waitFor(() => evalJS(`document.readyState === 'complete' && document.querySelectorAll('.app-card').length >= 13`));

    await test('sieu-app-has-to-mau-card', async () => {
      const r = await evalJS(`(() => {
        const btn = document.querySelector('[data-launch="to-mau"]');
        const card = btn ? btn.closest('.app-card') : null;
        return { hasBtn: !!btn, text: card ? card.textContent : '' };
      })()`);
      if (!r.hasBtn) throw new Error('missing launch button');
      if (!r.text.includes('APP Tô màu')) throw new Error('card text missing APP Tô màu');
      return 'card present';
    });

    await test('open-to-mau-in-workspace', async () => {
      await evalJS(`document.querySelector('[data-launch="to-mau"]').click()`);
      await waitFor(() => evalJS(`!document.getElementById('workspaceOverlay').hidden && document.getElementById('wsFrame').src.includes('to-mau')`));
      await waitFor(() => evalJS(`(() => {
        const f = document.getElementById('wsFrame');
        try {
          return f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.querySelectorAll('.page-card').length === 101;
        } catch (e) { return false; }
      })()`));
      const r = await evalJS(`(() => {
        const f = document.getElementById('wsFrame');
        return {
          src: f.src,
          title: f.contentDocument.title,
          cards: f.contentDocument.querySelectorAll('.page-card').length,
          overlayHidden: document.getElementById('workspaceOverlay').hidden,
        };
      })()`);
      if (r.overlayHidden) throw new Error('workspace overlay hidden');
      if (!r.title.includes('APP Tô màu')) throw new Error('iframe title=' + r.title);
      if (r.cards !== 101) throw new Error('iframe cards=' + r.cards);
      return `${r.title} (${r.cards} cards)`;
    });

    await test('no-console-errors', async () => {
      if (consoleErrors.length) throw new Error(consoleErrors.slice(0, 3).join(' | '));
      return '0 errors';
    });

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, 'sieu-app-to-mau-workspace.png'), Buffer.from(shot.data, 'base64'));
  } finally {
    try { cdp && cdp.close(); } catch (e) { /* ignore */ }
    try { edge.kill(); } catch (e) { /* ignore */ }
    try { if (server) server.kill(); } catch (e) { /* ignore */ }
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n=== ${results.length - failed.length}/${results.length} passed ===`);
  if (failed.length) {
    console.log('FAILED:', failed.map((f) => f.name).join(', '));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error('Integration test harness error:', e);
  process.exitCode = 1;
});
