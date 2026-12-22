# Kể Chuyện Trước Khi Ngủ (Chuyện Ru Ngủ Cho Bé)

Ứng dụng kể chuyện trước khi ngủ ấm áp, dịu mắt cho bé **2–8 tuổi**. Nội dung, giọng đọc MP3 và nhạc nền đều chạy **offline** ngay trên máy (không cần internet khi đã có đủ file).

## Tính năng nổi bật

- **85 câu chuyện ru ngủ** thuộc **7 thể loại** (*Cổ tích Việt Nam*, *Nề nếp & Tự lập*, *Cảm xúc & Tình bạn*, *Bạn nhỏ thiên nhiên*, *Bầu trời & Giấc mơ*, *Cổ tích dịu dàng*, *Yêu thương gia đình*). Mỗi truyện có tranh minh họa SVG, câu hỏi thì thầm và lời chúc ngủ ngon để ba mẹ gắn kết cùng bé.
- **Gợi ý cho bé mới nghe:** bắt đầu bằng một truyện ngắn quen thuộc, bật giọng đọc *Chậm dịu* và hộp nhạc ru để bé dễ vào giấc.
- **Giọng đọc tiếng Việt & Tự kể hết truyện:** ưu tiên **VieNeu-TTS offline** (MP3 đóng gói sẵn trong `assets/audio/`), tự động dự phòng Web Speech API khi thiếu file audio. Có 3 tốc độ (*Chậm dịu*, *Vừa phải*, *Tự nhiên*).
- **Hộp nhạc ru & âm thanh thư giãn 100% offline (Web Audio API):** Hộp nhạc ru ngủ, Mưa rơi nhẹ, Sóng biển êm.
- **Hẹn giờ tự động tắt (Sleep Timer):** 5 / 10 / 15 / 30 phút, tự động nhỏ dần rồi tắt nhạc + giọng đọc.
- **Chế độ Đèn Ngủ dịu mắt:** giảm ánh sáng xanh khi đọc chuyện trong phòng tối.
- **Lưu tiến độ offline:** lưu truyện đã nghe & yêu thích vào `localStorage` (`ke-chuyen-truoc-khi-ngu-v1`) để đồng bộ với **Siêu App Bé Học**.

## Chạy thử trên máy tính

```bash
node serve.mjs
# Mở http://127.0.0.1:5181/
```

## Thêm truyện mới

1. Mở `src/stories.js` và thêm một object vào mảng `BEDTIME_STORIES`.
2. Điền đủ các trường: `id` (slug duy nhất), `title`, `subtitle`, `category`/`categoryLabel`, `age`, `duration`, `palette`, `emoji`, `summary`, `pages` (mảng đoạn văn), `whisperPrompt`, `goodnight`.
3. Đặt tên file audio theo quy ước `assets/audio/<id>-p<index>.mp3` (ví dụ `chu-gau-bong-tim-giac-mo-p0.mp3` cho trang đầu).
4. Nếu thêm thể loại mới, cập nhật bộ lọc trong `index.html` (`#categoryFilters`) và nhãn hiển thị tương ứng.

## Thêm/cập nhật audio (offline)

- Mỗi trang truyện tương ứng một file MP3: `<story-id>-p<pageIndex>.mp3` trong `assets/audio/`.
- App sẽ phát MP3 offline trước; nếu không tìm thấy file, app tự chuyển sang Web Speech API của trình duyệt.
- Sau khi thêm truyện/audio, kiểm tra lại tổng số truyện hiển thị ở tiêu đề, bộ lọc "Tất cả" và bộ đếm tiến độ trong `index.html`.

## Ghi chú offline

- Không cần backend hay CDN: mở bằng `node serve.mjs` hoặc host tĩnh là chạy.
- Nhạc ru tạo bằng Web Audio API nên không cần file nhạc riêng.
- Dữ liệu yêu thích/đã nghe chỉ nằm trên thiết bị (localStorage).
