# Âm Nhạc, Đồng Dao & Vận Động Mầm Non (2–6 tuổi)

Ứng dụng web tĩnh cho trẻ mầm non (2–6 tuổi), bổ sung mảng **Thẩm mỹ Âm nhạc** và **Phát triển Thể chất**. Chạy trực tiếp trên trình duyệt, phù hợp dùng tại nhà hoặc trong lớp.

## Bé học được gì
- **Âm nhạc:** nghe cao độ, làm quen nhịp, phối tay–mắt qua đàn cầu vồng 8 nốt và 4 nhạc cụ gõ.
- **Ngôn ngữ & cảm xúc:** 12 đồng dao/thơ thiếu nhi Việt Nam, có giọng đọc chậm rõ để bé nghe và bắt chước.
- **Vận động:** 8 bài tập thể dục ngắn (hô hấp, tay vai, bụng lườn, giậm chân, bật nhảy, thả lỏng) có đồng hồ 15 giây.

## Tính năng chính
- **🎹 Đàn Cầu Vồng 8 nốt** (Đồ–Rê–Mi–Fa–Sol–La–Si–Đố) + 4 nhạc cụ gõ nhịp (trống, lục lạc, chuông, vỗ tay).
- **12 bài hát thiếu nhi gợi ý** (phím sáng theo nhạc) + chế độ **Tự do sáng tác** và **Tự chơi bài này**.
- **🏮 12 đồng dao/thơ mầm non Việt Nam** có giọng đọc thu sẵn (VieNeu-TTS).
- **🤸 8 bài tập thể dục buổi sáng** có hình minh họa, hướng dẫn bằng lời và đếm 15 giây.
- Lưu tiến độ hoàn thành (đồng dao/bài tập) ngay trên thiết bị.

## Hướng dẫn phụ huynh / giáo viên
- **Mục tiêu ngày nhỏ:** 10–15 phút/ngày — chọn 1 bài hát + 1 đồng dao + 1 bài vận động.
- **Cách cùng chơi:** ngồi cạnh bé, vỗ nhịp cùng bé, khuyến khích bé lặp lại lời đồng dao và làm theo động tác mẫu.
- **An toàn vận động:** chọn chỗ trống, giày/dép chống trượt; với bé 2–3 tuổi làm chậm và vui là chính, không ép đủ 15 giây.
- **Mẹo:** dùng tốc độ đọc 0.65x–0.75x cho bé nhỏ; tăng dần khi bé quen.

## Offline & âm thanh
- App chạy **offline** sau khi đã mở/tải đủ tài nguyên trên thiết bị (không cần Wi-Fi khi sử dụng).
- **Đàn & nhạc cụ gõ:** tạo âm thanh trực tiếp bằng Web Audio của trình duyệt (không cần file nhạc).
- **Đồng dao & bài tập:** phát file giọng đọc thu sẵn trong `assets/audio/`.
- Nếu thiếu file giọng thu sẵn, app sẽ thử dùng giọng đọc của thiết bị (nếu có). Khuyến nghị mở lần đầu khi có đủ tài nguyên để trải nghiệm ổn định.

## Chạy local
```bash
cd www/app/am-nhac-van-dong
node serve.mjs
```
Mở địa chỉ server in ra (ví dụ `http://localhost:8080`).

## Cấu trúc
- `index.html` — giao diện chính.
- `src/data.js` — dữ liệu nốt, bài hát, đồng dao, bài tập.
- `src/app.js` — logic phát nhạc, giọng đọc, đếm giờ, tiến độ.
- `assets/audio/` — giọng đọc VieNeu-TTS thu sẵn.
- `styles.css` — giao diện.