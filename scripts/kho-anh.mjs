// npm run kho-anh   chụp lại 12 ảnh trong public/kho-anh/ từ tap/anh-mau (chạy sau khi đổi nhân vật hoặc bối cảnh)
import { mkdirSync } from 'fs';
import { renderStill } from '@remotion/renderer';
import { CFG, json, open, pool } from './lib.mjs';
const slug = 'anh-mau',
  tl = json(`public/tap/${slug}/timeline.json`),
  o = await open('Phim', { slug, tieng: false });
mkdirSync('public/kho-anh', { recursive: true });
await pool(tl.shots, CFG.soTab, (s, i) =>
  renderStill({
    ...o,
    frame: s.from + Math.floor(s.frames * 0.72),
    scale: 0.5,
    imageFormat: 'jpeg',
    jpegQuality: 90,
    output: `public/kho-anh/${String(i + 1).padStart(2, '0')}.jpg`,
  }),
);
await o.puppeteerInstance.close({ silent: true });
console.log(`${tl.shots.length} ảnh -> public/kho-anh/`);
process.exit(0);
