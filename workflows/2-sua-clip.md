# Quy trình 2: sửa clip đã có

Sửa trong `tap/<tập>/kich-ban.json`, rồi chạy `npm run lam -- <tập>`. Chỉ câu đổi lời mới đọc lại, chỉ đoạn 15 giây có thay đổi mới dựng lại.

| Muốn | Sửa |
|---|---|
| Đổi lời một câu | `loi` của cảnh đó. Kiểm tra lại các mốc `"@từ"` còn khớp |
| Đọc sai tên riêng, con số, ký hiệu | `{chữ hiện\|chữ đọc}`, ví dụ `{CO₂\|xê ô hai}` |
| Một câu đọc chưa hay | Thêm `"lan": 1` vào cảnh, chưa ưng thì `2`, `3` |
| Đổi giọng cả clip | `giong.ten` ở đầu file |
| Đổi giọng một cảnh | `"giong": "Trúc Ly"` trong cảnh |
| Dùng giọng tự thu | Đặt file vào `tap/<tập>/`, thêm `"file_giong": "cau1.wav"`, giữ `loi` đúng như đã đọc |
| Đọc nhanh hoặc chậm hơn | `giong.toc_do` từ 0,95 đến 1,15 |
| Đổi nhân vật | `id` trong `nguoi`, và `can:<id>` nếu cảnh quay cận mặt |
| Đổi nhạc hoặc âm lượng nhạc | `nhac.file`, `nhac.am_luong` (0,1 đến 0,2 là vừa) |
| Vật xuất hiện sớm hoặc trễ | `"@từ-0.2"` hoặc `"@từ+0.3"` |
| Tắt phụ đề | `"phu_de": false` |

Sau khi sửa hình, chạy `npm run giong -- <tập>` rồi `npm run xem-anh -- <tập> --canh <số>` và nhìn cảnh đó trước khi xuất lại.
