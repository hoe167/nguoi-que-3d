// npm run tap-moi -- ten-tap [--mau hieu-ung-nha-kinh]   tạo tập mới từ một tập có sẵn
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { args, die, opt } from './lib.mjs';
const s = args.find((a) => !a.startsWith('--')),
  m = opt('mau', 'vi-sao-troi-xanh');
if (!s || !/^[a-z0-9-]+$/.test(s)) die('Tên tập chỉ gồm chữ thường không dấu, số và gạch ngang. Ví dụ: vi-sao-nuoc-bien-man');
if (existsSync(`tap/${s}`)) die(`Tập "${s}" đã có`);
if (!existsSync(`tap/${m}/kich-ban.json`)) die(`Không có tập mẫu "${m}"`);
mkdirSync(`tap/${s}`, { recursive: true });
writeFileSync(
  `tap/${s}/kich-ban.json`,
  readFileSync(`tap/${m}/kich-ban.json`, 'utf8')
    .replace(/"slug": "[^"]*"/, `"slug": "${s}"`)
    .replace(/"ten": "[^"]*"/, `"ten": "${s}"`),
);
void copyFileSync;
console.log(`Đã tạo tap/${s}/kich-ban.json (chép từ ${m}). Sửa lời và cảnh trong file đó rồi chạy: npm run lam -- ${s}`);
