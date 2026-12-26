# Quy trình 1: làm tập mới

**Đầu vào:** một chủ đề hoặc câu hỏi. **Đầu ra:** `output/<tập>/<tập>.mp4` đã đo kiểm.

## 1. Tìm ý và kiểm chứng

- Viết cơ chế thật của hiện tượng trong 3 đến 5 câu, từ nguồn tin cậy. Ghi lại nguồn của mọi con số.
- Tìm một ví von biến khái niệm thành đồ vật nhìn thấy được. Ví dụ: khí nhà kính là chiếc chăn.
- Kiểm tra ví von có dạy sai không. Chăn không tạo ra nhiệt, nó giữ nhiệt lại: nói thẳng điều đó trong lời.

## 2. Viết lời trước, hình sau

- Theo công thức ở cuối `tai-lieu/VIET-KICH-BAN.md`: câu mở lạ, cơ chế, ví von, lật lại, câu chốt.
- 30 giây khoảng 8 đến 10 cảnh, 45 giây khoảng 12 đến 14 cảnh. Mỗi câu 8 đến 20 tiếng.
- Đọc nhẩm cả bài. Câu nào phải lấy hơi hai lần thì tách ra.

## 3. Tạo tập

```
npm run tap-moi -- <tap>
```

Tên tập chỉ gồm chữ thường không dấu, số, gạch ngang. Lệnh chép từ `vi-sao-troi-xanh`; viết lại toàn bộ `canh_quay`, không để sót cảnh của tập mẫu.

Với mỗi cảnh, trả lời: ai, làm gì, ở đâu, trời thế nào, máy quay ra sao, vật gì xuất hiện **đúng lúc từ nào**. Hình phải diễn điều đang đọc.

## 4. Kiểm tra và tạo giọng

```
npm run kiem-tra -- <tap>
npm run giong -- <tap>
```

`kiem-tra` chỉ rõ cảnh sai và các mã đang có. `giong` in ra tổng thời lượng: quá dài thì cắt lời, đừng tăng `toc_do` quá 1,15.

## 5. Nhìn ảnh

```
npm run xem-anh -- <tap>
npm run xem-anh -- <tap> --canh 3,7 --so 3
```

Mở `output/<tap>/xem/_bang1.jpg` và soi:

- [ ] Không ai bị cắt ở mép, kể cả tay và biển cầm tay
- [ ] Không vật nào che mặt nhân vật
- [ ] Phụ đề không đè lên mặt
- [ ] Vật có nhãn đọc được, không chồng nhau
- [ ] Đổi trời, đổi cảm xúc đúng lúc
- [ ] Hai cảnh liền nhau không giống hệt nhau

Sửa kịch bản, chạy lại `giong` rồi `xem-anh` cho đến khi đạt.

## 6. Xuất

Sang `workflows/4-xuat-va-dang.md`.
