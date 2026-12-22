# Không Ai Hoàn Hảo (bản build tĩnh)

Cổng học liệu tương tác cho cha mẹ đồng hành cùng con 0-8 tuổi (trí tuệ, hành vi, sức khỏe), chuyển thể từ tinh thần bộ sách **Không Ai Hoàn Hảo** của **UNICEF Việt Nam** và **Bộ Lao động - Thương binh và Xã hội (Bộ LĐ-TB&XH)**.

Thư mục này là **bản build tĩnh** (HTML/CSS/JS đã biên dịch), không kèm mã nguồn gốc.

## Chạy local

Cần chạy qua HTTP server tĩnh (không mở trực tiếp `index.html` bằng `file://`).

```bash
cd www/app/unicef
python -m http.server 8080
```

Mở: `http://localhost:8080/`

Có thể dùng server tĩnh khác, ví dụ: `npx serve .`

## Publish

- Copy nguyên thư mục `unicef/` lên web server tĩnh (Caddy/Nginx/Apache hoặc static hosting).
- Giữ nguyên cấu trúc: `index.html`, `assets/`, `audio/`, `illustrations/`, `favicon.svg`, `.nojekyll`.
- App dùng đường dẫn tương đối (`./...`) nên có thể đặt trong một thư mục con.

## Giới hạn

- Đây chỉ là bản build: không có source code, bundle JS/CSS đã minify nên **không phù hợp để nâng cấp sâu**.
- Muốn sửa nội dung, logic, giao diện hoặc thêm tính năng: cần có **mã nguồn gốc** của dự án, chỉnh ở source rồi build lại.
- Font Be Vietnam Pro tải từ Google Fonts nên cần Internet khi mở lần đầu (sau đó tùy cache trình duyệt).

## Nguồn tham chiếu

- Bộ sách: **Không Ai Hoàn Hảo**.
- Tổ chức: **UNICEF Việt Nam** và **Bộ LĐ-TB&XH**.
