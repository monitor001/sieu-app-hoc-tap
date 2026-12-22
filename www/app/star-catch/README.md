# Star Catch - Game Box Vui

Bộ 22 mini game chạy tĩnh (HTML/CSS/JS) cho trẻ em, mở trực tiếp bằng trình duyệt.

## Cách chạy

- Cách nhanh nhất: mở `index.html` trong thư mục này bằng trình duyệt (Chrome/Edge/Firefox).
- Chơi qua web server tĩnh (khuyến nghị khi test trên điện thoại trong LAN):

```bash
# ví dụ với Python
python -m http.server 8080
# rồi mở http://localhost:8080/app/star-catch/
```

- Không cần build, không cần cài dependency. Mỗi game là một thư mục có `index.html` riêng.

## Danh sách 22 game

### 🎮 Game vui nhộn (4+ · phản xạ, giải trí)
| Game | Thư mục | Mô tả ngắn | Key tiến trình (localStorage) |
|---|---|---|---|
| Bắt Sao | `bat-sao/` | Hứng sao rơi, né bom, lập kỷ lục. | `star-catch-best-v1` |
| Lật Hình Ký Ức | `lat-hinh/` | Lật thẻ tìm cặp giống nhau, càng ít lượt càng tốt. | `memory-best-moves-v1` |
| Nhảy Nhảy | `nhay-nhay/` | Nhảy qua chướng ngại vật. | `jump-best-v1` |
| Chém Hoa Quả | `chem-hoa-qua/` | Vuốt chém hoa quả, né bom, giữ combo. | `fruit-best-v1` |
| Bảo Vệ Dải Ngân Hà | `bao-ve-dai-ngan-ha/` | Bắn địch, nhặt nâng cấp vũ khí. | `galaxy-best-v2` |
| Né Xe | `ne-xe/` | Lái xe né chướng ngại, thu xu. | `car-best-v1` |
| Đập Chuột | `dap-chuot/` | Đập chuột chui lên để ghi điểm. | `whack-best-v1` |
| Xếp Số 2048 | `xep-so-2048/` | Ghép ô số giống nhau để tạo 2048. | `2048-best-v1` |

### 🧒 Học mà chơi (3–5 tuổi · nhận biết, làm quen)
| Game | Thư mục | Mô tả ngắn | Key tiến trình (localStorage) |
|---|---|---|---|
| Bé Chọn Màu | `mau-sac/` | Nhận biết màu sắc theo chủ đề. | `mau-sac-best-v1` |
| Đếm Vật Vui | `dem-vat/` | Đếm đồ vật và chọn số đúng 1–5. | `dem-vat-best-v1` |
| Hình Dạng Vui | `hinh-vui/` | Nhận biết hình tròn, vuông, tam giác... | `hinh-vui-best-v1` |
| Bé Đoán Con Vật | `dong-vat/` | Nghe câu đố và chọn đúng con vật. | `dong-vat-best-v1` |
| To Hay Nhỏ | `to-nho/` | So sánh to/nhỏ. | `to-nho-best-v1` |
| Đố Vui Trái Cây | `trai-cay/` | Đoán tên trái cây. | `trai-cay-best-v1` |
| Bé Học Chữ ABC | `abc-vui/` | Học chữ cái A–Z có hình minh họa và giọng đọc. | `abc-vui-best-v1` |
| Bé Đoán Cảm Xúc | `cam-xuc/` | Nhận biết cảm xúc trên khuôn mặt. | `cam-xuc-best-v1` |
| Bé Biết Xe Cộ | `phuong-tien/` | Nhận biết phương tiện quen thuộc. | `phuong-tien-best-v1` |
| Rau Củ Quả Vui | `rau-cu-qua/` | Nhận biết rau, củ, quả. | `rau-cu-qua-best-v1` |
| Bé Tìm Số Lớn Nhỏ | `so-sanh-nho/` | Chọn số lớn nhất/nhỏ nhất trong 1–10. | `so-sanh-nho-best-v1` |

### 📚 Luyện trí tuệ (5–8 tuổi · tư duy, chữ số)
| Game | Thư mục | Mô tả ngắn | Key tiến trình (localStorage) |
|---|---|---|---|
| Phép Tính Nhanh | `phep-tinh-nhanh/` | Cộng/trừ/nhân nhanh, ghi điểm lên cấp. | `math-best-v1` |
| Ghép Chữ Vui | `ghep-chu-vui/` | Ghép chữ cái thành từ tiếng Việt có dấu. | `word-best-v1` |
| Giờ Nào Rồi? | `gio-nao-roi/` | Xem đồng hồ kim và chọn giờ đúng. | `clock-best-v1` |

## Gợi ý cho bé theo độ tuổi

> Mỗi bé khác nhau, đây chỉ là gợi ý tham khảo. Nên ngồi cùng bé 5–10 phút đầu, chơi 10–15 phút rồi nghỉ mắt.

- **3–5 tuổi (nhận biết, làm quen):** bắt đầu với trò 1 bước, hình to, phản hồi rõ như *Bé Chọn Màu*, *Đếm Vật Vui*, *Hình Dạng Vui*, *Bé Đoán Con Vật*. Ưu tiên đọc to câu hỏi cùng bé.
- **5–8 tuổi (tư duy, chữ/số):** tăng dần thử thách với *Ghép Chữ Vui*, *Phép Tính Nhanh*, *Giờ Nào Rồi?*, *Lật Hình Ký Ức*. Có thể đặt mục tiêu nhỏ (vd: đạt 10 điểm).
- **4+ vui nhộn (phản xạ):** *Bắt Sao*, *Né Xe*, *Đập Chuột*, *Xếp Số 2048*... phù hợp khi bé muốn "xả hơi"; phụ huynh nên đặt giới hạn thời gian và nhắc nghỉ mắt.

## Thêm game mới

1. **Tạo thư mục** mới dạng kebab-case, ví dụ: `ten-game-moi/`.
2. **Tạo `ten-game-moi/index.html`** (game tự chứa HTML/CSS/JS). Tham khảo game cùng nhóm để copy khung UI/âm thanh.
3. **Âm thanh/TTS (tuỳ chọn):** dùng chung `../shared/tts-bridge.js` nếu cần đọc tiếng Việt.
4. **Lưu tiến trình localStorage** theo quy ước bên dưới.
5. **Đăng ký ở hub:** mở `index.html` (hub) và thêm một `<a class="card" ...>` vào đúng `<section class="groupSection" data-group="fun|kids|primary">`.
   - Đặt `data-group` đúng nhóm (`fun` / `kids` / `primary`).
   - Điền icon, tên, mô tả ngắn, tag.
   - Badge tuổi sẽ tự khớp style theo `data-group` (4+ / 3–5 tuổi / 5–8 tuổi).
6. **Cập nhật số lượng:** sửa số trong nút filter (`data-count` + text), `sectionCount`, `id="countInfo"`, và badge "22 TRÒ CHƠI" ở hero nếu tổng thay đổi.
7. **Cập nhật README:** thêm dòng vào bảng tương ứng.

### Checklist nhanh khi thêm game
- [ ] Chạy được khi mở trực tiếp file `index.html` của game.
- [ ] Có nút về hub (link `../`).
- [ ] Không lỗi console trên mobile.
- [ ] Key localStorage theo quy ước, không đụng key game khác.
- [ ] Đã thêm card vào hub đúng nhóm tuổi.

## Quy ước progress / localStorage

Tất cả dữ liệu chỉ lưu **cục bộ trên máy** (localStorage), không gửi đi đâu.

| Mục đích | Quy ước key | Ví dụ |
|---|---|---|
| Điểm/kỷ lục tốt nhất của 1 game | `<ten-game>-best-v1` (kebab-case, có hậu tố version) | `star-catch-best-v1`, `memory-best-moves-v1`, `math-best-v1` |
| Trạng thái/tùy chọn riêng của game | `<ten-game>-<ten-state>-v1` | `abc-vui-best-v1` |
| Bật/tắt âm thanh (dùng chung) | `star-catch-muted-v1` | `star-catch-muted-v1` |

**Quy tắc:**
- Prefix theo tên thư mục game (hoặc tên ngắn gắn liền với game) để tránh va chạm.
- Hậu tố `-v1`, `-v2`... khi đổi cấu trúc dữ liệu (tránh đọc nhầm format cũ).
- Đọc/ghi localStorage phải bọc `try/catch` (một số chế độ duyệt riêng tư chặn storage).
- Giá trị nên là số hoặc JSON nhỏ; không lưu dữ liệu nhạy cảm.
- Nút "tắt tiếng" nên dùng chung key `star-catch-muted-v1` để giữ lựa chọn của bé khi chuyển game.

## Cấu trúc thư mục

```text
star-catch/
├── index.html          # Hub chọn game
├── README.md
├── shared/             # Tài nguyên dùng chung (TTS bridge, audio)
│   ├── audio/
│   ├── tts-bridge.js
│   └── tts-manifest.json
├── bat-sao/
│   └── index.html
├── ... (mỗi game một thư mục)
└── gio-nao-roi/
    └── index.html
```
