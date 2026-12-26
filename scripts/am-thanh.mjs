// npm run am-thanh -- <tập>   trộn giọng + nhạc (tự nhỏ khi có giọng) + tiếng động thành một file, chuẩn -14 LUFS
import { writeFileSync } from 'fs';
import { FF, die, json, pcm, run, slugArg } from './lib.mjs';
const slug = slugArg(),
  tl = json(`public/tap/${slug}/timeline.json`),
  E = json(`tap/${slug}/kich-ban.json`),
  lib = json('public/am-thanh/nguon.json'),
  SR = 48000,
  N = Math.ceil((tl.frames / tl.fps) * SR),
  L = new Float32Array(N),
  R = new Float32Array(N),
  V = new Float32Array(N);
const find = (k, n) =>
  lib.find((a) => a.loai === k && a.ten === n) ??
  die(
    `Không có ${k} "${n}". Đang có: ${lib
      .filter((a) => a.loai === k)
      .map((a) => a.ten)
      .join(', ')}`,
  );
const cache = {},
  load = (f) => (cache[f] ??= pcm(f, 2));
const put = (x, at, g, max) => {
  const o = Math.round(at * SR),
    n = Math.min(x.length / 2, max ? max * SR : 1e12),
    fo = Math.min(SR * 0.25, n * 0.3);
  for (let i = 0; i < n; i++) {
    const j = o + i;
    if (j < 0 || j >= N) continue;
    const e = max && i > n - fo ? (n - i) / fo : 1;
    L[j] += x[2 * i] * g * e;
    R[j] += x[2 * i + 1] * g * e;
  }
};
for (const s of tl.shots)
  if (s.voice) {
    const v = s.voice,
      x = pcm(
        v.f,
        1,
        SR,
        (v.sp !== 1 ? `atempo=${v.sp},` : '') +
          'highpass=f=75,equalizer=f=3400:t=q:w=1.1:g=2,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=120:makeup=2',
      ),
      o = Math.round((s.from / tl.fps + v.lead - v.cut) * SR);
    let p = 0;
    for (const q of x) p = Math.max(p, Math.abs(q));
    const g = 0.72 / (p || 1),
      a = Math.round((v.cut - 0.03) * SR),
      z = Math.round((v.cut + v.len + 0.08) * SR);
    for (let i = Math.max(0, a); i < Math.min(x.length, z); i++) {
      const f = Math.min(1, (i - a) / 700, (z - i) / 1800),
        j = o + i;
      if (j >= 0 && j < N) V[j] += x[i] * g * f;
    }
  }
const M = { file: 'chill', am_luong: 0.2, ...E.nhac },
  auto = E.tu_dong_tieng !== false,
  ds = [];
if (M.file !== 'khong') {
  const m = load(find('nhac', M.file).file),
    n = m.length / 2,
    X = Math.min(SR * 2, n / 4),
    st = Math.round((M.bat_dau ?? 0) * SR),
    per = n - st - X;
  let pk = 0,
    sq = 0;
  for (let i = st * 2; i < m.length; i += 7) sq += m[i] ** 2;
  const nr = 0.16 / Math.sqrt(sq / ((m.length - st * 2) / 7) || 1);
  let env = 0;
  const duck = new Float32Array(Math.ceil(N / 480));
  for (let k = 0; k < duck.length; k++) {
    let p = 0;
    for (let i = k * 480; i < Math.min(N, k * 480 + 480); i += 4) p = Math.max(p, Math.abs(V[i]));
    env = p > 0.06 ? Math.min(1, env + 0.16) : Math.max(0, env - 0.02);
    duck[k] = 1 - 0.52 * env;
  }
  for (let i = 0; i < N; i++) {
    const q = i % per,
      a = st + q;
    let l = m[2 * a],
      r = m[2 * a + 1];
    if (i >= per && q < X) {
      const w = q / X,
        b = st + per + q;
      l = l * w + m[2 * b] * (1 - w);
      r = r * w + m[2 * b + 1] * (1 - w);
    }
    const g = M.am_luong * 2.4 * nr * duck[Math.floor(i / 480)] * Math.min(1, i / (SR * 0.4), (N - i) / (SR * 1.6));
    L[i] += l * g;
    R[i] += r * g;
  }
  void pk;
}
const sfx = (n, at, g = 1, max) => {
  const a = find('tieng', n),
    x = load(a.file);
  let p = 0;
  for (let i = 0; i < x.length; i += 3) p = Math.max(p, Math.abs(x[i]));
  put(x, at, (0.34 * g) / (p || 1), max);
  ds.push(`${at.toFixed(2)}s ${n}`);
};
for (const s of tl.shots) {
  const T = s.from / tl.fps,
    D = s.frames / tl.fps;
  for (const q of s.tieng ?? []) sfx(q.am, T + (q.luc ?? 0), q.to ?? 1, q.dai ?? (q.ca_canh ? D : undefined));
  if (!auto) continue;
  if (s.chuyen === 'zoom') sfx('vut', T - 0.12, 0.6);
  if (s.chuyen === 'mo') sfx('vut_nhe', T - 0.1, 0.4);
  (s.dung ?? []).forEach(([l], i) => i && sfx('vut_manh', T + l, 0.55));
  for (const u of s.ui ?? []) {
    const a = T + (u.luc ?? 0);
    if (['the', 'buoc'].includes(u.loai) && !u.giu) sfx(u.do ? 'sai' : 'pop', a, u.do ? 0.45 : 0.5);
    if (['luoi_the', 'chu_thich', 'the_nguoi', 'danh_sach', 'ba_khung'].includes(u.loai))
      (u.muc ?? []).forEach((m, i) => sfx('bup', a + (m.luc ?? i * 0.5), 0.45));
    if (u.loai === 'bang') (u.hang ?? []).forEach((h, i) => sfx('cham', a + (h[2] ?? i * 0.7), 0.55));
    if (['kich_ban', 'code'].includes(u.loai))
      for (let i = 0; i < 26; i++) {
        const b = a + 0.35 + i * 0.075 + ((i * 7) % 5) * 0.008;
        if (b < T + D) sfx('go', b, 0.13 + 0.05 * (i % 3));
      }
    if (u.loai === 'chon') sfx('cham', a + (u.chon_luc ?? 1), 0.9);
  }
  for (const o of s.do_vat ?? []) if (o.hien !== undefined) sfx('bup', T + o.hien, 0.45);
  for (const o of s.nguoi ?? []) if (o.hien !== undefined) sfx('pop', T + o.hien, 0.45);
}
const buf = Buffer.alloc(N * 8);
for (let i = 0; i < N; i++) {
  buf.writeFloatLE(L[i] + V[i], i * 8);
  buf.writeFloatLE(R[i] + V[i], i * 8 + 4);
}
const raw = ['-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-'],
  out = `public/tap/${slug}/am-thanh.wav`;
const m1 = run(FF, ['-hide_banner', '-nostats', ...raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'], {
    input: buf,
  }).stderr.toString(),
  j = JSON.parse(m1.slice(m1.lastIndexOf('{'), m1.lastIndexOf('}') + 1));
const g = -14 - +j.input_i;
run(
  FF,
  [
    '-v',
    'error',
    '-y',
    ...raw,
    '-af',
    `volume=${g.toFixed(2)}dB,alimiter=limit=0.79:attack=3:release=60:level=false,aresample=48000`,
    '-c:a',
    'pcm_s16le',
    out,
  ],
  { input: buf },
);
writeFileSync(`tap/${slug}/tieng-da-dung.txt`, ds.join('\n'));
console.log(`${out}: ${(N / SR).toFixed(1)}s, nhạc ${M.file}, ${ds.length} tiếng động, trước chỉnh ${j.input_i} LUFS`);
