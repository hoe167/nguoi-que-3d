# Người que 3D

Bộ dựng clip dọc 1080 x 1920 với nhân vật người que phẳng đứng trong bối cảnh 3D. Bạn viết một file kịch bản, máy tự đọc giọng tiếng Việt, dựng cảnh, chạy phụ đề, ghép nhạc và xuất MP4. Không cần biết Blender hay After Effects, mọi thứ chạy trên máy bạn.

![Clip mẫu: hiệu ứng nhà kính](tai-lieu/anh/demo.gif)

**[Xem clip mẫu có tiếng (45 giây)](https://github.com/hoe167/nguoi-que-3d/releases/latest)** · [Hướng dẫn chi tiết](HUONG%20DAN%20SU%20DUNG.md) · [Cách viết kịch bản](tai-lieu/VIET-KICH-BAN.md)

*English: a script-to-video kit for vertical explainer clips, with flat stick figures in 3D scenes, Vietnamese text-to-speech and word-timed animation. Built on Remotion and Three.js. Docs are in Vietnamese.*

## Có gì trong này

- 11 nhân vật vẽ riêng, 27 động tác, 11 cảm xúc
- 9 bối cảnh: phố cổ, làng quê, phòng ngủ, nhà máy, bầu trời, vũ trụ, bãi biển...
- 50 đạo cụ, 10 kiểu trời, 18 loại thẻ chữ
- 25 giọng đọc tiếng Việt của [VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS), chạy ngay trên máy
- 6 bản nhạc và 28 tiếng động giấy phép CC0
- Hình khớp theo từng từ: viết `"@nóng"` là sự kiện xảy ra đúng lúc giọng đọc tới chữ "nóng"

![Dàn nhân vật, cảm xúc và động tác](tai-lieu/bang-nhan-vat.png)

## Cài đặt

Cần [Node.js](https://nodejs.org) 20 trở lên, Python 3.12 hoặc 3.13, ffmpeg, và khoảng 4 GB ổ đĩa trống. Trên Windows có thể cài cả ba bằng:

```powershell
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Gyan.FFmpeg
```

Mở cửa sổ lệnh mới rồi chạy:

```powershell
git clone https://github.com/hoe167/nguoi-que-3d.git
cd nguoi-que-3d
npm.cmd run cai-dat
npm.cmd run lam -- hieu-ung-nha-kinh --nhap
```

Lần đầu máy tải mô hình giọng khoảng 1 GB. Xong thì bản nháp nằm ở `output/hieu-ung-nha-kinh/`. Bỏ `--nhap` để xuất bản đẹp.

Bộ này được làm và chạy thử trên Windows 10. macOS và Linux chưa thử; ở đó dùng `npm` thay cho `npm.cmd`.

## Làm clip của bạn

**Nhờ AI.** Mở thư mục trong Claude Code, Codex hoặc công cụ tương tự rồi nói:

> Làm tập mới 30 giây: vì sao nước biển mặn. Giọng Ngọc Huyền, nhạc vui.

AI đọc [AGENTS.md](AGENTS.md) và làm theo quy trình có sẵn.

**Tự làm.** Bấm đúp các file `.bat` từ 0 đến 4, hoặc dùng lệnh:

```powershell
npm.cmd run tap-moi -- vi-sao-bien-man
npm.cmd run lam -- vi-sao-bien-man --nhap
npm.cmd run lam -- vi-sao-bien-man
```

Giữa lệnh thứ nhất và thứ hai, sửa `tap/vi-sao-bien-man/kich-ban.json`. Một cảnh trông như sau:

```json
{
  "loi": "Nắng làm nước bốc hơi, còn muối thì ở lại.",
  "canh": "bien",
  "nguoi": [{ "id": "minh", "x": -0.8, "z": 1, "lam": [[0, "dung"], ["@muối", "chi"]], "mat": "ngac" }],
  "do_vat": [{ "loai": "hoi_nong", "x": 0, "z": 0, "hien": "@bốc" }]
}
```

## Tài liệu

| File | Dành cho |
|---|---|
| [HUONG DAN SU DUNG.md](HUONG%20DAN%20SU%20DUNG.md) | Người mới: cài đặt, làm clip đầu tiên, xử lý lỗi |
| [tai-lieu/VIET-KICH-BAN.md](tai-lieu/VIET-KICH-BAN.md) | Mọi trường trong file kịch bản |
| [tai-lieu/DANH-MUC.md](tai-lieu/DANH-MUC.md) | Mã nhân vật, bối cảnh, đạo cụ, âm thanh |
| [tai-lieu/PHONG-CACH.md](tai-lieu/PHONG-CACH.md) | Vì sao kiểu clip này cuốn, nhịp và bố cục |
| [AGENTS.md](AGENTS.md) | Luật chung cho AI |
| [workflows/](workflows/) | Bốn quy trình từng bước |
| [.claude/skills/](.claude/skills/) | Hai skill cho Claude Code |

## Giấy phép

Mã nguồn, nhân vật và kịch bản mẫu: [MIT](LICENSE). Nhạc và tiếng động: CC0. Phông Be Vietnam Pro: OFL. Remotion có [giấy phép riêng](https://www.remotion.dev/license): miễn phí cho cá nhân và nhóm nhỏ, công ty lớn hơn phải mua. Chi tiết ở [NGUON-VA-GIAY-PHEP.md](NGUON-VA-GIAY-PHEP.md).
