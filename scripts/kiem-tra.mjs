// npm run kiem-tra            kiểm tra máy   |   npm run kiem-tra -- <tập>   kiểm tra kịch bản
import { existsSync } from 'fs';
import { args, CHROME, coLenh, die, FF, FP, PY } from './lib.mjs';
const s = args.find((a) => !a.startsWith('--'));
if (s) {
  const { kiemKichBan } = await import('./kich-ban.mjs');
  if (!existsSync(`tap/${s}/kich-ban.json`)) die(`Không có tap/${s}/kich-ban.json`);
  const { E, bad } = await kiemKichBan(s);
  if (bad.length) die('Kịch bản chưa đúng:\n - ' + bad.join('\n - '));
  console.log(`ĐẠT: ${E.canh_quay.length} cảnh, ${E.canh_quay.map((c) => c.loi ?? '').join(' ').length} ký tự lời đọc`);
  process.exit(0);
}
const L = [
  ['Node.js từ 20 trở lên', +process.versions.node.split('.')[0] >= 20, process.version, 'cài bản LTS ở https://nodejs.org'],
  ['Thư viện Node', existsSync('node_modules/remotion'), 'node_modules', 'npm run cai-dat'],
  ['ffmpeg', coLenh(FF), FF, 'Windows: winget install Gyan.FFmpeg | macOS: brew install ffmpeg | Linux: sudo apt install ffmpeg'],
  ['ffprobe', coLenh(FP), FP, 'đi kèm ffmpeg'],
  ['Giọng đọc VieNeu-TTS', !!PY && coLenh(PY, ['--version']), PY ?? 'chưa cài', 'npm run cai-dat'],
  ['Chrome dựng hình', true, CHROME ?? 'Remotion tự tải ở lần dựng đầu tiên'],
  ['Âm thanh', existsSync('public/am-thanh/nguon.json'), 'public/am-thanh', 'tải lại repo'],
];
for (const [k, ok, v, sua] of L) console.log(`${ok ? 'ĐẠT ' : 'LỖI '} ${k}: ${v}${ok ? '' : `\n     cách sửa: ${sua}`}`);
process.exit(L.every((x) => x[1]) ? 0 : 1);
