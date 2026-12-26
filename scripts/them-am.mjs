// npm run them-am -- <file> --ten mua_rao --loai tieng --tac-gia "Tên" --nguon https://...   thêm nhạc hoặc tiếng động CC0, có ghi nguồn
import { createHash } from 'crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'fs';
import path from 'path';
import { args, die, FP, json, opt, run, save } from './lib.mjs';
const f = args[0],
  ten = opt('ten'),
  loai = opt('loai', 'tieng'),
  tac_gia = opt('tac-gia'),
  nguon = opt('nguon');
if (!f || !existsSync(f)) die('Cần đường dẫn file âm thanh ở đầu lệnh');
if (!/^[a-z0-9_]+$/.test(ten ?? '')) die('--ten chỉ gồm chữ thường không dấu, số và gạch dưới');
if (!['nhac', 'tieng'].includes(loai)) die('--loai là nhac hoặc tieng');
if (!tac_gia || !nguon) die('Cần --tac-gia và --nguon (trang ghi giấy phép CC0) để giữ hồ sơ bản quyền');
const S = json('public/am-thanh/nguon.json');
if (S.some((a) => a.ten === ten && a.loai === loai)) die(`Đã có ${loai} "${ten}"`);
const o = `public/am-thanh/${loai}/${ten}${path.extname(f).toLowerCase()}`,
  giay = +run(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout;
if (!giay) die('Không đọc được âm thanh trong file này');
mkdirSync(path.dirname(o), { recursive: true });
copyFileSync(f, o);
S.push({ ten, loai, file: o, tac_gia, giay_phep: 'CC0-1.0', nguon, giay, sha256: createHash('sha256').update(readFileSync(o)).digest('hex') });
save('public/am-thanh/nguon.json', JSON.stringify(S, null, 1));
console.log(`${o} (${giay.toFixed(1)}s). Dùng trong kịch bản: ${loai === 'nhac' ? `"nhac": {"file": "${ten}"}` : `{"am": "${ten}"}`}`);
