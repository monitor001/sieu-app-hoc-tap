# Báo cáo kiểm tra Siêu App Học Tập + 10 app con

- Thời điểm kiểm tra: 2026-04-11
- Phạm vi: G:\sieu-app-hoc-tap (hub) + 10 app con trong www/app/
- Phương pháp: rà cấu trúc mã nguồn trực tiếp + 55 subagent audit (11 dự án x 5 góc: kiến trúc, UX/A11y, hiệu năng/offline, bảo mật/privacy, sản phẩm)

## 1. Tổng quan

| Dự án | Dung lượng | Files | Manifest/SW | Đánh giá nhanh |
|---|---:|---:|---|---|
| Hub sieu-app-hoc-tap | ~414 MB (www) | 7324 trong www | Có / Không | Shell tốt, nhưng contract tiến độ/backup/PWA/security cần vá P0 |
| e-gau | 11.4 MB | 558 | Có / Có | App hoàn thiện nhất; còn mojibake, resume, a11y |
| e-gau-an-toan | 344 MB | 4401 | Không / Không | Nội dung lớn (100 bài/500 tình huống) nhưng quá nặng, thiếu PWA/persistence |
| e-mit | 21.1 MB | 911 | Có / Có | Cấu trúc ATGT tốt; cần tách ui.js, log câu sai, SW hardening |
| rt-kids | 1.4 MB | 65 | Không / Không | 9 game hay; monolith 942KB, thiếu gallery/save chuẩn |
| star-catch | 6.0 MB | 579 | Không / Không | 22 game phủ rộng; copy-paste lớn, mojibake, chưa chuẩn tiến độ |
| ke-chuyen-ngu | 19.8 MB | 435 | Có / Không | UX bedtime tốt; chưa SW, chưa resume trang, lệch 45/85 |
| ke-chuyen-tranh | 3.3 MB | 200 | Có / Không | Tính năng kể chuyện mạnh; ghi âm RAM-only, hotspot chưa keyboard |
| m-nhac-van-dong | 0.97 MB | 29 | Có / Không | Nhẹ, hợp tuổi; thiếu SW thật, timer/volume/progress đàn |
| chu-cai-tieng-viet | 0.99 MB | 94 | Có / Không | Nội dung tốt; mojibake blocker, thiếu SW/a11y tab |
| unicef | 4.35 MB | 30 | Không / Không | Nội dung UNICEF giá trị; chỉ bundle minified, khó bảo trì |

## 2. Vấn đề P0 (phải làm trước)

1. **Tiến độ hub↔app con đứt trên web cross-origin.** pps-registry.js trả GitHub Pages URL khi không local/native, trong khi progress.js đọc localStorage cùng origin.
2. **Nguồn sự thật dữ liệu lệch.** Bedtime 45 vs 85, tổng 275 hardcode, text 5/10 app lệch giữa README/UI/progress.
3. **Backup import ghi đè toàn bộ localStorage.** importAllDataSnapshot() chưa có allowlist/schema/preview/rollback.
4. **UNICEF không có source.** Chỉ có bundle minified; mọi nâng cấp sâu đều rủi ro.
5. **Mojibake tiếng Việt** ở app học chữ/ngôn ngữ (e-gau, chu-cai-tieng-viet, e-mit, star-catch, rt-kids) là blocker UX.

## 3. Vấn đề P1

- PWA/offline không đồng nhất: chỉ e-gau, e-mit có SW.
- e-gau-an-toan chiếm 344 MB (83% bundle), có _stale_* ~105 MB không tham chiếu.
- Thiếu CSP/security headers; serve.mjs thiếu path hardening/Range; iframe same-origin không sandbox.
- Nợ kỹ thuật: không lint/test/check; www/ trùng source dễ drift; tests e-gau-an-toan lệch spec 100/500.

## 4. Vấn đề P2

- A11y: thiếu focus-visible, modal focus trap, radio semantics, reduced-motion đồng nhất, target chạm 44px.
- Sản phẩm: thiếu onboarding, multi-profile, parental gate, dashboard tuần, resume, nhật ký câu sai.
- Gamification/progress chưa chuẩn xuyên 10 app.

## 5. Cơ hội nâng cấp tốt nhất

- Chuẩn hóa **Hub Progress SDK** (postMessage + localStorage adapter + schemaVersion).
- Cắt dung lượng **be-gau-an-toan** xuống <120 MB.
- PWA hóa 8 app còn thiếu bằng mẫu SW chung.
- Tách monolith: e-mit/ui.js, rt-kids/index.html, star-catch game shell.
- Biến hub thành trung tâm phụ huynh local-first: resume, báo cáo tuần, nhiều hồ sơ.

## 6. Kết luận

Nội dung giáo dục đã đủ mạnh để gọi là "siêu app". Nút thắt chính là lớp nền tảng: **contract dữ liệu, offline/PWA, dung lượng, bảo mật, bảo trì**. Kế hoạch chi tiết nằm ở UPGRADE-PLAN.md.
