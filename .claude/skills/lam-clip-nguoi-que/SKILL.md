---
name: lam-clip-nguoi-que
description: Làm clip dọc 1080x1920 kiểu người que phẳng trong bối cảnh 3D, có giọng đọc tiếng Việt, phụ đề, nhạc và tiếng động. Dùng khi người dùng đưa một chủ đề hoặc câu hỏi và muốn ra video ("làm tập mới", "làm clip giải thích...", "vì sao...", "clip người que"), khi muốn sửa lời, đổi giọng, đổi nhân vật, đổi nhạc của một tập trong thư mục tap/, hoặc muốn xuất và kiểm tra video cuối.
---

# Làm clip người que 3D

Mọi lệnh chạy từ thư mục gốc của repo. Trên Windows dùng `npm.cmd`.

1. Xác định việc cần làm:
   - Chủ đề mới: đọc `workflows/1-lam-tap-moi.md`.
   - Sửa clip có sẵn: đọc `workflows/2-sua-clip.md`.
   - Xuất bản cuối: đọc `workflows/4-xuat-va-dang.md`.
2. Trước khi viết kịch bản, đọc `tai-lieu/VIET-KICH-BAN.md` và tra mã trong `tai-lieu/DANH-MUC.md`. Chỉ dùng mã có trong danh mục.
3. Thiếu đạo cụ hay bối cảnh thì thử ghép từ thứ đã có. Không ghép được mới chuyển sang skill `mo-rong-engine`.

Khi người dùng không nói rõ, dùng mặc định: 30 đến 45 giây, kiểu kể chuyện, giọng Thiện Minh hoặc Ngọc Huyền, có phụ đề. Đừng hỏi lại những điều này, chỉ nói mình đã chọn gì.

Việc chỉ xong khi `npm run do-kiem` đạt hết và đã nhìn khung hình trích từ MP4 cuối. Luôn nhắc người dùng tự nghe lại, vì không lệnh nào ở đây nghe được.
