// npm run lam -- <tập> [--nhap]   làm trọn từ kịch bản tới MP4: giọng, âm thanh, xuất, đo kiểm
import { spawnSync } from 'child_process';
import { args, slugArg } from './lib.mjs';
const s = slugArg(),
  x = args.filter((a) => a.startsWith('--'));
for (const [f, ...a] of [
  ['giong', s],
  ['am-thanh', s],
  ['xuat', s, ...x],
  ['do-kiem', s, ...x],
]) {
  console.log(`\n=== ${f} ===`);
  const r = spawnSync(process.execPath, [`scripts/${f}.mjs`, ...a], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
}
