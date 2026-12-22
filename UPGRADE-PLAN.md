# Kế hoạch nâng cấp toàn diện — Siêu App Học Tập

> Sinh từ audit 55 subagent (11 dự án x 5 góc: kiến trúc, UX/A11y, hiệu năng/offline, bảo mật/privacy, sản phẩm).
> Mục tiêu: nâng từ "launcher + app rời" lên nền tảng học tập gia đình local-first, offline, dễ mở rộng.

## 0. Trạng thái hiện tại (đo nhanh)

| Dự án | Quy mô | Manifest/SW | Vấn đề nóng |
|---|---:|---|---|
| Hub sieu-app-hoc-tap | ~414 MB cả www (shell ~65 KB) | Có/Không (web tự xóa SW) | Tiến độ cross-origin đứt, lệch 45/85/275, import backup ghi đè toàn bộ localStorage, innerHTML+iframe same-origin+CSP thiếu |
| e-gau | 11.4 MB / 558 file | Có/Có | Mojibake UI, chưa lưu bài dở/lần thử, a11y radio/focus, version SW lệch |
| e-gau-an-toan | 344 MB / 4401 file | Không/Không | Nặng nhất (PNG 248MB + MP3 92MB + _stale_* ~105MB), không SW/manifest, không lưu tiến độ, test lệch 100/500 |
| e-mit | 21.1 MB / 911 file | Có/Có | God-module ui.js, chưa log câu sai/ôn lại, SW Range/cache version drift, dead code series.js |
| rt-kids | 1.4 MB / 65 file | Không/Không | index.html ~942KB monolith, không gallery lưu tác phẩm, thiếu reduced-motion/focus-visible đồng đều |
| star-catch | 6.0 MB / 579 file | Không/Không | 22 game monolith copy-paste, mojibake, mute semantics lệch, không contract tiến độ, TTS bridge monkey-patch global |
| ke-chuyen-ngu | 19.8 MB / 435 file | Có/Không | 85 truyện nhưng manifest/README lệch 45, không SW, không resume trang, thiếu mixer narration/ambient |
| ke-chuyen-tranh | 3.3 MB / 200 file | Có/Không | Không SW, ghi âm chỉ RAM (mất khi reload), hotspot SVG không keyboard-accessible, render SVG eager |
| m-nhac-van-dong | 0.97 MB / 29 file | Có/Không | Không SW thực, timer/yoga lifecycle lệch, chưa tính tiến độ đàn, không mute/volume UI |
| chu-cai-tieng-viet | 0.99 MB / 94 file | Có/Không | Mojibake blocker, không SW, quiz audio-fail im lặng, a11y tab/panel yếu |
| unicef | 4.35 MB / 30 file | Không/Không | Chỉ có bundle minified (không source), phụ thuộc Google Fonts, localStorage schema nông |

## 1. Nguyên tắc nâng cấp

- **Local-first/offline-first**: không phụ thuộc mạng cho tính năng học chính.
- **Không mất dữ liệu bé**: mọi thay đổi storage có schemaVersion + migration + backup.
- **An toàn mặc định**: CSP, no third-party telemetry, allowlist import, escape DOM.
- **Nhỏ nhưng chạy được**: ưu tiên cắt rác bundle và chuẩn hóa contract trước khi thêm tính năng lớn.
- **Một nguồn sự thật**: registry quyết định metadata app, tổng mục, adapter tiến độ, route.

## 2. P0 — Chặn rủi ro (tuần 1)

### P0.1 Hub: contract tiến độ + catalog
- [ ] Refactor src/apps-registry.js thành source of truth: id, totalItems, storage keys, progress adapter, age, category, local/pages path.
- [ ] Refactor src/progress.js: bỏ hardcode; đọc theo adapter; sửa bedtime 45→85; sửa tổng động.
- [ ] Sửa UI index.html/src/app.js: bỏ "275" hardcode, sửa text 5→10 nhất quán, trạng thái loading/empty/error chuẩn.
- [ ] Thêm bridge postMessage cho iframe cross-origin: SIEU_APP_PROGRESS_REQUEST/RESPONSE; fallback localStorage same-origin.
- [ ] Lưu ecentApp, lastOpenedAt, esume thống nhất.

### P0.2 Backup/import an toàn
- [ ] exportAllDataSnapshot(): thêm schemaVersion, exportedAt, ppVersion, danh sách key được xuất.
- [ ] importAllDataSnapshot(): validate schema, chỉ nhận key allowlist/prefix (sieu-app-*, key app đã đăng ký), giới hạn kích thước, preview trước khi ghi.
- [ ] Chế độ import: eplace (chỉ key hệ sinh thái) hoặc merge; xác nhận UI; báo lỗi từng key.
- [ ] Không catch {} im lặng; trả kết quả có estored/skipped/errors.

### P0.3 Bảo mật nền
- [ ] Thêm CSP meta cho hub và tất cả app con (default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self' + tinh chỉnh media/img).
- [ ] serve.mjs: fix path traversal (path.relative/sep boundary), bọc decodeURIComponent try/catch, thêm X-Content-Type-Options: nosniff, Referrer-Policy: no-referrer, Cache-Control hợp lý, hỗ trợ Range cho MP3.
- [ ] Rà innerHTML: giữ escape hoặc chuyển DOM API ở điểm có dữ liệu động.
- [ ] Quyết định iframe trust boundary: nếu giữ same-origin thì audit app con; nếu sandbox thì dùng postMessage bridge.

### P0.4 Dữ liệu/encoding
- [ ] Chuẩn UTF-8 cho e-gau, e-mit, star-catch, chu-cai-tieng-viet, rt-kids (blocker học chữ).
- [ ] Script kiểm tra mojibake/encoding và key/asset tồn tại.

## 3. P1 — Nền tảng kỹ thuật (tuần 2-3)

### P1.1 Bundle size / asset
- [ ] scripts/bundle-all.mjs: loại _stale*, _backup*, *.md dev không cần, *.ndjson/jsonl/ps1/py/gitignore khỏi runtime bundle; in báo cáo size theo app.
- [ ] e-gau-an-toan: chuyển PNG→WebP/AVIF + resize; nén MP3 thoại mono 24-32kbps; xóa _stale_* (mục tiêu giảm hàng trăm MB).
- [ ] Preload N+1 scene/audio; lazy import content theo module/bài.
- [ ] Không copy file rác vào www/app/*.

### P1.2 PWA/offline chuẩn
- [ ] Mẫu SW dùng chung: versioned cache name, precache shell, runtime cache media (SWR/cache-first có limit), cleanup activate, update banner.
- [ ] Thêm SW + manifest chuẩn cho: e-gau-an-toan, rt-kids, star-catch, unicef, ke-chuyen-ngu, ke-chuyen-tranh, m-nhac-van-dong, chu-cai-tieng-viet.
- [ ] Hub web: bỏ "xóa sạch cache/SW mỗi lần mở"; chuyển sang chiến lược version + nút "Cập nhật nội dung".
- [ ] Đăng ký SW có kiểm soát (không auto reload giữa lúc học).

### P1.3 Chất lượng code
- [ ] Tách hub/src/app.js thành state/render/timer/workspace/backup/progress-ui.
- [ ] Tách e-mit/src/ui.js, m-nhac/src/app.js, rt-kids/index.html, star-catch/* theo shell/data/engine.
- [ ] Thêm 
pm run lint (tối thiểu), 
pm run check (node --check), 
pm run verify (schema/asset/smoke).
- [ ] Coi www/ là build artifact: build sinh ra, check hash src↔www.

## 4. P2 — Trải nghiệm học tập (tuần 4-6)

### P2.1 Hub phụ huynh
- [ ] Onboarding 3 bước: tên bé, tuổi, mục tiêu.
- [ ] Multi-profile (2-5 bé), tách tiến độ theo profile.
- [ ] Parental gate nhẹ cho khu Quản lý/Import/Reset.
- [ ] Dashboard tuần local: thời gian học, app dùng nhiều, kỹ năng cần ôn.
- [ ] "Tiếp tục học" theo resume thực.

### P2.2 Gamification/tiến độ chuẩn
- [ ] Mỗi app con có resume (lastLesson/lastPage/lastScene), done/total/stars, nhật ký câu sai khi phù hợp.
- [ ] star-catch: schema tiến độ 22 game; không đếm bằng regex key.
- [ ] rt-kids: gallery IndexedDB cho tác phẩm; reset dọn key con.
- [ ] ke-chuyen-tranh: lưu ghi âm IndexedDB + revoke blob URL.
- [ ] ke-chuyen-ngu: tiếp tục nghe đúng trang; mixer narration/ambient; timer "hết truyện".

### P2.3 A11y/UX trẻ em
- [ ] :focus-visible, focus trap/ESC cho modal/workspace, reduced-motion.
- [ ] Quiz: radio/radiogroup semantics, thông báo ria-live cho đúng/sai/đang tải.
- [ ] Target chạm >=44px, mobile 2 hàng cho xylophone/controls nhỏ.
- [ ] Loading/error state cho iframe/audio/offline.
- [ ] Sửa copy mojibake, thống nhất tiếng Việt.

## 5. P3 — Phát hành

- [ ] Tạo README release + privacy note (không thu thập dữ liệu, localStorage only).
- [ ] Changelog, version semver, migration notes.
- [ ] APK release signed (không debug), kiểm tra permission.
- [ ] CI: verify build + smoke + asset check + bundle size budget.
- [ ] Xuất bản GitHub: init repo, commit sạch, remote, push, tag release.

## 6. Phân công subagent (50 agent cho 10 app con)

Mỗi app con có 5 agent song song, scope không đè file:
1. **Data/State**: storage schema, progress, migration, resume.
2. **UX/A11y**: UI flow, focus, aria, mobile, copy.
3. **Perf/Offline**: SW/manifest/cache/audio/image lazyload.
4. **Security/QA**: CSP/DOM safety/input validation/self-test.
5. **Product/Polish**: tính năng thiếu, nội dung/flow, README/update registry integration.

Hub xử lý trực tiếp bởi maintainer để tránh đụng core cùng lúc.

## 7. Definition of Done

- [ ] Không còn hardcode 275/45 sai; registry là nguồn thật.
- [ ] Import backup không ghi đè key ngoài allowlist.
- [ ] Toàn bộ 10 app con có manifest + SW/caching strategy rõ ràng.
- [ ] Không còn _stale_* trong bundle phát hành.
- [ ] e-gau-an-toan giảm dung lượng đáng kể (mục tiêu < 120 MB, stretch < 80 MB).
- [ ] Không mojibake ở UI học chữ/chính.
- [ ] Hub mở được app con local/APK và nhận tiến độ chuẩn.
- [ ] Smoke test pass: mở từng app, làm 1 bài, quay hub, thấy tiến độ; reload vẫn còn.
- [ ] GitHub có source + README + release notes.
