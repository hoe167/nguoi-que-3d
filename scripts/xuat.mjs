// npm run xuat -- <tập>          xuất MP4 1080x1920 (chia đoạn 15 giây, dừng giữa chừng chạy lại sẽ làm tiếp)
// npm run xuat -- <tập> --nhap   bản nháp 540x960 cho nhanh
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'fs';
import { renderMedia } from '@remotion/renderer';
import { CFG, FF, die, flag, hash, json, open, run, slugArg, srcHash } from './lib.mjs';
const slug = slugArg(),
  nhap = flag('nhap'),
  tlf = `public/tap/${slug}/timeline.json`;
if (!existsSync(tlf)) die(`Chưa có timeline. Chạy: npm run giong -- ${slug}`);
const tl = json(tlf),
  wav = `public/${tl.audio}`,
  d = `output/${slug}/doan${nhap ? '-nhap' : ''}`;
mkdirSync(d, { recursive: true });
const SEG = 450,
  src = srcHash(),
  n = Math.ceil(tl.frames / SEG);
/** mỗi đoạn có dấu vân tay riêng: chỉ đoạn có cảnh thay đổi mới phải làm lại */
const list = Array.from({ length: n }, (_, i) => {
  const a = i * SEG,
    z = Math.min(tl.frames, a + SEG) - 1,
    sh = tl.shots.map((s, j) => [j, s]).filter(([, s]) => s.from <= z && s.from + s.frames + 10 > a),
    im = sh
      .flatMap(([, s]) => (s.ui ?? []).flatMap((u) => [...[u.anh ?? []].flat(), ...(u.muc ?? []).map((m) => m.anh).filter(Boolean)]))
      .map((f) => (existsSync(`public/${f}`) ? hash(readFileSync(`public/${f}`)) : ''));
  return { a, z, f: `${d}/${String(i).padStart(3, '0')}-${hash(src, JSON.stringify(sh), ...im, nhap)}.mp4` };
});
const keep = new Set(list.map((x) => x.f.split('/').pop()));
for (const f of readdirSync(d)) if (!keep.has(f)) rmSync(`${d}/${f}`);
const todo = list.filter((x) => !existsSync(x.f)),
  t0 = Date.now();
if (todo.length) {
  console.log(`Dựng ${todo.length}/${n} đoạn...`);
  const o = await open('Phim', { slug, tieng: false });
  let k = 0;
  for (const x of todo) {
    const tmp = x.f.replace('.mp4', '.tam.mp4');
    await renderMedia({
      ...o,
      codec: 'h264',
      crf: nhap ? 24 : 17,
      x264Preset: nhap ? 'veryfast' : 'medium',
      scale: nhap ? 0.5 : 1,
      pixelFormat: 'yuv420p',
      colorSpace: 'bt709',
      imageFormat: 'jpeg',
      jpegQuality: 94,
      muted: true,
      concurrency: CFG.soTab,
      frameRange: [x.a, x.z],
      outputLocation: tmp,
    });
    renameSync(tmp, x.f);
    const s = (Date.now() - t0) / 1000;
    k++;
    console.log(`  ${k}/${todo.length}  ${Math.round(s)}s, còn khoảng ${Math.round((s / k) * (todo.length - k))}s`);
  }
  await o.puppeteerInstance.close({ silent: true });
}
const lf = `${d}/ds.txt`;
writeFileSync(lf, list.map((x) => `file '${x.f.split('/').pop()}'`).join('\n'));
const out = `output/${slug}/${slug}${nhap ? '-nhap' : ''}.mp4`;
run(FF, [
  '-v',
  'error',
  '-y',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  lf,
  '-i',
  wav,
  '-map',
  '0:v',
  '-map',
  '1:a',
  '-c:v',
  'copy',
  '-c:a',
  'aac',
  '-b:a',
  '256k',
  '-t',
  String(tl.frames / tl.fps),
  '-movflags',
  '+faststart',
  out + '.tam.mp4',
]);
renameSync(out + '.tam.mp4', out);
rmSync(lf);
void copyFileSync;
console.log(`XONG: ${out} (${Math.round((Date.now() - t0) / 1000)}s)`);
process.exit(0);
