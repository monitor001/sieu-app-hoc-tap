# Nghệ Thuật Cho Bé (`art-kids`)

Bộ 9 trò chơi nghệ thuật tương tác cho trẻ mầm non/tiểu học sớm: vẽ, tô màu, ghép tranh, nhận biết màu và trí nhớ.

## 9 trò chơi

| # | Trò | Nhóm | Mô tả | File |
|---|-----|------|-------|------|
| 1 | 🎨 Tô màu | Vẽ & Tô màu | 20 tranh dễ thương (4 chủ đề) & 16 màu sẵn | `games/to-mau.html` |
| 2 | 🖍️ Vẽ tự do | Vẽ & Tô màu | 12 giấy nền, 16 nét màu, 16 màu & 24 con dấu | `games/ve-tu-do.html` |
| 3 | ✏️ Vẽ theo nét | Vẽ & Tô màu | 24 mẫu nét chấm (4 chủ đề) & bút cầu vồng | `games/ve-theo-net.html` |
| 4 | 🌟 Dán sticker | Vẽ & Tô màu | 14 cảnh nền rực rỡ & 96 sticker (8 chủ đề) | `games/dan-sticker.html` |
| 5 | 🧩 Ghép tranh | Ghép & Xếp | 20 tranh minh họa (4 chủ đề) & 3 độ khó | `games/ghep-tranh.html` |
| 6 | 🔷 Xếp hình | Ghép & Xếp | 12 bộ chủ đề với 72 hình SVG xếp vào bóng | `games/xep-hinh.html` |
| 7 | 🔗 Nối cặp | Trí nhớ & Màu | 12 chủ đề (144 hình) + Hỗn hợp & 3 mức cặp | `games/noi-cap.html` |
| 8 | 🃏 Lật thẻ | Trí nhớ & Màu | 12 bộ thẻ (144 hình) + Hỗn hợp & 3 độ khó | `games/lat-the.html` |
| 9 | 🌈 Chọn màu đúng | Trí nhớ & Màu | 12 màu, 95 đồ vật, 12 hình SVG & Pha màu | `games/chon-mau.html` |

## Cách chạy

Đây là web tĩnh (HTML/CSS/JS thuần), không cần build.

- **Cách nhanh:** mở trực tiếp `index.html` bằng trình duyệt.
- **Khuyên dùng (để tránh hạn chế đường dẫn/file):** chạy server tĩnh tại thư mục `art-kids/`:

```bash
# Python
python -m http.server 8080

# hoặc Node (npx)
npx serve .
```

Sau đó mở `http://localhost:8080/`.

## Cấu trúc thư mục

```text
art-kids/
├─ index.html      # Trang chủ: danh sách + lọc + tiến độ
├─ app.js          # Dữ liệu trò chơi (GAMES) & logic trang chủ
├─ styles.css      # Giao diện trang chủ
├─ games/          # 9 màn chơi độc lập (mỗi trò 1 file HTML)
│  └─ audio/       # Âm thanh dùng chung/riêng cho game
└─ README.md
```

## Cách thêm game mới

1. Tạo file HTML mới trong `games/`, ví dụ `games/ten-tro-moi.html`.
2. Thêm một phần tử vào mảng `GAMES` trong `app.js`:

```js
{
  id: "ten-tro-moi",          // id duy nhất (dùng cho tiến độ)
  file: "ten-tro-moi.html",   // tên file trong /games
  category: "draw",            // draw | puzzle | brain
  categoryLabel: "Vẽ & Tô màu",
  icon: "🖌️",
  name: "Tên trò mới",
  desc: "Mô tả ngắn cho phụ huynh/bé",
  color: "#FFB7CE"
}
```

3. (Khuyến nghị) Trong game mới, khi bé hoàn thành một màn/lượt, hãy đánh dấu hoàn thành để trang chủ hiện huy hiệu “Đã chơi”.

## Quy ước tiến độ (localStorage)

- **Key dùng chung cho trang chủ:** `art-kids-games-v1`
- **Dạng dữ liệu:** object map `{ "<gameId>": true, ... }`
- **Cách đánh dấu hoàn thành (ví dụ trong game):**

```js
const STORE_KEY = 'art-kids-games-v1';
const GAME_ID = 'to-mau'; // phải khớp id trong app.js

function markDone() {
  try {
    const data = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    data[GAME_ID] = true;
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch (e) { /* bỏ qua nếu localStorage không khả dụng */ }
}
```

- Trang chủ đọc key này để hiển thị bộ đếm `x/9`, huy hiệu “Đã chơi” và thông điệp khích lệ.
- Nút **“Chơi lại các trò chơi”** trên trang chủ sẽ xóa key `art-kids-games-v1` (reset tiến độ hiển thị).
- Một số game có thể lưu thêm state riêng (vd. danh sách tranh đã tô) bằng key riêng; các key đó không ảnh hưởng bộ đếm trang chủ.

## Ghi chú cho phụ huynh

- Ngồi cùng con, khen nỗ lực thay vì kết quả “đúng/sai”.
- Để con tự chọn màu và cách vẽ — mục tiêu là vui và sáng tạo.
- Mỗi lượt ngắn 5–10 phút là đủ; nghỉ mắt khi cần.
- Gợi ý bắt đầu nhẹ nhàng: **Tô màu** → **Dán sticker** → **Vẽ tự do**.

## Gợi ý “trò tiếp theo”

Trên trang chủ có gợi ý nhanh để bắt đầu: **Tô màu** (`games/to-mau.html`) là điểm vào dễ nhất. Sau đó có thể thử **Dán sticker** hoặc **Ghép tranh** tùy hứng thú của bé.
