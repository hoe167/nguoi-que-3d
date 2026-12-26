// npm run giong -- <tập>   sinh giọng đọc cho câu mới/đổi, đo nhịp từng từ, tạo timeline
import { cpus } from 'os';
import { existsSync, mkdirSync, copyFileSync } from 'fs';
import { CFG, ROOT, die, hash, json, kho, pcm, pool, PY, runA, save, slugArg } from './lib.mjs';
import { doc, kiemKichBan, moc, tu } from './kich-ban.mjs';
const slug = slugArg(),
  { E, bad } = await kiemKichBan(slug);
if (bad.length) die('Kịch bản chưa đúng:\n - ' + bad.join('\n - '));
const G = { ten: 'Thiện Minh', toc_do: 1.08, nghi: 0.12, ...E.giong },
  FPS = 30,
  dir = `.cache-giong`;
mkdirSync(dir, { recursive: true });
mkdirSync(`public/tap/${slug}`, { recursive: true });
const S = E.canh_quay.map((s) => {
  if (!s.loi) return null;
  if (s.file_giong) return { f: `tap/${slug}/${s.file_giong}` };
  const text = doc(s.loi),
    voice = s.giong ?? G.ten;
  return { f: `${dir}/${hash(text, voice, s.lan ?? 0)}.wav`, text, voice };
});
const need = [...new Map(S.filter((x) => x?.text && !existsSync(x.f)).map((x) => [x.f, x])).values()];
if (need.length) {
  if (!PY) die('Chưa cài giọng đọc. Chạy: npm run cai-dat');
  const n = need.length > 8 && cpus().length >= 8 ? 2 : 1;
  console.log(`Sinh ${need.length} câu bằng ${n} tiến trình...`);
  await pool(
    Array.from({ length: n }, (_, i) => i),
    n,
    async (i) => {
      const f = `.tmp/viec${process.pid}_${i}.json`;
      save(
        f,
        need.filter((_, j) => j % n === i).map((x) => ({ text: x.text, voice: x.voice, out: x.f })),
      );
      await runA(PY, ['scripts/tao-giong.py', f, ...(CFG.khoTaiNguyen ? [kho('VieNeu-TTS'), kho('.cache/huggingface')] : [])], { cwd: ROOT });
    },
  ).catch((e) => die('Sinh giọng thất bại: ' + e.message));
}
/** Tìm chỗ ngắt hơi thật trong WAV rồi chia thời gian cho từng từ theo số âm tiết. */
const align = (x, words, SR = 48000) => {
  const H = 480,
    n = Math.floor(x.length / H),
    e = new Float32Array(n);
  let mx = 0;
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < H; j++) s += x[i * H + j] ** 2;
    e[i] = Math.sqrt(s / H);
    mx = Math.max(mx, e[i]);
  }
  const th = mx * 0.045,
    on = (i) => e[i] > th;
  let a = 0,
    z = n - 1;
  while (a < n && !on(a)) a++;
  while (z > a && !on(z)) z--;
  const sil = [];
  for (let i = a, st = -1; i <= z; i++) {
    if (!on(i)) {
      if (st < 0) st = i;
    } else if (st >= 0) {
      if (i - st >= 7) sil.push([st, i]);
      st = -1;
    }
  }
  const ph = [[]];
  for (const w of words) {
    ph[ph.length - 1].push(w);
    if (/[,.!?…:;]$/.test(w.w)) ph.push([]);
  }
  if (!ph[ph.length - 1].length) ph.pop();
  const tot = words.reduce((s, w) => s + w.n, 0) || 1;
  const cuts = [];
  let acc = 0,
    from = 0;
  for (let p = 0; p < ph.length - 1; p++) {
    acc += ph[p].reduce((s, w) => s + w.n, 0);
    const ex = a + ((z - a) * acc) / tot;
    let best = -1,
      bs = 1e9;
    for (let i = from; i < sil.length; i++) {
      const m = (sil[i][0] + sil[i][1]) / 2,
        c = Math.abs(m - ex) - (sil[i][1] - sil[i][0]) * 1.6;
      if (Math.abs(m - ex) < 75 && c < bs) {
        bs = c;
        best = i;
      }
    }
    if (best >= 0) {
      cuts.push(sil[best]);
      from = best + 1;
    } else cuts.push(null);
  }
  const out = [];
  let p0 = 0,
    st = a;
  const flush = (p1, en) => {
    const ws = ph.slice(p0, p1 + 1).flat(),
      T = ws.reduce((s, w) => s + w.n, 0);
    let c = st;
    for (const w of ws) {
      const d = ((en - st) * w.n) / T;
      out.push({ w: w.w, t: (c * H) / SR, d: (d * H) / SR });
      c += d;
    }
  };
  cuts.forEach((c, i) => {
    if (c) {
      flush(i, c[0]);
      p0 = i + 1;
      st = c[1];
    }
  });
  flush(ph.length - 1, z + 1);
  return { out, a: (a * H) / SR, z: ((z + 1) * H) / SR, e, mx };
};
let from = 0;
const shots = E.canh_quay.map((s, i) => {
  let words = [],
    loud = [],
    dur = s.dai ?? 0,
    voice = null;
  if (S[i]) {
    if (!existsSync(S[i].f)) die(`Cảnh ${i + 1}: thiếu file giọng ${S[i].f}`);
    const sp = s.file_giong ? 1 : (s.toc_do ?? G.toc_do),
      x = pcm(S[i].f, 1, 48000, sp !== 1 ? `atempo=${sp}` : undefined),
      A = align(x, tu(s.loi)),
      lead = s.cho ?? 0.06;
    words = A.out.map((w) => ({ ...w, t: +(w.t - A.a + lead).toFixed(3), d: +w.d.toFixed(3) }));
    const len = A.z - A.a;
    dur = Math.max(dur, lead + len + (s.nghi ?? G.nghi));
    voice = { f: S[i].f, sp, cut: A.a, len, lead };
    const N = Math.ceil(dur * FPS);
    loud = Array.from({ length: N }, (_, f) => {
      const k = Math.round((f / FPS - lead + A.a) * 100);
      let m = 0;
      for (let j = 0; j < 4; j++) m += (A.e[k + j] ?? 0) / 4;
      return +Math.min(1, (m / A.mx) * 1.5).toFixed(2);
    });
  }
  const frames = Math.max(2, Math.round(dur * FPS)),
    T = frames / FPS,
    res = (v, k) => {
      if (typeof v === 'string' && v.startsWith('@') && k !== 'loi') {
        const m = moc(v, s.loi ?? '');
        return +Math.max(0, (m[0] < 0 ? T : words[m[0]].t) + m[1]).toFixed(3);
      }
      if (Array.isArray(v)) return v.map((q) => res(q));
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([a, b]) => [a, res(b, a)]));
      return v;
    };
  const o = { phu_de: E.phu_de ?? false, ...res(s), from, frames, words, loud, voice };
  from += frames;
  return o;
});
for (const o of shots)
  for (const u of o.ui ?? [])
    for (const f of [...(Array.isArray(u.anh) ? u.anh : u.anh ? [u.anh] : []), ...(u.muc ?? []).map((m) => m.anh).filter(Boolean)])
      if (!existsSync(`public/${f}`)) console.log(`  [chú ý] thiếu ảnh public/${f}`);
save(`public/tap/${slug}/timeline.json`, { slug, ten: E.ten, fps: FPS, w: 1080, h: 1920, frames: from, audio: `tap/${slug}/am-thanh.wav`, shots });
if (!existsSync(`public/tap/${slug}/am-thanh.wav`)) copyFileSync('scripts/im-lang.wav', `public/tap/${slug}/am-thanh.wav`);
console.log(`Timeline: ${shots.length} cảnh, ${(from / FPS).toFixed(1)} giây, giọng ${G.ten}`);
void CFG;
void json;
process.exit(0);
