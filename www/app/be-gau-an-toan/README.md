# Bác Gấu An Toàn

Game web giáo dục an toàn cho trẻ (prototype), chơi cùng người lớn.

**Thử ngay (GitHub Pages):** https://monitor001.github.io/be-gau-an-toan/  
**Mã nguồn:** https://github.com/monitor001/be-gau-an-toan

## Nội dung

- 12 module an toàn sinh hoạt.
- 100 bài học, 500 tình huống chọn đáp án (mỗi bài 5 tình huống).
- Lộ trình: Mầm non 3–6, Tiểu học 1–5, hoặc xem tất cả.
- Âm thanh: ưu tiên file Piper tiếng Việt (MP3 sẵn) + Web Speech `vi-VN` dự phòng.
- Tiến độ học được lưu trên máy (localStorage): tiếp tục bài gần nhất, xóa tiến độ.

## Cảnh báo quan trọng

- Đây là **prototype thử nghiệm**, **chưa** được chuyên gia / Bộ Y tế / giáo viên phê duyệt.
- **Không** thay giám sát người lớn hay hướng dẫn an toàn chính thức.
- **Không** thu thập tên, số điện thoại hay dữ liệu cá nhân của trẻ.
- Một số chủ đề (điện, hóa chất, người lạ, an toàn cơ thể...) cần phụ huynh/GV đồng hành và giải thích phù hợp độ tuổi. Khi bé học, nên có người lớn ngồi cùng.

## Chạy local

```bash
python serve.py 127.0.0.1 5177
```

Mở http://127.0.0.1:5177/

## Thêm / sửa nội dung

- Dữ liệu bài học: `content/approved/*.mjs` (mỗi bài có `situations` gồm 5 tình huống).
- Metadata module/lộ trình: `src/curriculum.mjs` (`MODULE_META`, `tracks`).
- Ảnh minh họa tình huống: `assets/art/<situation-id>.png|webp|jpg` (fallback canvas nếu thiếu).
- Âm thanh đọc: `src/audio-clips.mjs` + file trong `assets/audio/`.

Sau khi sửa content, chạy kiểm tra nhanh:

```bash
node tests/curriculum.test.mjs
node tests/brand-gau.test.mjs
node tests/smoke-content.mjs
```

## GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`.

## Ghi chú bản quyền

Nội dung dạng nội bộ / cộng đồng học hỏi. Không quảng cáo là chương trình đã được duyệt.
