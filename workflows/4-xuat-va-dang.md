# Quy trình 4: xuất và đăng

## Xuất

```
npm run lam -- <tap> --nhap
npm run lam -- <tap>
```

`lam` chạy lần lượt `giong`, `am-thanh`, `xuat`, `do-kiem`. Bản nháp 540 x 960 để xem nhịp, bản không có `--nhap` là 1080 x 1920. Trên GTX 950M, bản đẹp mất khoảng 4 đến 5 giây cho mỗi giây video. Dừng giữa chừng thì chạy lại lệnh cũ, đoạn đã xong được giữ.

## Kiểm tra

`do-kiem` phải ĐẠT mọi dòng:

| Dòng | Nghĩa |
|---|---|
| Khung hình, Số khung, Tốc độ | Đúng 1080 x 1920, đủ khung, 30 khung mỗi giây |
| Lệch hình và tiếng | Dưới 0,08 giây |
| Âm lượng | Quanh -14 LUFS, mức các nền tảng video ngắn thường dùng |
| Đỉnh thật | Dưới -0,5 dBTP, không vỡ tiếng |
| Khung đen, Đứng hình | Không có |

Sau đó trích khung từ chính file MP4 và nhìn:

```
ffmpeg -i output/<tap>/<tap>.mp4 -vf "fps=1,scale=200:-2,tile=10x5" -frames:v 1 output/<tap>/dai.jpg
```

## Người làm phải tự làm

- [ ] Nghe trọn clip bằng tai nghe, rồi bằng loa điện thoại
- [ ] Đọc lại số liệu và nguồn
- [ ] Bật nhãn nội dung AI nếu nền tảng yêu cầu, vì giọng đọc là giọng tổng hợp
- [ ] Tự bấm đăng. AI không đăng thay trừ khi được yêu cầu rõ
