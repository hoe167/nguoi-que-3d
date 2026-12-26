# Quy trình 3: thêm nhân vật, đạo cụ, bối cảnh

| Thêm | Sửa ở | Mẫu để chép |
|---|---|---|
| Nhân vật | `src/engine/cast.ts` | dòng `minh` |
| Kiểu áo, tóc, mũ | `src/engine/character.ts`, các nhánh `switch (sp.ao)`, `sp.toc`, `sp.mu` | nhánh `so_mi` |
| Động tác | `ACTIONS` trong `src/engine/character.ts` | `vay_tay` |
| Đạo cụ | `PROPS` trong `src/engine/props.ts` | `cot_xang` (tĩnh), `nhiet_ke` (động) |
| Bối cảnh | `SETS` trong `src/engine/sets.ts` | `bien` |
| Kiểu trời | `TROI` trong `src/engine/world.ts` | `chieu` |
| Thẻ chữ | `PARTS` trong `src/ui/parts.tsx` | `the` |
| Nhạc, tiếng động | không sửa mã, dùng `npm run them-am` | |

## Nhân vật

```ts
chi_sau: { ten: 'Chị Sáu', cao: 1.62, toc: 'bui', mauToc: '#2c1d22', ao: 'hoa', mauAo: '#3f86dd', mauPhu: '#ffffff', ma: true },
```

`cao` là mét. Trẻ con khoảng 1,1 và thêm `dauTo: 1.2`. `beo` làm thân to hơn. `kinh`, `rau`, `ma`, `khan` bật kính, râu, má hồng, khăn. Các kiểu `toc`, `mu`, `ao` có sẵn ghi trong kiểu `CastSpec` ở đầu `character.ts`.

Tránh màu đen cho quần áo: tay chân vốn màu đen, cả người sẽ thành một khối.

## Đạo cụ

```ts
hop_qua: {
  mo: 'hộp quà, mau',
  f: (p) => {
    const b = new B();
    b.bx(0, 0, 0, 0.6, 0.5, 0.6, p.mau ?? '#e5402f').bx(0, 0.5, 0, 0.66, 0.1, 0.66, '#ffd23f');
    return b.done();
  },
},
```

`B` gom khối thành một lưới: `bx` là hộp đặt trên đất, `cyl` trụ, `sph` cầu, `tube` ống cong. Vật chuyển động thì bọc bằng `up(vat, (t, c) => ...)`, với `t` là thời gian và `c.shotT` là giây trong cảnh. `x`, `y`, `z`, `xoay`, `co_lon`, `hien`, `an`, `toi` đã được xử lý sẵn cho mọi đạo cụ.

## Âm thanh

```
npm run them-am -- tieng-meo.ogg --ten meo --loai tieng --tac-gia "Tên tác giả" --nguon https://trang-ghi-CC0
```

Chỉ nhận CC0. Mở trang nguồn đọc giấy phép trước, đừng đoán.

## Bỏ một nhân vật

1. Tìm mọi chỗ dùng: tìm `"<id>"` và `can:<id>` trong `tap/`.
2. Thay bằng nhân vật khác chưa có trong cùng cảnh, ưu tiên người cao tương đương.
3. Xoá dòng trong `cast.ts`.
4. Chạy `npm run kho-anh` để chụp lại 12 ảnh mẫu.

## Làm xong phần nào cũng phải

```
npm run typecheck
npm run danh-muc
npm run kiem-tra -- <từng tập trong tap/>
```

Rồi đặt thứ vừa thêm vào một cảnh thử và nhìn ảnh bằng `xem-anh`.
