# Hướng dẫn sử dụng

Bạn viết kịch bản, bộ này tự đọc giọng, dựng cảnh, ghép nhạc, chạy phụ đề và xuất MP4 dọc 1080 x 1920.

- [1. Cài đặt](#1-cài-đặt)
- [2. Làm clip đầu tiên](#2-làm-clip-đầu-tiên)
- [3. Nhờ AI làm](#3-nhờ-ai-làm)
- [4. Sửa kịch bản](#4-sửa-kịch-bản)
- [5. Các lệnh](#5-các-lệnh)
- [6. Đổi nhân vật, thêm đồ](#6-đổi-nhân-vật-thêm-đồ)
- [7. Khi gặp lỗi](#7-khi-gặp-lỗi)
- [8. Trước khi đăng](#8-trước-khi-đăng)

## 1. Cài đặt

Cần khoảng 4 GB ổ đĩa trống và mạng để tải lần đầu. Card đồ hoạ rời giúp xuất nhanh hơn; bộ này được làm trên một máy dùng GTX 950M.

**Bước 1: ba phần mềm nền.** Mở PowerShell, chạy từng dòng:

```powershell
winget install OpenJS.NodeJS.LTS
```
```powershell
winget install Python.Python.3.12
```
```powershell
winget install Gyan.FFmpeg
```

Đã có sẵn cái nào thì bỏ qua cái đó. Cài xong, đóng PowerShell rồi mở lại.

**Bước 2: tải bộ dựng.** Trên trang GitHub bấm **Code**, chọn **Download ZIP** rồi giải nén. Hoặc:

```powershell
git clone https://github.com/hoe167/nguoi-que-3d.git
```

Nên đặt ở đường dẫn ngắn, ví dụ `D:\nguoi-que-3d`.

**Bước 3: bấm đúp `0-Cai-Dat.bat`.** File này cài thư viện, tạo môi trường Python riêng trong `.venv`, cài giọng đọc, rồi kiểm tra máy. Cuối cùng mọi dòng phải ghi ĐẠT. Dòng nào ghi LỖI thì có cách sửa ngay bên dưới. Chạy lại bao nhiêu lần cũng được.

Lần đầu tạo giọng, máy tải thêm mô hình khoảng 1 GB. Lần đầu dựng hình, Remotion tải thêm một bản Chrome riêng.

## 2. Làm clip đầu tiên

**Thử với tập có sẵn.** Bấm đúp `3-Lam-Ban-Nhap.bat`, gõ `hieu-ung-nha-kinh`. Vài phút sau bản nháp tự mở. Được bước này là máy bạn đã sẵn sàng.

**Làm tập của bạn:**

1. Bấm đúp `2-Tao-Tap-Moi.bat`, gõ tên không dấu, ví dụ `vi-sao-bien-man`.
2. Mở `tap/vi-sao-bien-man/kich-ban.json` bằng VS Code hoặc Notepad. Trong đó đang là nội dung tập mẫu.
3. Sửa lời ở các dòng `"loi"`, đổi nhân vật và bối cảnh. Xem phần 4.
4. Bấm đúp `3-Lam-Ban-Nhap.bat` để xem bản nhỏ. Chưa ưng thì sửa tiếp rồi chạy lại.
5. Bấm đúp `4-Xuat-Video-Dep.bat`. Video nằm ở `output/<tên tập>/<tên tập>.mp4`.

Sửa một câu rồi chạy lại thì chỉ câu đó được đọc lại, và chỉ đoạn 15 giây có thay đổi được dựng lại.

## 3. Nhờ AI làm

Mở thư mục này trong Claude Code, Codex hoặc công cụ tương tự rồi nói bình thường:

> Làm tập mới 30 giây: vì sao nước biển mặn. Giọng Ngọc Huyền, nhạc vui.

> Cảnh 4 của tập vi-sao-bien-man: cho Na đứng bên trái, đổi trời sang chiều.

> Thêm nhân vật chị bán hoa, áo dài xanh, đội nón lá.

AI đọc `AGENTS.md` để biết luật chung, rồi theo đúng quy trình trong `workflows/`. Claude Code còn tự nhận hai skill:

| Skill | Dùng khi |
|---|---|
| `/lam-clip-nguoi-que` | Làm tập mới, sửa tập cũ, xuất video |
| `/mo-rong-engine` | Thêm hoặc bỏ nhân vật, đạo cụ, bối cảnh, âm thanh |

Muốn kết quả tốt, nói rõ năm thứ: chủ đề, độ dài, giọng, không khí của nhạc, và điều bạn muốn người xem nhớ.

## 4. Sửa kịch bản

Mỗi cảnh là một khối trong `canh_quay`:

```json
{
  "loi": "Nắng làm nước bốc hơi, còn muối thì ở lại.",
  "canh": "bien",
  "nguoi": [{ "id": "minh", "x": -0.8, "z": 1, "lam": "chi", "mat": "ngac" }],
  "do_vat": [{ "loai": "hoi_nong", "x": 0, "z": 0, "hien": "@bốc" }]
}
```

- `loi`: câu đọc. Cảnh dài bao nhiêu tự tính theo giọng.
- `canh`: bối cảnh.
- `nguoi`: ai (`id`), đứng đâu (`x` trái phải, `z` gần xa), làm gì (`lam`), mặt thế nào (`mat`).
- `do_vat`: đồ vật. `"hien": "@bốc"` nghĩa là hiện ra đúng lúc đọc chữ "bốc".

Cách viết đầy đủ ở [tai-lieu/VIET-KICH-BAN.md](tai-lieu/VIET-KICH-BAN.md). Mã để điền ở [tai-lieu/DANH-MUC.md](tai-lieu/DANH-MUC.md) và [bảng nhân vật](tai-lieu/bang-nhan-vat.png).

Xem nhanh một cảnh mà không phải xuất video:

```powershell
npm.cmd run giong -- vi-sao-bien-man
```
```powershell
npm.cmd run xem-anh -- vi-sao-bien-man --canh 5
```

Mở `output/vi-sao-bien-man/xem/_bang1.jpg`. Bỏ `--canh 5` thì mỗi cảnh một ảnh.

**Các tập có sẵn:**

| Tập | Là gì |
|---|---|
| `hieu-ung-nha-kinh` | Giải thích hiệu ứng nhà kính, 45 giây. Mẫu kể chuyện đầy đủ nhất |
| `vi-sao-troi-xanh` | Vì sao trời xanh, 28 giây. `2-Tao-Tap-Moi` chép từ tập này |
| `cach-lam-clip` | Clip hướng dẫn 102 giây, dùng đủ loại thẻ chữ |
| `anh-mau` | Không phải clip, chỉ tạo 12 ảnh trong `public/kho-anh/` |

## 5. Các lệnh

Trên macOS và Linux dùng `npm` thay cho `npm.cmd`.

| Lệnh | Làm gì |
|---|---|
| `npm.cmd run cai-dat` | Cài đặt, chạy lại được |
| `npm.cmd run kiem-tra` | Kiểm tra máy |
| `npm.cmd run kiem-tra -- <tập>` | Tìm lỗi trong kịch bản |
| `npm.cmd run tap-moi -- <tập>` | Tạo tập mới. Thêm `--mau hieu-ung-nha-kinh` để chép từ tập khác |
| `npm.cmd run giong -- <tập>` | Đọc giọng, tính mốc từng từ |
| `npm.cmd run xem-anh -- <tập>` | Chụp ảnh xem trước. `--canh 3,7 --so 3`, `--giay 4.5,8` |
| `npm.cmd run am-thanh -- <tập>` | Trộn giọng, nhạc, tiếng động |
| `npm.cmd run xuat -- <tập>` | Xuất MP4. Thêm `--nhap` cho bản nhỏ |
| `npm.cmd run do-kiem -- <tập>` | Đo file cuối |
| `npm.cmd run lam -- <tập>` | Làm trọn bốn bước: giọng, âm thanh, xuất, đo kiểm |
| `npm.cmd run them-am -- <file> ...` | Thêm nhạc hoặc tiếng động CC0 |
| `npm.cmd run danh-muc` | Cập nhật danh mục và bảng nhân vật sau khi sửa engine |
| `npm.cmd run kho-anh` | Chụp lại 12 ảnh mẫu |
| `npm.cmd run studio` | Mở Remotion Studio để tua xem |

## 6. Đổi nhân vật, thêm đồ

Đổi trang phục cho riêng một cảnh thì không cần sửa mã:

```json
{ "id": "minh", "ao": { "mauAo": "#ff5a5a", "mu": "len" } }
```

Thêm hẳn nhân vật, đạo cụ, bối cảnh mới: xem [workflows/3-mo-rong-engine.md](workflows/3-mo-rong-engine.md), hoặc nhờ AI.

**Trong thư mục có gì:**

| Chỗ | Là gì |
|---|---|
| `tap/` | Kịch bản từng tập, thứ bạn sửa |
| `output/` | Video đã xuất |
| `tai-lieu/` | Cách viết kịch bản, danh mục, phong cách |
| `workflows/`, `.claude/skills/`, `AGENTS.md` | Hướng dẫn cho AI |
| `src/engine/` | Nhân vật, bối cảnh, đạo cụ, ánh sáng |
| `src/ui/` | Thẻ chữ và phụ đề |
| `public/am-thanh/` | Nhạc và tiếng động CC0, nguồn ghi trong `nguon.json` |
| `cau-hinh.mau.json` | Cấu hình mặc định |

**Cấu hình riêng cho máy bạn.** Bình thường không cần. Khi cần, chép `cau-hinh.mau.json` thành `cau-hinh.json` rồi sửa:

| Mục | Ý nghĩa |
|---|---|
| `soTab` | Số tab dựng song song. Máy yếu để 1 hoặc 2 |
| `ffmpeg`, `ffprobe`, `chrome`, `python` | Đường dẫn tới bản có sẵn trên máy |
| `khoTaiNguyen` | Thư mục đã có `VieNeu-TTS/` và `.cache/huggingface/`, dùng lại thay vì tải mới |
| `gl` | Cách vẽ 3D của Chrome. Để trống là tự chọn |

## 7. Khi gặp lỗi

| Hiện tượng | Cách xử lý |
|---|---|
| "npm" không được nhận ra | Chưa cài Node.js, hoặc chưa mở lại cửa sổ lệnh sau khi cài |
| "running scripts is disabled" trong PowerShell | Gõ `npm.cmd` thay cho `npm` |
| ffmpeg ghi LỖI dù vừa cài | Đóng cửa sổ lệnh, mở lại rồi chạy `1-Kiem-Tra-May.bat` |
| "Chưa có Python 3.12 hoặc 3.13" | Chạy `winget install Python.Python.3.12` rồi chạy lại `0-Cai-Dat.bat` |
| "Kịch bản chưa đúng" | Đọc dòng dưới, lệnh ghi rõ cảnh nào sai và các mã đang có |
| "Không đọc được kich-ban.json" | Thiếu dấu phẩy hoặc ngoặc. Mở bằng VS Code để thấy chỗ gạch đỏ |
| Tải mô hình giọng bị đứt | Chạy lại lệnh cũ, phần đã tải được giữ |
| Máy đơ hoặc hết bộ nhớ khi xuất | Đặt `soTab` là 1 trong `cau-hinh.json` |
| Đọc sai một từ hoặc con số | Viết `{chữ hiện\|chữ đọc}`, ví dụ `{CO₂\|xê ô hai}` |
| Giọng một câu nghe chưa ổn | Thêm `"lan": 1` vào cảnh đó để đọc lại bản khác |
| Vật hiện lệch với lời | Thêm dấu phẩy ở chỗ ngắt hơi, hoặc chỉnh `"@từ+0.2"` |
| Tắt máy giữa chừng | Chạy lại lệnh cũ, phần đã xong được giữ |

## 8. Trước khi đăng

- Nghe trọn clip bằng tai nghe và loa điện thoại. Máy đo được âm lượng, không biết giọng đọc có ngang hay không.
- Kiểm tra lại số liệu khoa học trong lời đọc.
- Bật nhãn "nội dung AI" nếu nền tảng yêu cầu, vì giọng đọc là giọng tổng hợp.
- Remotion miễn phí cho cá nhân và nhóm nhỏ. Công ty lớn hơn cần xem https://www.remotion.dev/license.
