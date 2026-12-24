// Kiểm tra tích hợp Truyện Tranh Cổ Tích trong Siêu App: thẻ, mọi độ tuổi, tiến độ.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9341;
const BASE = process.env.HUB_BASE || 'http://127.0.0.1:5180/';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-sieu-comic-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,900', 'about:blank'], { stdio: 'ignore' });

async function waitJson(url) {
  for (let i = 0; i < 80; i++) { try { const r = await fetch(url); if (r.ok) return r.json(); } catch {} await sleep(250); }
  throw new Error('no devtools');
}

try {
  const list = await waitJson(`http://127.0.0.1:${PORT}/json/list`);
  const target = list.find((t) => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0; const pending = new Map(); const errors = [];
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params); };
  const send = (method, params = {}) => new Promise((resolve) => { const id = ++seq; pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result?.result?.value; };
  const waitFor = async (expression) => { for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await sleep(200); } throw new Error('timeout ' + expression); };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE });
  await waitFor("document.querySelectorAll('.app-card').length === 12");
  await evaluate(`localStorage.setItem('truyen-tranh-co-tich-v1', JSON.stringify({completedStoryIds:['chu-qua-thong-minh']})); true`);
  await send('Page.reload');
  await waitFor("document.querySelectorAll('.app-card').length === 12");
  await sleep(500);
  const comic = await evaluate(`(() => {
    const card = [...document.querySelectorAll('.app-card')].find(c => c.querySelector('h2')?.textContent.includes('Truyện Tranh Cổ Tích'));
    if (!card) return null;
    return { badge: card.querySelector('.pill')?.textContent, age: [...card.querySelectorAll('.pill')].map(p=>p.textContent).join(' | '), progress: card.querySelector('.app-progress-row')?.textContent?.replace(/\\s+/g,' ').trim(), launch: card.querySelector('.btn-launch')?.textContent };
  })()`);
  console.log('comic card:', JSON.stringify(comic));
  const counts = {};
  for (const age of ['0-3', '3-5', '6-8', '8-11']) {
    await evaluate(`document.querySelector('.filter-pill[data-age="${age}"]').click(); true`);
    await sleep(300);
    counts[age] = await evaluate("[...document.querySelectorAll('.app-card h2')].filter(h => h.textContent.includes('Truyện Tranh Cổ Tích')).length");
  }
  console.log('visible in age filters:', JSON.stringify(counts));
  console.log('console errors:', errors.length);
  ws.close();
} finally {
  try { edge.kill(); } catch {}
  await sleep(300);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
