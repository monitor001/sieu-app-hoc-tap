# 29 Chữ Cái Tiếng Việt

Ứng dụng học chữ cái tiếng Việt cho bé 4–6 tuổi, chạy offline trên trình duyệt. Nội dung bám theo bảng chữ cái và hướng làm quen âm-vần trong chương trình GDPT 2018 (Tiền tiểu học / Tiếng Việt 1).

## Bé học được gì

- **29 chữ cái** (`A Ă Â B C D Đ E Ê G H I K L M N O Ô Ơ P Q R S T U Ư V X Y`): nghe phát âm, xem chữ hoa/thường và từ ví dụ.
- **Tập tô chữ**: tô theo nét chấm trên bảng vẽ, chọn màu bút, xóa vẽ lại.
- **Ghép vần 3 cấp độ**:
  1. Âm đơn + 6 thanh điệu (ví dụ: `ba, bà, bá, bả, bã, bạ`).
  2. 11 phụ âm ghép (`ch, gh, gi, kh, ng, ngh, nh, ph, qu, th, tr`).
  3. 10 vần đơn giản (`an, at, am, ao, ai, oi, on, ân, ông, ươi`).
- **Bài tập vui**: nghe và chọn tiếng đúng, ghép âm đầu + vần + dấu thanh, điền chữ/vần còn thiếu.

Ứng dụng có giọng đọc VieNeu-TTS dạng file âm thanh cục bộ (`assets/audio/*.mp3`) và tự dự phòng bằng giọng đọc của trình duyệt nếu thiếu file âm thanh.

## Chạy local

Cần **Node.js 18+** (hoặc mới hơn).

```bash
cd G:\sieu-app-hoc-tap\www\app\chu-cai-tieng-viet
node serve.mjs
```

Mở trình duyệt tại: <http://127.0.0.1:5184/>

Ghi chú:

- Nên chạy qua server local như trên. Mở trực tiếp `index.html` bằng double-click có thể bị lỗi tải module ES (`type="module"`).
- Muốn đổi cổng: đặt biến môi trường `PORT`, ví dụ PowerShell: `$env:PORT=5190; node serve.mjs`.

## Cấu trúc thư mục

```text
chu-cai-tieng-viet/
├── index.html              # Khung giao diện, tab, nội dung hiển thị
├── styles.css              # Giao diện
├── serve.mjs               # Server tĩnh local (Node.js)
├── manifest.webmanifest    # Thông tin PWA
├── icon.svg                # Biểu tượng ứng dụng
├── assets/
│   └── audio/              # File giọng đọc VieNeu-TTS (.mp3)
└── src/
    ├── app.js              # Logic: chuyển tab, phát âm, tô chữ, bài tập, lưu tiến độ
    └── data.js             # Dữ liệu chữ cái, ghép vần, bài tập
```

## Thêm chữ hoặc bài mới

Chỉnh dữ liệu trong `src/data.js`:

1. **Thêm/sửa chữ cái** trong `VI_ALPHABET`:
   - Mỗi mục có: `key`, `upper`, `lower`, `name`, `word`, `emoji`.
   - Thêm file âm thanh tương ứng: `assets/audio/let-<key>.mp3` (ví dụ `let-a.mp3`).
2. **Thêm họ ghép vần (cấp độ 1)** trong `TONE_FAMILIES`:
   - Mỗi tiếng có `key`, `word`, `spell`, `tone`, `meaning`, `tts`.
   - Thêm audio `assets/audio/<key>.mp3` nếu muốn dùng giọng VieNeu-TTS sẵn có.
3. **Thêm phụ âm ghép (cấp độ 2)** trong `DIGRAPHS` hoặc **vần đơn giản (cấp độ 3)** trong `SIMPLE_RHYMES`.
4. **Thêm bài tập**:
   - `BUILD_EXERCISES`: ghép âm đầu + vần + dấu thanh.
   - `FILL_EXERCISES`: điền chữ/vần còn thiếu.

Khi thêm dữ liệu, giữ `key`/`audioKey` trùng với tên file MP3 (không gồm `.mp3`). Nếu chưa có file âm thanh, app vẫn đọc được nhờ cơ chế dự phòng của trình duyệt.

## Hướng dẫn phụ huynh

- **Thời lượng gợi ý**: 10–15 phút/lần, 1–2 lần/ngày. Với bé 4–6 tuổi, học ngắn và đều tốt hơn học dài.
- **Cách dùng cùng bé**:
  1. Bắt đầu ở tab **29 Chữ Cái**: bấm vào chữ, cho bé nghe và nhắc theo.
  2. Sang **Tập Tô Chữ**: để bé tô theo nét chấm, khen khi bé hoàn thành.
  3. Vào **Học Ghép Vần**: chọn 1 họ/vần mỗi lần, nghe chậm và lặp lại.
  4. Chơi **Bài Tập Vui** như trò chơi nhỏ; nếu bé chọn sai, cho bé nghe lại rồi thử tiếp.
- **Mẹo nhỏ**: gọi tên đồ vật quen thuộc có chữ đang học (cá, mèo, bàn...) để bé nhớ lâu hơn.
- **Tiến độ**: app lưu số chữ bé đã học trên trình duyệt này (localStorage). Xóa dữ liệu trình duyệt sẽ làm mất tiến độ.

## Ghi chú

- Ứng dụng hoạt động offline sau khi có đủ file trong thư mục.
- Kiểm tra nhanh cú pháp: `node --check serve.mjs && node --check src/app.js && node --check src/data.js`.
