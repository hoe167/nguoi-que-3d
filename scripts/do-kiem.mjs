// npm run do-kiem -- <tập>   đo file MP4 cuối: khung hình, thời lượng, âm lượng, khung đen/đứng hình, khớp tiếng
import { existsSync } from 'fs';
import { FF, FP, die, flag, json, run, runA, save, slugArg } from './lib.mjs';
void runA;
const slug = slugArg(),
  nh = flag('nhap'),
  f = `output/${slug}/${slug}${nh ? '-nhap' : ''}.mp4`;
if (!existsSync(f)) die('Chưa có ' + f);
const tl = json(`public/tap/${slug}/timeline.json`),
  p = JSON.parse(run(FP, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout),
  v = p.streams.find((s) => s.codec_type === 'video'),
  a = p.streams.find((s) => s.codec_type === 'audio');
const log = run(FF, [
  '-hide_banner',
  '-nostats',
  '-i',
  f,
  '-filter_complex',
  '[0:v]scale=180:-2,split[x][y];[x]blackdetect=d=0.15:pix_th=0.04:pic_th=0.995[o1];[y]freezedetect=n=0.0004:d=1.5[o2];[0:a]ebur128=peak=true[o3]',
  '-map',
  '[o1]',
  '-map',
  '[o2]',
  '-map',
  '[o3]',
  '-f',
  'null',
  '-',
]).stderr.toString();
const I = +log.match(/Integrated loudness:\s+I:\s+(-?[\d.]+)/)[1],
  TP = +log.match(/True peak:\s+Peak:\s+(-?[\d.]+)/)[1],
  den = [...log.matchAll(/black_start:([\d.]+)/g)].map((m) => +m[1]),
  dung = [...log.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]),
  W = nh ? 540 : 1080;
const L = [
  ['Khung hình', `${v.width}x${v.height}`, v.width === W],
  ['Số khung', `${v.nb_frames}/${tl.frames}`, +v.nb_frames === tl.frames],
  ['Tốc độ', v.r_frame_rate, v.r_frame_rate === '30/1'],
  ['Lệch hình và tiếng', `${Math.abs(+v.duration - +a.duration).toFixed(3)}s`, Math.abs(+v.duration - +a.duration) < 0.08],
  ['Âm lượng', `${I} LUFS`, I > -16 && I < -12.5],
  ['Đỉnh thật', `${TP} dBTP`, TP < -0.5],
  ['Khung đen', den.join(', ') || 'không', !den.length],
  ['Đứng hình trên 1,5s', dung.join(', ') || 'không', !dung.length],
  ['Dung lượng', `${(p.format.size / 1e6).toFixed(1)} MB`, true],
];
const s = L.map(([k, x, ok]) => `${ok ? 'ĐẠT ' : 'LỖI '} ${k}: ${x}`).join('\n');
console.log(s);
save(`output/${slug}/ket-qua-do.txt`, s);
process.exit(L.every((x) => x[2]) ? 0 : 1);
