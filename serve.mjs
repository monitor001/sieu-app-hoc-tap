// Server chạy local cho Siêu App + cả 13 ứng dụng con trên cùng 1 origin (chia sẻ localStorage).
// Chạy: node serve.mjs  →  mở http://127.0.0.1:5180/
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const parentDir = path.resolve(root, '..');
const PORT = Number(process.env.PORT || 5180);

const MOUNTS = [
  ['/app/be-gau', path.join(parentDir, 'APP Be Gau Loi Hay', 'www')],
  ['/app/be-mit', path.join(parentDir, 'APP Be Mit Qua Pho', 'www')],
  ['/app/be-gau-an-toan', path.join(parentDir, 'APP Be Gau An Toan')],
  ['/app/unicef', path.join(parentDir, 'APP Khong hoan hao Unicef', 'dist')],
  ['/app/art-kids', path.join(parentDir, 'APP art-kids')],
  ['/app/to-mau', path.join(parentDir, 'APP To mau')],
  ['/app/star-catch', path.join(parentDir, 'APP star-catch')],
  ['/app/ke-chuyen-ngu', path.join(parentDir, 'APP Ke Chuyen Truoc Khi Ngu')],
  ['/app/ke-chuyen-tranh', path.join(parentDir, 'APP Ke Chuyen Theo Tranh')],
  ['/app/am-nhac-van-dong', path.join(parentDir, 'APP Am Nhac Va Van Dong')],
  ['/app/chu-cai-tieng-viet', path.join(parentDir, 'APP Chu Cai Tieng Viet')],
  ['/app/be-kham-pha-3-tuoi', path.join(parentDir, 'APP Be Kham Pha 3 Tuoi')],
  ['/app/truyen-tranh-co-tich', path.join(parentDir, 'APP Truyen Tranh Co Tich')],
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  for (const [prefix, dir] of MOUNTS) {
    if (clean === prefix || clean.startsWith(`${prefix}/`)) {
      const rel = clean.slice(prefix.length).replace(/^\/+/, '');
      const full = path.resolve(dir, rel || 'index.html');
      if (full.startsWith(dir)) return full;
      return null;
    }
  }
  const rel = clean.replace(/^\/+/, '');
  const full = path.resolve(root, rel || 'index.html');
  return full.startsWith(root) ? full : null;
}

const server = http.createServer((req, res) => {
  let filePath = resolveFile(req.url || '/');
  if (!filePath) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404).end('Not Found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Sieu App running at http://127.0.0.1:${PORT}/`);
});
