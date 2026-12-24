# Siêu App Bé Học — Quản Lý & Học Tập Tổng Hợp (Web/PWA & Android APK)

Một ứng dụng duy nhất gom cả **12 ứng dụng giáo dục** trong hệ sinh thái `APP chung`, hỗ trợ chạy **Web/GitHub Pages**, **Local**, và đóng gói **Android APK offline 100%**.

## 12 ứng dụng tích hợp

1. **Bé Gấu Lời Hay** (`3–8 tuổi`) — 15 bài kỹ năng sống, 75 tình huống, giọng đọc VieNeu-TTS offline.
2. **Bé Gấu ATGT** (`6–11 tuổi`) — 25 bài An toàn giao thông lớp 1–5, 125 tình huống, giọng đọc VieNeu-TTS offline.
3. **Bé Gấu An Toàn** (`3–11 tuổi`) — 12 module, 100 bài học (500 tình huống) an toàn sinh hoạt cho mầm non & tiểu học (nước, điện, cháy bếp, té ngã, người lạ, hóc sặc, cơ thể), 500 tranh WebP & 3.503 file âm thanh MP3 offline.
4. **Không Ai Hoàn Hảo (UNICEF)** (`0–6 tuổi & Phụ huynh`) — 12 bài đồng hành, truyện đọc to VieNeu-TTS, nhật ký & cẩm nang.
5. **Nghệ Thuật Cho Bé** (`3–8 tuổi`) — 9 trò vẽ, tô màu, dán sticker, ghép tranh, chọn màu có giọng đọc VieNeu-TTS.
6. **Góc Game Vui (Star Catch)** (`3–10 tuổi`) — 22 mini-game học mà chơi (ABC, đếm số, xem giờ, phép tính...) và giải trí phản xạ.
7. **Kể Chuyện Trước Khi Ngủ** (`2–6 tuổi`) — 85 truyện ru ngủ thuộc 7 thể loại mầm non, ảnh minh họa AI theo từng trang, giọng đọc VieNeu-TTS offline, hộp nhạc ru, chế độ đèn ngủ và hẹn giờ tắt.
8. **Kể Chuyện Theo Tranh** (`3–8 tuổi`) — 20 bộ tranh tương tác thuộc 6 thể loại mầm non (80 ảnh minh họa AI), giọng đọc VieNeu-TTS offline, gợi ý tương tác theo từng tranh, ẩn chữ để bé tự kể, xếp 4 tranh và thu âm giọng bé.
9. **Âm Nhạc & Thể Dục** (`2–6 tuổi`) — Đàn cầu vồng 8 nốt, 4 nhạc cụ gõ nhịp, 30 đồng dao Việt Nam VieNeu-TTS, 9 bài tập thể dục có thẻ minh họa Bé Gấu bằng ảnh AI và 9 hoạt động Bé Tự Lập mỗi ngày.
10. **29 Chữ Cái Tiếng Việt** (`4–6 tuổi`) — 29 chữ cái chuẩn có dấu (Ă, Â, Đ, Ê, Ô, Ơ, Ư) phát âm VieNeu-TTS, tập tô nét chấm và ghép vần 5 thanh điệu.
11. **Bé Khám Phá 3 Tuổi** (`2–4 tuổi`) — 25 chủ đề tráo thẻ tiếng Việt (663 thẻ, gồm 634 ảnh minh họa chân thực và 29 hình SVG gốc), 5 trò chơi nhận biết không cần biết chữ và 88 âm thanh quanh bé với giọng đọc VieNeu-TTS offline.
12. **Truyện Tranh Cổ Tích** (`Mọi độ tuổi`) — 100 truyện tranh lật trang 3D, 814 trang minh họa AI, giọng kể và giọng nhân vật VieNeu-TTS offline, chế độ đọc thủ công/tự động, tốc độ đọc chung, theo dõi tiến độ đọc trong Siêu App.

## Tính năng quản lý

- **Đồng bộ tiến độ tự động:** đọc trực tiếp `localStorage` của cả 12 ứng dụng trên cùng thiết bị (không cần tài khoản, không gửi dữ liệu ra ngoài).
- **Trình chạy nhúng:** chuyển nhanh giữa 12 ứng dụng ngay trong Siêu App; hỗ trợ nút Back vật lý trên Android.
- **Góc Phụ Huynh:** hồ sơ bé, lọc theo độ tuổi, hẹn giờ học & nhắc nghỉ mắt (10/15/20/30 phút), bật/tắt từng ứng dụng, sao lưu & khôi phục toàn bộ tiến độ bằng 1 file JSON.

## Chạy trên máy tính (Local)

```bash
node serve.mjs
# Mở http://127.0.0.1:5180/
```

## Đóng gói Android APK (Offline 100%)

```bash
npm install
npm run apk
# File APK xuất ra tại: dist-apk/SieuApp-BeHoc-v1.0-debug.apk
```
