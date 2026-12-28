// Gom Siêu App + bản build tĩnh của cả 13 ứng dụng con vào www/ để đóng gói Android APK offline 100%.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const parentDir = path.resolve(root, '..');
const www = path.join(root, 'www');

const SKIP_DIRS = new Set(['.git', 'node_modules', '.tmp-audio', 'scripts', 'android', 'dist-apk', 'dist-web', 'docs', 'generated-images']);

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    throw new Error(`Thiếu thư mục nguồn: ${src}`);
  }
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(from, to);
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to);
    }
  }
}

if (fs.existsSync(www)) fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

// 1. Copy shell Siêu App
for (const file of ['index.html', 'styles.css', 'icon.svg', 'manifest.webmanifest']) {
  fs.copyFileSync(path.join(root, file), path.join(www, file));
}
copyDir(path.join(root, 'src'), path.join(www, 'src'));
if (fs.existsSync(path.join(root, 'assets'))) {
  copyDir(path.join(root, 'assets'), path.join(www, 'assets'));
}

// 2. Copy 13 ứng dụng con vào www/app/<slug>/
const targets = [
  { slug: 'be-gau', src: path.join(parentDir, 'APP Be Gau Loi Hay', 'www') },
  { slug: 'be-mit', src: path.join(parentDir, 'APP Be Mit Qua Pho', 'www') },
  { slug: 'be-gau-an-toan', src: path.join(parentDir, 'APP Be Gau An Toan') },
  { slug: 'unicef', src: path.join(parentDir, 'APP Khong hoan hao Unicef', 'dist') },
  { slug: 'art-kids', src: path.join(parentDir, 'APP art-kids') },
  { slug: 'to-mau', src: path.join(parentDir, 'APP To mau') },
  { slug: 'star-catch', src: path.join(parentDir, 'APP star-catch') },
  { slug: 'ke-chuyen-ngu', src: path.join(parentDir, 'APP Ke Chuyen Truoc Khi Ngu') },
  { slug: 'ke-chuyen-tranh', src: path.join(parentDir, 'APP Ke Chuyen Theo Tranh') },
  { slug: 'am-nhac-van-dong', src: path.join(parentDir, 'APP Am Nhac Va Van Dong') },
  { slug: 'chu-cai-tieng-viet', src: path.join(parentDir, 'APP Chu Cai Tieng Viet') },
  { slug: 'be-kham-pha-3-tuoi', src: path.join(parentDir, 'APP Be Kham Pha 3 Tuoi') },
  { slug: 'truyen-tranh-co-tich', src: path.join(parentDir, 'APP Truyen Tranh Co Tich') },
];

for (const t of targets) {
  const dest = path.join(www, 'app', t.slug);
  copyDir(t.src, dest);
  console.log(`Bundled ${t.slug} <- ${path.relative(parentDir, t.src)}`);
}

// Tính tổng dung lượng www/
function dirSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    total += entry.isDirectory() ? dirSize(p) : fs.statSync(p).size;
  }
  return total;
}
const mb = (dirSize(www) / 1048576).toFixed(1);
console.log(`www/ ready (${mb} MB total, 13 offline apps bundled)`);
