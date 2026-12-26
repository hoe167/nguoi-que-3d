// npm run xem-anh -- <tập>                 mỗi cảnh một ảnh (giữa cảnh)
// npm run xem-anh -- <tập> --giay 3,4.5,8  đúng các giây này   | --canh 5  8 ảnh trải đều cảnh 5 | --rong 540 | --goc: lưu từng ảnh
import { mkdirSync, rmSync } from 'fs';
import { renderStill } from '@remotion/renderer';
import { CFG, FF, args, flag, json, open, opt, pool, run, slugArg } from './lib.mjs';
const slug = slugArg(),
  tl = json(`public/tap/${slug}/timeline.json`),
  w = +opt('rong', 360),
  at = opt('giay'),
  ca = opt('canh');
void args;
let fr = at
  ? at.split(',').map((s) => Math.min(tl.frames - 1, Math.round(+s * 30)))
  : ca
    ? ca.split(',').flatMap((c) => {
        const s = tl.shots[c - 1],
          n = +opt('so', 8);
        return Array.from({ length: n }, (_, i) => s.from + Math.round(((s.frames - 1) * i) / (n - 1)));
      })
    : tl.shots.map((s) => s.from + Math.floor(s.frames * 0.72));
const d = `output/${slug}/xem`;
rmSync(d, { recursive: true, force: true });
mkdirSync(d, { recursive: true });
const t0 = Date.now(),
  o = await open('Phim', { slug, tieng: false });
await pool(fr, CFG.soTab, async (f, i) => {
  await renderStill({ ...o, frame: f, scale: w / 1080, imageFormat: 'png', output: `${d}/${String(i + 1).padStart(3, '0')}.png` });
});
await o.puppeteerInstance.close({ silent: true });
const c = +opt('cot', Math.min(8, fr.length)),
  per = c * 4;
for (let p = 0; p * per < fr.length; p++)
  run(FF, [
    '-v',
    'error',
    '-y',
    '-start_number',
    String(p * per + 1),
    '-i',
    `${d}/%03d.png`,
    '-frames:v',
    '1',
    '-vf',
    `tile=${c}x${Math.min(4, Math.ceil((fr.length - p * per) / c))}:padding=4`,
    '-q:v',
    '3',
    `${d}/_bang${p + 1}.jpg`,
  ]);
console.log(`${fr.length} ảnh, ${Math.round((Date.now() - t0) / 1000)}s -> ${d}/_bang1.jpg`);
void flag;
process.exit(0);
