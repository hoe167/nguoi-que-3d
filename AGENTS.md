# Bộ dựng clip người que trong thế giới 3D

Kịch bản JSON trong `tap/<tên-tập>/` đi qua các script trong `scripts/`, engine trong `src/`, ra MP4 trong `output/`. Trả lời người dùng bằng tiếng Việt, trừ khi họ dùng ngôn ngữ khác. Trên Windows gọi `npm.cmd`, nơi khác gọi `npm`.

## Chọn quy trình

| Người dùng muốn | Đọc và làm theo |
|---|---|
| Clip mới từ một chủ đề | `workflows/1-lam-tap-moi.md` |
| Sửa lời, hình, giọng, nhạc của clip đã có | `workflows/2-sua-clip.md` |
| Thêm nhân vật, đạo cụ, bối cảnh, động tác, âm thanh | `workflows/3-mo-rong-engine.md` |
| Xuất bản cuối và chuẩn bị đăng | `workflows/4-xuat-va-dang.md` |
| Máy mới, lệnh báo lỗi cài đặt | `HUONG DAN SU DUNG.md`, phần Cài đặt |

Claude Code có skill tương ứng ở `.claude/skills/`. Công cụ khác đọc thẳng file trong `workflows/`.

## Luật chung

- Xem ảnh thật (`npm run xem-anh`) trước khi nói hình ổn. Trích khung từ MP4 cuối trước khi báo xong.
- Không nhận là đã nghe giọng hay nhạc. Lệnh chỉ đo được âm lượng và độ lệch. Nhắc người dùng nghe lại.
- Kiểm chứng số liệu khoa học bằng nguồn tin cậy trước khi đưa vào lời đọc.
- Không chép nhân vật, giọng, cảnh quay, nhạc hay thương hiệu của clip tham khảo.
- Âm thanh chỉ dùng CC0, thêm bằng `npm run them-am` để giữ hồ sơ nguồn.
- Giữ phiên bản thư viện đã ghim. Không dùng `--force` hay `--legacy-peer-deps`.
- Xuất video mất vài phút: chạy nền, đừng chạy hai lượt xuất cùng lúc vì tranh GPU.
- Không đưa lên git: `cau-hinh.json`, `output/`, `.cache-giong/`, `clip-mau/`.

## Quy tắc engine

- Mọi hình ảnh là hàm của thời gian `t` trong cảnh. Cấm `Math.random`, `Date`, trạng thái cộng dồn, vì Remotion dựng nhiều tab không theo thứ tự. Cần ngẫu nhiên thì dùng `rnd(i, seed)` trong `src/engine/util.ts`.
- Canvas vẽ lại mỗi khung rồi đưa lên WebGL phải mở bằng `willReadFrequently: true`. Bỏ đi thì chậm khoảng 4 lần trên GTX 950M.
- Khối nhỏ gom bằng lớp `B` trong `build.ts`. Vật trong suốt chồng lên nhau phải lệch vị trí thật, tránh nhấp nháy.
- Sửa file trong `src/` làm mọi đoạn đã xuất phải dựng lại.
- `tai-lieu/DANH-MUC.md` và `tai-lieu/bang-nhan-vat.png` do `npm run danh-muc` sinh ra, đừng sửa tay.
