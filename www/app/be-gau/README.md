# Bé Gấu Lời Hay

Web app tĩnh cho bé 3–8 tuổi luyện kỹ năng sống: chờ lượt, lời hay, cảm xúc, nhà gọn. Ứng dụng chạy offline-friendly (PWA), có giọng đọc tiếng Việt và lưu tiến độ ngay trên trình duyệt.

## Chạy local

Không cần cài dependency. Mở bằng một máy chủ tĩnh bất kỳ:

```bash
# Python
python -m http.server 8080

# Node (nếu có npx)
npx serve .
```

Sau đó mở: `http://localhost:8080/`

> Gợi ý: chạy qua HTTP (không mở trực tiếp `file://`) để Service Worker và bộ nhớ đệm âm thanh hoạt động đúng.

## Cấu trúc thư mục

- `index.html` — vỏ giao diện (màn bìa, chọn module, chọn bài, màn chơi, màn hoàn thành).
- `styles.css` — giao diện.
- `sw.js`, `manifest.webmanifest`, `icons/` — PWA/offline.
- `src/` — mã nguồn:
  - `ui.js` — hiển thị, điều hướng, tiến độ/tóm tắt, gợi ý bài tiếp theo.
  - `curriculum.js` — dữ liệu module/bài và trạng thái học.
  - `game.js` — luật chơi (engine chọn đáp án/chấm tình huống).
  - `audio.js`, `speech.js`, `audio-clips.js` — âm thanh/giọng đọc.
  - `art.js` — minh họa tình huống.
- `content/approved/` — nội dung bài học đã duyệt (`xa-hoi-luot.js`, `loi-hay.js`, `cam-xuc.js`, `nha-gon.js`).
- `assets/art/` — ảnh minh họa.
- `assets/audio/` — file âm thanh đọc sẵn (mp3).

## Thêm bài học

1. Mở file module tương ứng trong `content/approved/`.
2. Thêm một object bài mới (đúng `moduleId`, `gradeBand`, `id`, `title`, `objective`, `teacherPrompt`, `parentNote`, `situations`).
3. Mỗi bài gồm đúng **5 tình huống**. Mỗi tình huống cần: `id`, `context`, `prompt`, `safeText`, `safeFeedback`, `unsafeChoices` (2 lựa chọn chưa phù hợp, mỗi lựa chọn có `text` và `feedback`).
4. Đặt `id` duy nhất, không trùng với bài khác.
5. Nếu cần module mới: cập nhật `MODULE_META` và danh sách import trong `src/curriculum.js` (ngoài phạm vi polish).

## Quy ước audio / art

### Audio
- Đặt file trong `assets/audio/`.
- Tên file theo mã tình huống/lựa chọn để dễ tra cứu, ví dụ: `kn-loi-l1-s1.mp3`, `kn-loi-l1-s1__ans-safe.mp3`, `kn-loi-l1-s1__fb-try-1.mp3`.
- Giọng đọc ưu tiên rõ ràng, tốc độ vừa, phù hợp trẻ nhỏ.
- Khi thêm clip mới, cập nhật ánh xạ trong `src/audio-clips.js`.

### Art
- Đặt ảnh trong `assets/art/`.
- Tên file gợi nghĩa, chữ thường, dùng dấu gạch ngang (`playground-slide.jpg`).
- Ảnh nên rõ tình huống, ít chi tiết gây rối, an toàn và thân thiện với trẻ.

## Lưu tiến độ

- Tiến độ lưu cục bộ bằng `localStorage` (khóa: `be-gau-loi-hay-progress-v1`).
- Dữ liệu lưu: danh sách bài đã hoàn thành và lộ trình đang chọn.
- Không thu thập dữ liệu cá nhân, không gửi dữ liệu ra ngoài.
- Có nút **Đặt lại tiến độ** ở màn chọn module (cần bấm xác nhận lần 2 để tránh xóa nhầm).

## Ghi chú cho phụ huynh

- Ứng dụng là trò chơi luyện kỹ năng cùng người lớn, không thay thế sự hướng dẫn ngoài đời.
- Hãy ngồi cùng bé, đọc tình huống, khen khi bé chọn cách ứng xử phù hợp.
- Luyện ngắn 5–10 phút mỗi ngày, nhắc lại trong tình huống thật ở nhà/trường.
