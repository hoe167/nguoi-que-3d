# Viết kịch bản

Mỗi tập là một file `tap/<tên-tập>/kich-ban.json`. Mã nhân vật, bối cảnh, đạo cụ tra ở `DANH-MUC.md` và `bang-nhan-vat.png`.

## Khung chung

```json
{
  "slug": "vi-sao-bien-man",
  "ten": "Vì sao nước biển mặn?",
  "phu_de": true,
  "giong": { "ten": "Ngọc Huyền", "toc_do": 1.08, "nghi": 0.1 },
  "nhac": { "file": "vui", "am_luong": 0.13 },
  "canh_quay": [ ]
}
```

- `slug` phải trùng tên thư mục.
- `phu_de`: `true` cho clip kể chuyện, `false` cho clip hướng dẫn dùng thẻ chữ.
- `nhac.file`: `vui`, `chill`, `to_mo`, `am_ap`, `tuoi_sang`, `dong_que`, hoặc `khong`.
- `giong.ten`: mười giọng nên thử trước là Thiện Minh, Ngọc Huyền, Mai Anh, Trúc Ly, Hải Đăng, Adam bựa, Thùy Dung, Thiền Tâm Đức, Quang Sơn, Ngọc Trân. Còn lại: Minh Đức, Phạm Tuyên, Xuân Vĩnh, Thanh Bình, Ngọc Linh, Đoan Trang, Quỳnh Anh, Quốc Tuấn (Bắc); Adam, Thái Sơn, Thục Đoan, Minh Triết, Mỹ Duyên, Đức Trí, Kim Thanh (Nam).

## Một cảnh

```json
{
  "loi": "Nắng làm nước bốc hơi, còn muối thì ở lại.",
  "canh": "bien",
  "troi": "nong",
  "may": ["rong", "trung"],
  "nguoi": [
    { "id": "minh", "x": -0.8, "z": 1, "lam": [[0, "dung"], ["@muối", "chi"]], "mat": "ngac" }
  ],
  "do_vat": [
    { "loai": "mat_troi", "x": 0.5, "y": 4, "z": -26, "r": 1.7, "mat": "vui" },
    { "loai": "hoi_nong", "x": 0, "z": 0, "hien": "@bốc" }
  ],
  "tieng": [{ "am": "song", "to": 0.4, "ca_canh": true }]
}
```

| Trường | Ý nghĩa |
|---|---|
| `loi` | Lời đọc, tối đa 240 ký tự. Độ dài cảnh tự tính theo giọng |
| `dai` | Số giây, dùng khi cảnh không có lời |
| `nghi` | Khoảng lặng cuối cảnh |
| `chuyen` | Cách vào cảnh: bỏ trống là cắt thẳng, `mo` là chồng mờ, `zoom` là phóng vào |
| `may` | Góc máy. Hai góc thì máy đi từ góc đầu tới góc sau |
| `troi` | Đổi giữa cảnh: `[[0, "sang"], ["@biến", "tuyet"]]` |
| `dung` | Hiệu ứng dựng cảnh: `[[0, "trong"], [1, "luoi"], [2, "khoi"], [3, "mau"], [4, "sang"]]` |
| `khung` | Đặt cảnh 3D vào thẻ: `{ "x": 82, "y": 286, "w": 916, "h": 590, "r": 36 }` |
| `file_giong` | Dùng giọng bạn tự thu, đặt file trong thư mục tập |

## Mốc theo từ: phần hay nhất

Chỗ nào cần số giây, viết `"@từ"` thì sự kiện xảy ra đúng lúc từ đó được đọc. Đổi lời, đổi giọng, mọi thứ tự khớp lại.

- `"@muối"`: lúc đọc chữ "muối". Cụm nhiều từ cũng được: `"@mặt đất"`.
- `"@muối+0.3"`, `"@muối-0.2"`: trễ hoặc sớm hơn.
- `"@khí#2"`: lần xuất hiện thứ hai.
- `"@het-0.5"`: nửa giây trước khi hết cảnh.

Vị trí từng từ được tính từ chỗ ngắt hơi thật trong file giọng, rồi chia đều theo số tiếng. Sai số thường nhỏ, nhưng câu dài không có dấu phẩy sẽ lệch hơn. Thêm dấu phẩy nếu thấy lệch.

## Toạ độ

`x` trái âm phải dương, `y` cao, `z` dương là gần người xem. Đơn vị là mét. Góc `rong` thấy khoảng `x` từ -2 đến 2 ở `z = 0`. Với góc `trung` hãy giữ trong -1,5 đến 1,5, góc `gan` trong -1 đến 1. Cảnh `bau_troi` nằm ở độ cao khoảng 5 đến 9, nhớ đặt `y`.

Góc máy: `rong`, `trung`, `gan`, `thap`, `cao`, `trai`, `phai`, `can:na` (cận mặt Na), hoặc tự đặt `{ "p": [0, 2, 9], "n": [0, 1.4, 0], "fov": 36 }` với `p` là chỗ đặt máy, `n` là điểm nhìn.

## Người

`quay: -1` quay mặt sang trái. `noi: true` mấp máy miệng theo giọng. `hien`, `an` là lúc xuất hiện, biến mất. `toi: { "x": 1.5, "luc": 0.5, "trong": 2 }` là đi tới đó. `chu` là chữ trên biển khi `lam` là `cam_bien`. `ao: { "mauAo": "#ff5a5a", "mu": "len" }` đổi trang phục riêng cảnh này.

## Đạo cụ

Đạo cụ nào cũng nhận `x`, `y`, `z`, `xoay` (độ), `co_lon`, `hien`, `an`, `toi`. Riêng một số loại:

| Loại | Thêm |
|---|---|
| `trai_dat` | `mat`: `vui`, `ngu`, `lanh`, `nong`, `buon`, hoặc hai trạng thái `["ngu", "lanh"]` với `doi` là lúc đổi |
| `chan` | `lop` số lớp, `roi` lúc rơi, `bay` lúc bay đi |
| `nhiet_ke` | `muc: [0.4, 0.9]`, `luc` |
| `phan_tu` | `khi`: `CO2`, `CH4`, `H2O`, `N2`, `O2`; `nhan: true` hiện tên |
| `tia_mau` | `tu`, `den` là điểm đầu và cuối, `mau`, `bo` là bước sóng, `mui: true` thêm mũi tên |
| `khi_quyen` | đặt cùng toạ độ và `r` với `trai_dat`; `lop: [1, 5]` dày dần từ lúc `luc` |
| `nha_kinh` | người đứng trong nhà khi `z` lệch từ -0,6 đến 0,8 so với nhà |
| `nuoc` | `cao: [0, 0.4]` nước dâng |
| `bien` | `chu`, `mau`, `nen`, `rong`, `cao`, `luc` |
| `may_tinh` | `chu` gõ dần trên màn hình |

## Thẻ chữ (clip hướng dẫn)

```json
"ui": [
  { "loai": "the", "chu": "Có đổ bóng", "icon": "nha", "tien_do": [2, 4], "luc": "@bóng" },
  { "loai": "the", "chu": "Thiếu bóng", "icon": "bao", "do": true, "luc": "@thiếu", "giu": true }
]
```

`giu: true` để thẻ đổi chữ tại chỗ, không trượt vào lại. `het` là lúc biến mất. `do: true` là thẻ đỏ cảnh báo. Các loại khác (`buoc`, `chu_thich`, `luoi_the`, `kich_ban`, `song_am`, `bang`, `code`, `dong_thoi_gian`, `the_nguoi`, `ba_khung`, `bo_suu_tap`, `chon`, `danh_sach`, `chu_lon`...) đều có ví dụ thật trong `tap/cach-lam-clip/kich-ban.json`.

## Công thức cho clip kể chuyện 25 đến 40 giây

1. **Câu hỏi hoặc giả định ngược đời** (3 đến 5 giây): "Nếu sáng mai hiệu ứng nhà kính biến mất..."
2. **Hậu quả thấy được bằng mắt**: cả phố đóng băng.
3. **Cơ chế**, chia 3 đến 4 cảnh, mỗi cảnh một ý, đổi bối cảnh mỗi 2 đến 4 giây.
4. **Ví von** biến khái niệm thành đồ vật: khí nhà kính là chiếc chăn.
5. **Lật lại**: quá nhiều thì sao.
6. **Câu chốt** ngắn, hình mạnh nhất để cuối.

Mỗi câu 8 đến 16 tiếng. Hình phải diễn đúng điều đang đọc.
