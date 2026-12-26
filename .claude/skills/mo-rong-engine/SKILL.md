---
name: mo-rong-engine
description: Thêm hoặc sửa nhân vật, trang phục, động tác, cảm xúc, đạo cụ 3D, bối cảnh, kiểu trời, thẻ chữ hoặc âm thanh trong bộ dựng clip người que 3D. Dùng khi người dùng muốn "thêm nhân vật", "bỏ nhân vật này", "đổi áo", "cần cái xe tăng/cây cầu/con mèo", "thêm cảnh lớp học", "thêm tiếng...", hoặc khi kịch bản cần một mã chưa có trong tai-lieu/DANH-MUC.md.
---

# Mở rộng engine

Đọc `workflows/3-mo-rong-engine.md` rồi làm theo. Nó chỉ rõ từng loại nằm ở file nào, kèm mã mẫu.

Ba điều hay làm hỏng hình:

- Dùng `Math.random`, `Date` hoặc biến cộng dồn: hình nhảy lung tung khi xuất. Dùng `rnd(i, seed)`.
- Hai mặt trong suốt trùng vị trí: nhấp nháy. Tách ra ít nhất 0,02.
- Bỏ một nhân vật mà quên kịch bản cũ: chạy `kiem-tra` cho mọi tập trong `tap/`.
