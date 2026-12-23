// Nhúng script đồng bộ tốc độ đọc âm thanh chung từ Siêu App vào tất cả 11 ứng dụng con
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PARENT_DIR = path.resolve(__dirname, '..', '..');

const SNIPPET = `<script id="sieu-app-audio-rate-sync">(function(){var K='sieu-app-audio-rate',S='sieu-app-hoc-tap-settings-v1';function getRate(){try{var r=Number(localStorage.getItem(K));if(r>=0.5&&r<=1.8)return r;var o=JSON.parse(localStorage.getItem(S)||'null');var r2=Number(o&&o.audioRate);if(r2>=0.5&&r2<=1.8)return r2;}catch(e){}return 1;}var cur=getRate();window.__sieuAppAudioRate=cur;function skipUrl(u){return /instruments\\/|\\/beat\\/|\\/sfx\\/|lullaby|music-box/i.test(String(u||''));}var OP=window.HTMLMediaElement&&HTMLMediaElement.prototype.play;if(OP){HTMLMediaElement.prototype.play=function(){try{var src=this.currentSrc||this.src||'';if(!skipUrl(src)){var r=getRate();if('preservesPitch'in this)this.preservesPitch=true;this.defaultPlaybackRate=r;this.playbackRate=r;}}catch(e){}return OP.apply(this,arguments);};}if(window.SpeechSynthesis&&SpeechSynthesis.prototype.speak){var OS=SpeechSynthesis.prototype.speak;SpeechSynthesis.prototype.speak=function(u){try{if(u&&typeof u==='object'){u.rate=getRate();}}catch(e){}return OS.apply(this,arguments);};}window.addEventListener('message',function(ev){if(ev&&ev.data&&ev.data.type==='sieu-app-audio-rate'){var r=Number(ev.data.rate);if(r>=0.5&&r<=1.8){cur=r;window.__sieuAppAudioRate=r;try{localStorage.setItem(K,String(r));}catch(e){}}}});window.addEventListener('storage',function(ev){if(!ev||ev.key===K||ev.key===S){cur=getRate();window.__sieuAppAudioRate=cur;}});})();</script>`;

const APP_FOLDERS = [
  'APP Khong hoan hao Unicef',
  'APP Be Kham Pha 3 Tuoi',
  'APP Am Nhac Va Van Dong',
  'APP Ke Chuyen Truoc Khi Ngu',
  'APP Be Gau Loi Hay',
  'APP Ke Chuyen Theo Tranh',
  'APP art-kids',
  'APP star-catch',
  'APP Be Gau An Toan',
  'APP Chu Cai Tieng Viet',
  'APP Be Mit Qua Pho',
];

const SKIP_DIRS = new Set(['.git', 'node_modules', 'android', 'dist-apk', '.tmp-audio', 'scripts']);

function collectHtmlFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) collectHtmlFiles(full, out);
    else if (e.isFile() && e.name.toLowerCase().endsWith('.html')) out.push(full);
  }
  return out;
}

let updatedCount = 0;
for (const folder of APP_FOLDERS) {
  const root = path.join(PARENT_DIR, folder);
  const htmlFiles = collectHtmlFiles(root);
  let appUpdated = 0;
  for (const file of htmlFiles) {
    let html = fs.readFileSync(file, 'utf8');
    if (!/<head[\s>]/i.test(html)) continue;
    if (html.includes('id="sieu-app-audio-rate-sync"')) {
      html = html.replace(/<script id="sieu-app-audio-rate-sync">[\s\S]*?<\/script>/, SNIPPET);
    } else {
      html = html.replace(/<head([^>]*)>/i, `<head$1>\n  ${SNIPPET}`);
    }
    fs.writeFileSync(file, html, 'utf8');
    appUpdated += 1;
    updatedCount += 1;
  }
  console.log(`${folder}: injected into ${appUpdated} HTML file(s)`);
}
console.log(`Total HTML files updated across 11 apps: ${updatedCount}`);
