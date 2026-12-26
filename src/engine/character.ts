import { clamp, lerp, rnd, smooth, TAU } from './util';
/** Nhân vật phẳng vẽ bằng Canvas 2D: đầu tròn to, viền đen đậm, thân hạt đậu, tay chân que. */
export type CastSpec = {
  ten: string;
  cao: number;
  dauTo?: number;
  beo?: number;
  da?: string;
  ma?: boolean;
  kinh?: boolean;
  rau?: boolean;
  khan?: boolean;
  balo?: string;
  giay?: string;
  toc: 'chom' | 'hai_bim' | 're_ngoi' | 'dai' | 'ngan' | 'bui' | 'xu' | 'troc';
  mauToc: string;
  mu?: 'non_la' | 'bao_ho' | 'bao_hiem' | 'dau_bep' | 'ket' | 'len';
  mauMu?: string;
  ao: 'thun' | 'vay' | 'so_mi' | 'hoodie' | 'ba_ba' | 'hoa' | 'phan_quang' | 'khoac' | 'nhung' | 'tap_de' | 'blouse' | 'dong_phuc' | 'soc';
  mauAo: string;
  mauPhu: string;
};
type P2 = [number, number];
/** Đơn vị: chiều cao người = 100, gốc ở giữa hai bàn chân, y hướng lên. */
export type Pose = {
  x: number;
  y: number;
  lean: number;
  head: number;
  look: number;
  hl: P2;
  hr: P2;
  fl: P2;
  fr: P2;
  sq: number;
  mouth: number;
  sit: number;
};
export type Mood = 'vui' | 'cuoi' | 'thuong' | 'buon' | 'so' | 'gian' | 'nghi' | 'ngac' | 'met' | 'ngu' | 'thich';
export type Tool = 'cuoc' | 'xeng' | 'bien' | 'dien_thoai' | 'ly' | 'loa' | 'sach' | 'co' | undefined;
const INK = '#17110f',
  SH = 53,
  HIP = 33;
const base = (): Pose => ({ x: 0, y: 0, lean: 0, head: 0, look: 0, hl: [-15, -21], hr: [15, -21], fl: [-5, 0], fr: [5, 0], sq: 0, mouth: 0, sit: 0 });
const s = (t: number, hz: number, ph = 0) => Math.sin((t * hz + ph) * TAU);
/** Tay: toạ độ so với vai mỗi bên. Chân: toạ độ tuyệt đối. t tính bằng giây. */
export const ACTIONS: Record<string, { f: (t: number, k: number) => Partial<Pose>; tool?: Tool; mo?: string }> = {
  dung: {
    mo: 'đứng yên, thở nhẹ',
    f: (t, k) => ({ sq: 0.012 * s(t, 0.45, k), head: 0.03 * s(t, 0.3, k), hl: [-11 + s(t, 0.4, k), -18], hr: [11 - s(t, 0.4, k), -18] }),
  },
  noi: {
    mo: 'nói chuyện, tay diễn tả',
    f: (t, k) => ({
      head: 0.06 * s(t, 0.9, k),
      sq: 0.015 * s(t, 1.6, k),
      mouth: 1,
      hl: [-12, -13 + 5 * s(t, 1.1, k)],
      hr: [13, -9 + 7 * s(t, 1.4, k + 0.3)],
    }),
  },
  vay_tay: { mo: 'vẫy tay chào', f: (t, k) => ({ hl: [-9, -20], hr: [15 + 4.5 * s(t, 2.2), 13], head: 0.07 * s(t, 1.1, k), sq: 0.012 * s(t, 2.2) }) },
  di: {
    mo: 'đi bộ',
    f: (t) => {
      const w = 1.35,
        a = (t * w) % 1,
        g = (p: number): P2 => {
          p %= 1;
          return p < 0.5 ? [lerp(10, -10, p * 2), 0] : [lerp(-10, 10, smooth((p - 0.5) * 2)), 5.5 * Math.sin((p - 0.5) * TAU)];
        };
      return {
        fl: g(a),
        fr: g(a + 0.5),
        hl: [-4 - 9 * s(t, w, 0.25), -18],
        hr: [4 + 9 * s(t, w, 0.25), -18],
        y: 1.3 * Math.abs(s(t, w, 0.1)),
        lean: 0.05,
        look: 0.75,
      };
    },
  },
  chay: {
    mo: 'chạy',
    f: (t) => {
      const w = 2.5,
        g = (ph: number): P2 => [15 * s(t, w, ph), 3 + 9 * Math.max(0, s(t, w, ph - 0.25))];
      return { fl: g(0), fr: g(0.5), hl: [2 + 11 * s(t, w, 0.5), -10], hr: [2 + 11 * s(t, w), -10], y: 4 * Math.abs(s(t, w)), lean: 0.2, look: 0.85 };
    },
  },
  nhay: {
    mo: 'nhảy mừng',
    f: (t) => {
      const j = Math.abs(s(t, 1.05));
      return { y: 13 * j, sq: 0.1 * (1 - j) - 0.03, hl: [-17, 5 + 8 * j], hr: [17, 5 + 8 * j], fl: [-6 - 3 * j, 0], fr: [6 + 3 * j, 0], mouth: 1 };
    },
  },
  reo: {
    mo: 'giơ hai tay reo',
    f: (t, k) => ({
      hl: [-17 + 2 * s(t, 2.4, k), 12],
      hr: [17 - 2 * s(t, 2.4, k), 12],
      y: 1.5 * Math.abs(s(t, 2.4)),
      mouth: 1,
      head: 0.06 * s(t, 1.2, k),
    }),
  },
  lanh: {
    mo: 'co ro run lạnh',
    f: (t, k) => ({
      x: 0.7 * s(t, 11, k),
      hl: [7, -12 + 0.6 * s(t, 12)],
      hr: [-7, -11 - 0.6 * s(t, 12)],
      sq: 0.05,
      head: 0.02 * s(t, 10, k),
      fl: [-3, 0],
      fr: [3, 0],
    }),
  },
  nong: {
    mo: 'nóng, quạt tay',
    f: (t, k) => ({ hl: [-7, -19], hr: [10 + 3.5 * s(t, 4, k), 8], sq: 0.05 + 0.02 * s(t, 0.8, k), head: -0.08, lean: -0.03 }),
  },
  so: { mo: 'hoảng sợ, ôm má', f: (t, k) => ({ x: 0.5 * s(t, 9, k), hl: [-7, 9], hr: [7, 9], sq: 0.04, fl: [-7, 0], fr: [7, 0] }) },
  chi: { mo: 'chỉ tay sang bên', f: (t, k) => ({ hr: [21, 1 + s(t, 1.2, k)], hl: [-9, -19], look: 0.6, lean: 0.04, head: 0.04 * s(t, 0.9, k) }) },
  chi_len: { mo: 'chỉ lên trời', f: (t, k) => ({ hr: [15, 15 + s(t, 1.5, k)], hl: [-9, -19], look: 0.45, head: -0.14 }) },
  nghi: { mo: 'xoa cằm suy nghĩ', f: (t, k) => ({ hr: [-6, 1.5 + 0.7 * s(t, 1, k)], hl: [5, -15], look: 0.35, head: 0.1 + 0.03 * s(t, 0.4, k) }) },
  nhun_vai: { mo: 'nhún vai', f: (t, k) => ({ hl: [-15, -5 + 2 * s(t, 1.1, k)], hr: [15, -5 + 2 * s(t, 1.1, k)], head: 0.13, sq: 0.02 }) },
  cuoc: {
    mo: 'cuốc đất',
    tool: 'cuoc',
    f: (t) => {
      const p = (t * 0.85) % 1,
        q = p < 0.55 ? smooth(p / 0.55) : 1 - smooth((p - 0.55) / 0.16);
      return {
        lean: 0.38 - 0.4 * q,
        hr: [lerp(13, 9, q), lerp(-15, 11, q)],
        hl: [lerp(15, 13, q), lerp(-13, 5, q)],
        fl: [-10, 0],
        fr: [8, 0],
        look: 0.9,
        sq: 0.05 * (1 - q),
      };
    },
  },
  xuc: {
    mo: 'xúc bằng xẻng',
    tool: 'xeng',
    f: (t) => {
      const q = 0.5 + 0.5 * s(t, 0.7);
      return { lean: 0.3 - 0.16 * q, hr: [14, -17 + 12 * q], hl: [11, -11 + 7 * q], fl: [-10, 0], fr: [9, 0], look: 0.9 };
    },
  },
  go_may: {
    mo: 'ngồi gõ máy tính',
    f: (t, k) => ({
      sit: 1,
      y: -12,
      hr: [15, -13 + 1.6 * s(t, 5, k)],
      hl: [19, -13 + 1.6 * s(t, 5, k + 0.4)],
      fl: [13, 0],
      fr: [17, 0],
      look: 0.9,
      lean: 0.05,
      head: 0.03 * s(t, 0.7, k),
    }),
  },
  ngoi: {
    mo: 'ngồi ghế',
    f: (t, k) => ({ sit: 1, y: -12, hr: [11, -18], hl: [5, -18], fl: [12, 0], fr: [17, 0], look: 0.5, head: 0.04 * s(t, 0.5, k) }),
  },
  om: {
    mo: 'giơ tay về phía trước, đỡ hoặc đắp',
    f: (t, k) => ({ hr: [18, -4 + 2 * s(t, 1.3, k)], hl: [15, -8 + 2 * s(t, 1.3, k + 0.2)], look: 0.85, lean: 0.12 }),
  },
  day: {
    mo: 'đẩy vật nặng',
    f: (t) => ({ hr: [19, -2], hl: [17, -7], lean: 0.32 + 0.04 * s(t, 1.2), look: 0.95, fl: [-15 + 3 * s(t, 1.2), 0], fr: [1, 0] }),
  },
  gian: {
    mo: 'tức giận, nắm tay',
    f: (t, k) => ({
      hl: [-12, -13 + 1.5 * s(t, 8, k)],
      hr: [12, -13 + 1.5 * s(t, 8, k + 0.5)],
      x: 0.35 * s(t, 13),
      lean: 0.04,
      fl: [-8, 0],
      fr: [8, 0],
      mouth: 0.6,
    }),
  },
  buon: { mo: 'buồn, cúi đầu', f: (t, k) => ({ head: 0.2, sq: 0.05 + 0.01 * s(t, 0.3, k), hl: [-5, -22], hr: [5, -22], lean: 0.05 }) },
  cam_bien: { mo: 'giơ tấm biển', tool: 'bien', f: (t, k) => ({ hr: [18, 5 + 1.5 * s(t, 1.2, k)], hl: [-9, -18], head: 0.05 * s(t, 1.2, k) }) },
  xem_dt: { mo: 'xem điện thoại', tool: 'dien_thoai', f: (t, k) => ({ hr: [8, -7 + 0.5 * s(t, 0.8, k)], hl: [-7, -20], head: 0.12, look: 0.5 }) },
  uong: {
    mo: 'uống nước',
    tool: 'ly',
    f: (t) => {
      const q = smooth(0.5 + 0.9 * s(t, 0.3));
      return { hr: [lerp(11, 0, q), lerp(-10, 5, q)], hl: [-8, -20], head: -0.12 * q, look: 0.4 };
    },
  },
  phat_loa: { mo: 'nói loa', tool: 'loa', f: (t, k) => ({ hr: [9, 3], hl: [-14, -4 + 4 * s(t, 1.4, k)], look: 0.7, mouth: 1, lean: -0.05 }) },
  doc_sach: { mo: 'đọc sách', tool: 'sach', f: (t, k) => ({ hr: [7, -9], hl: [2, -9], head: 0.13 + 0.02 * s(t, 0.4, k), look: 0.25 }) },
};
export const blendPose = (a: Pose, b: Pose, k: number): Pose => {
  const o = { ...a } as Record<string, unknown>;
  for (const n in b) {
    const u = (a as never)[n],
      v = (b as never)[n] as number | P2;
    o[n] = Array.isArray(v) ? [lerp((u as P2)[0], v[0], k), lerp((u as P2)[1], v[1], k)] : lerp(u as number, v, k);
  }
  return o as unknown as Pose;
};
export const poseAt = (list: { t: number; ten: string }[], t: number, seed: number): { pose: Pose; tool: Tool; action: string } => {
  let i = 0;
  while (i + 1 < list.length && list[i + 1].t <= t) i++;
  const get = (n: string): Pose => ({ ...base(), ...(ACTIONS[n] ?? ACTIONS.dung).f(t + rnd(seed, 3), rnd(seed, 5)) });
  const cur = list[i],
    k = i ? smooth((t - cur.t) / 0.28) : 1,
    pose = k < 1 ? blendPose(get(list[i - 1].ten), get(cur.ten), k) : get(cur.ten);
  return { pose, tool: (k > 0.4 || !i ? ACTIONS[cur.ten] : ACTIONS[list[i - 1].ten])?.tool, action: cur.ten };
};
const ik = (a: P2, b: P2, len: number, dir: number): P2 => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.hypot(dx, dy) || 0.01,
    h = Math.sqrt(Math.max(0, (len * len - d * d) / 4));
  return [(a[0] + b[0]) / 2 - (dy / d) * h * dir, (a[1] + b[1]) / 2 + (dx / d) * h * dir];
};
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16),
    f = (v: number) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
export type DrawOpt = {
  pose: Pose;
  mood: Mood;
  tool?: Tool;
  toolText?: string;
  t: number;
  seed: number;
  talk?: number;
  chuThich?: number;
  tach?: number;
};
/** Vẽ vào ctx đã đặt sẵn: 1 đơn vị = px pixel, gốc toạ độ ở chân. */
export const drawCharacter = (c: CanvasRenderingContext2D, sp: CastSpec, o: DrawOpt, px: number) => {
  const { pose: p, t } = o,
    HS = sp.dauTo ?? 1,
    F = sp.beo ?? 1,
    skin = sp.da ?? '#fbf8f4',
    X = o.tach ?? 0;
  c.save();
  c.scale(px, -px);
  c.lineJoin = c.lineCap = 'round';
  const line = (pts: P2[], w: number, col = INK) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(...pts[0]);
    if (pts.length === 3) {
      const [a, b, d] = pts;
      c.quadraticCurveTo(2 * b[0] - (a[0] + d[0]) / 2, 2 * b[1] - (a[1] + d[1]) / 2, d[0], d[1]);
    } else for (const q of pts.slice(1)) c.lineTo(...q);
    c.stroke();
  };
  const fillS = (fill: string | CanvasGradient, w = 1.25) => {
    c.fillStyle = fill;
    c.fill();
    if (w) {
      c.strokeStyle = INK;
      c.lineWidth = w;
      c.stroke();
    }
  };
  const ell = (x: number, y: number, a: number, b: number, r = 0) => {
    c.beginPath();
    c.ellipse(x, y, a, b, r, 0, TAU);
  };
  const hipY = HIP + p.y - p.sq * 60,
    bx = p.x;
  // chân
  const foot = (f: P2): P2 => [f[0] + bx * 0.4, f[1] + 1.6 + (p.sit ? 0 : p.y > 2 ? p.y * 0.9 : 0)];
  const legs: [P2, P2, number][] = [
    [[-3.6 * F + bx, hipY], foot(p.fl), -1],
    [[3.6 * F + bx, hipY], foot(p.fr), 1],
  ];
  legs.forEach(([a, f, d], i) => {
    const ox = X * (i ? 9 : -9),
      oy = X * -3;
    const A: P2 = [a[0] + ox, a[1] + oy],
      B: P2 = [f[0] + ox, f[1] + oy],
      turn = Math.abs(p.look) > 0.5 ? 1 : d * 0.35;
    line([A, ik(A, B, 34, turn), B], 2.5);
    ell(B[0] + p.look * 1.4, B[1], 3.1, 1.9);
    fillS(sp.giay ?? '#fbf8f4', 1);
  });
  // thân: xoay quanh hông
  c.save();
  c.translate(bx, hipY);
  c.rotate(-p.lean);
  c.scale(1 + p.sq * 1.2, 1 - p.sq * 1.6);
  const bw = 8.4 * F,
    bh = SH + 4 - HIP,
    body = () => {
      c.beginPath();
      c.moveTo(-bw * 0.72, bh);
      c.bezierCurveTo(-bw * 1.05, bh * 0.8, -bw * 1.18, bh * 0.25, -bw * 0.92, -1);
      c.bezierCurveTo(-bw * 0.7, -4.4, bw * 0.7, -4.4, bw * 0.92, -1);
      c.bezierCurveTo(bw * 1.18, bh * 0.25, bw * 1.05, bh * 0.8, bw * 0.72, bh);
      c.closePath();
    };
  if (sp.balo) {
    c.beginPath();
    c.roundRect(-bw * 1.55 - p.look * 3, 3, bw * 1.5, bh * 0.8, 3);
    fillS(sp.balo, 1.2);
  }
  if (sp.ao === 'vay' || sp.ao === 'blouse') {
    c.beginPath();
    c.moveTo(-bw * 0.7, 6);
    c.lineTo(-bw * 1.42, -6.5);
    c.quadraticCurveTo(0, -9.5, bw * 1.42, -6.5);
    c.lineTo(bw * 0.7, 6);
    c.closePath();
    fillS(sp.ao === 'vay' ? sp.mauAo : '#ffffff');
  }
  const look = p.look,
    cx = look * bw * 0.45;
  body();
  const g = c.createLinearGradient(-bw * 1.1, bh, bw * 1.1, 0);
  g.addColorStop(0, shade(sp.mauAo, 0.16));
  g.addColorStop(0.45, sp.mauAo);
  g.addColorStop(1, shade(sp.mauAo, -0.3));
  c.fillStyle = g;
  c.fill();
  c.save();
  body();
  c.clip();
  const ink = (w = 0.6, col = INK) => {
    c.strokeStyle = col;
    c.lineWidth = w;
  };
  const btn = (n: number, col: string) => {
    for (let i = 0; i < n; i++) {
      ell(cx, bh - 6 - i * 4.6, 0.75, 0.75);
      c.fillStyle = col;
      c.fill();
      ink(0.35);
      c.stroke();
    }
  };
  const mid = () => {
    ink(0.7);
    c.beginPath();
    c.moveTo(cx, bh);
    c.lineTo(cx, -6);
    c.stroke();
  };
  switch (sp.ao) {
    case 'thun': {
      c.fillStyle = sp.mauPhu;
      c.fillRect(-20, bh * 0.2, 40, 3.2);

      break;
    }
    case 'soc':
      for (let y = 0; y < bh; y += 5) {
        c.fillStyle = sp.mauPhu;
        c.fillRect(-20, y, 40, 2.4);
      }
      break;
    case 'vay':
      c.fillStyle = sp.mauPhu;
      for (let i = 0; i < 22; i++) {
        ell(-bw + (i % 5) * 4.6 + (Math.floor(i / 5) % 2) * 2.3, 1 + Math.floor(i / 5) * 4.6, 0.8, 0.8);
        c.fill();
      }
      break;
    case 'so_mi':
    case 'blouse': {
      if (sp.ao === 'blouse') {
        c.fillStyle = sp.mauPhu;
        c.beginPath();
        c.moveTo(cx - 5, bh + 1);
        c.lineTo(cx, bh * 0.3);
        c.lineTo(cx + 5, bh + 1);
        c.fill();
        ink(0.6);
        c.stroke();
      }
      mid();
      c.beginPath();
      c.moveTo(cx - 1.5, bh - 2.5);
      c.lineTo(cx + 1.5, bh - 2.5);
      c.lineTo(cx + 2.3, bh * 0.34);
      c.lineTo(cx, bh * 0.2);
      c.lineTo(cx - 2.3, bh * 0.34);
      c.closePath();
      fillS(sp.ao === 'so_mi' ? sp.mauPhu : '#e8453c', 0.7);
      c.strokeStyle = INK;
      c.lineWidth = 0.6;
      c.strokeRect(cx + 3.6, bh * 0.45, 3.6, 3.6);
      break;
    }
    case 'hoodie':
      c.beginPath();
      c.roundRect(cx - 5.2, 1, 10.4, 6.5, 2);
      fillS(shade(sp.mauAo, -0.14), 0.7);
      line(
        [
          [cx - 2, bh - 1],
          [cx - 2.4, bh - 7],
        ],
        0.8,
        sp.mauPhu,
      );
      line(
        [
          [cx + 2, bh - 1],
          [cx + 2.4, bh - 6],
        ],
        0.8,
        sp.mauPhu,
      );
      break;
    case 'ba_ba':
      mid();
      btn(4, sp.mauPhu);
      for (const d of [-1, 1]) {
        c.beginPath();
        c.roundRect(cx + d * 5 - 2.4, 2, 4.8, 5, 0.8);
        fillS(shade(sp.mauAo, -0.12), 0.6);
      }
      break;
    case 'hoa':
      for (let i = 0; i < 18; i++) {
        const x = -bw + (i % 4) * 5.4 + (Math.floor(i / 4) % 2) * 2.7,
          y = Math.floor(i / 4) * 5.2;
        c.fillStyle = i % 2 ? sp.mauPhu : '#ff8fb0';
        for (let j = 0; j < 5; j++) {
          ell(x + 0.95 * Math.cos((j * TAU) / 5), y + 0.95 * Math.sin((j * TAU) / 5), 0.75, 0.75);
          c.fill();
        }
        c.fillStyle = '#fff';
        ell(x, y, 0.55, 0.55);
        c.fill();
      }
      mid();
      break;
    case 'phan_quang':
      c.fillStyle = '#ff7a1c';
      c.fillRect(-20, -8, 40, bh + 12);
      c.fillStyle = sp.mauAo;
      c.beginPath();
      c.moveTo(cx - 3.4, bh + 1);
      c.lineTo(cx, bh * 0.5);
      c.lineTo(cx + 3.4, bh + 1);
      c.fill();
      c.fillStyle = '#fff3a8';
      c.fillRect(-20, bh * 0.18, 40, 3);
      c.fillRect(cx - 6.6, 0, 2.2, 40);
      c.fillRect(cx + 4.4, 0, 2.2, 40);
      mid();
      break;
    case 'khoac':
      mid();
      c.fillStyle = sp.mauPhu;
      c.fillRect(-20, bh * 0.5, 40, 2.6);
      c.fillStyle = shade(sp.mauAo, -0.3);
      c.fillRect(-20, -6, 40, 5);
      break;
    case 'nhung':
      btn(4, sp.mauPhu);
      line(
        [
          [cx - 4, bh],
          [cx, bh - 3.5],
          [cx + 4, bh],
        ],
        1.1,
        sp.mauPhu,
      );
      break;
    case 'tap_de':
      c.fillStyle = sp.mauPhu;
      c.beginPath();
      c.moveTo(cx - 5, bh);
      c.lineTo(cx, bh - 5);
      c.lineTo(cx + 5, bh);
      c.fill();
      ink(0.6);
      c.stroke();
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++) {
          ell(cx + d * 2.8, bh - 8 - i * 4, 0.7, 0.7);
          c.fillStyle = INK;
          c.fill();
        }
      c.fillStyle = shade(sp.mauPhu, 0.1);
      c.fillRect(-20, -8, 40, 7.5);
      c.strokeRect(-20, -8, 40, 7.5);
      break;
    case 'dong_phuc':
      mid();
      btn(3, sp.mauPhu);
      c.fillStyle = '#1d3666';
      c.fillRect(-20, -8, 40, 7);
      c.fillStyle = sp.mauPhu;
      c.fillRect(cx - 2, -4, 4, 2.6);
      c.strokeStyle = INK;
      c.strokeRect(cx + 3.4, bh * 0.5, 3.6, 3.4);
      break;
  }
  c.globalAlpha = 0.17;
  c.fillStyle = '#1a0a18';
  c.beginPath();
  c.moveTo(bw * 1.4, bh + 2);
  c.quadraticCurveTo(bw * 0.3, bh * 0.4, bw * 0.5, -6);
  c.lineTo(bw * 1.4, -6);
  c.fill();
  c.globalAlpha = 1;
  c.restore();
  body();
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.stroke();
  line(
    [
      [-bw * 0.74, bh * 0.8],
      [-bw * 0.9, bh * 0.5],
    ],
    0.8,
    'rgba(255,255,255,.75)',
  );
  if (sp.khan) {
    c.beginPath();
    c.moveTo(-6.4, bh + 0.5);
    c.quadraticCurveTo(0, bh - 5, 6.4, bh + 0.5);
    c.lineTo(5, bh + 2.6);
    c.lineTo(-5, bh + 2.6);
    c.closePath();
    fillS('#f4efe6', 0.9);
    for (let i = -4; i <= 4; i += 2)
      line(
        [
          [i, bh - 1.4],
          [i, bh + 1.6],
        ],
        0.5,
        '#3b4b7a',
      );
  }
  // tay
  const sho = (d: number): P2 => [d * bw * 0.8, bh - 3.2],
    arm = (d: number, h: P2) => {
      const a = sho(d),
        b: P2 = [a[0] + h[0], a[1] + h[1]],
        ox = X * d * 11;
      const A: P2 = [a[0] + ox, a[1]],
        B: P2 = [b[0] + ox, b[1]];
      line([A, ik(A, B, 22, d * (h[1] > 6 ? -1 : 1) * (Math.abs(look) > 0.7 ? 0.8 : 1)), B], 2.4);
      ell(B[0], B[1], 2.7, 2.7);
      fillS(skin, 1.05);
      return B;
    };
  const behind = Math.abs(look) > 0.55;
  let R!: P2, L!: P2;
  if (!behind) L = arm(-1, p.hl);
  else L = arm(-1, p.hl);
  // đầu
  const head = () => {
    c.save();
    c.translate(look * 1.6, bh + 1.5 + X * 9);
    c.rotate(-p.head + p.lean * 0.7);
    const hw = 13.6 * HS,
      hh = 12.2 * HS,
      cy = hh * 0.92,
      fx = look * hw * 0.34;
    c.translate(0, cy);
    const hc = sp.mauToc,
      hg = c.createLinearGradient(-hw, hh, hw, -hh * 0.4);
    hg.addColorStop(0, shade(hc, 0.3));
    hg.addColorStop(0.4, hc);
    hg.addColorStop(1, shade(hc, -0.25));
    if (sp.toc === 'dai') {
      c.beginPath();
      c.moveTo(-hw * 0.98, hh * 0.3);
      c.bezierCurveTo(-hw * 1.35, -hh * 0.6, -hw * 1.15, -hh * 1.4, -hw * 0.75, -hh * 1.55);
      c.quadraticCurveTo(0, -hh * 1.3, hw * 0.75, -hh * 1.55);
      c.bezierCurveTo(hw * 1.15, -hh * 1.4, hw * 1.35, -hh * 0.6, hw * 0.98, hh * 0.3);
      c.closePath();
      fillS(hg);
    }
    if (sp.toc === 'hai_bim')
      for (const d of [-1, 1]) {
        c.save();
        c.translate(d * hw * 0.98 - look * 2, hh * 0.1);
        c.rotate(d * (0.35 + 0.08 * s(t, 1.3, o.seed * 0.3)));
        c.beginPath();
        c.ellipse(d * 2.5, -hh * 0.55, 3.6, 7, 0, 0, TAU);
        fillS(hg);
        ell(d * 1.4, 0, 1.8, 1.8);
        fillS(sp.mauAo, 0.8);
        c.restore();
      }
    if (sp.toc === 'xu') {
      for (let i = 0; i < 12; i++) {
        const a = -0.35 + (i / 11) * (Math.PI + 0.7);
        ell(Math.cos(a) * hw * 1.02, Math.sin(a) * hh * 0.95, 4.2, 4.2);
        fillS(hg, 1.1);
      }
    }
    if (sp.toc === 'bui') {
      ell(-look * 3, hh * 1.18, 5.4, 4.7);
      fillS(hg);
      line(
        [
          [-look * 3 - 8, hh * 1.36],
          [-look * 3 + 8, hh * 1.05],
        ],
        1,
        '#c98a2d',
      );
    }
    // mặt
    ell(0, 0, hw, hh);
    const fg = c.createRadialGradient(-hw * 0.3, hh * 0.35, hh * 0.2, 0, 0, hw * 1.15);
    fg.addColorStop(0, '#fffefd');
    fg.addColorStop(0.62, skin);
    fg.addColorStop(1, shade(skin, -0.2));
    c.fillStyle = fg;
    c.fill();
    const m = o.mood,
      bl = (t + rnd(o.seed, 9) * 3) % 3.1 < 0.12 && !['ngac', 'so', 'gian'].includes(m),
      ex = hw * 0.4,
      ey = -hh * 0.02,
      ink2 = '#241b1b',
      tr = t * 12;
    if (sp.ma || m === 'thich')
      for (const d of [-1, 1]) {
        ell(fx + d * hw * 0.55, -hh * 0.32, 2.5, 1.5);
        c.fillStyle = 'rgba(255,110,120,.38)';
        c.fill();
      }
    if (m === 'gian') {
      ell(0, 0, hw, hh);
      c.fillStyle = 'rgba(235,50,40,.34)';
      c.fill();
    }
    for (const d of [-1, 1]) {
      const x = fx + d * ex * (1 - Math.abs(look) * 0.18),
        w = 1 + 0.1 * d * look;
      c.strokeStyle = ink2;
      c.lineWidth = 1.15;
      c.beginPath();
      if (bl || m === 'ngu') {
        c.moveTo(x - 2.3, ey - 0.5);
        c.quadraticCurveTo(x, ey - 1.9, x + 2.3, ey - 0.5);
        c.stroke();
      } else if (m === 'vui') {
        c.moveTo(x - 2.4, ey - 0.8);
        c.quadraticCurveTo(x, ey + 3.2, x + 2.4, ey - 0.8);
        c.stroke();
      } else if (m === 'ngac' || m === 'so') {
        const j = m === 'so' ? 0.25 * Math.sin(tr + d) : 0;
        ell(x, ey + 0.4, 3.1 * w, 3.5);
        c.fillStyle = '#fff';
        c.fill();
        c.lineWidth = 0.8;
        c.stroke();
        ell(x + j + look * 0.8, ey + 0.3, 1.1, 1.2);
        c.fillStyle = ink2;
        c.fill();
      } else {
        const half = m === 'nghi' || m === 'met';
        ell(x, ey, 1.75 * w, half ? 1.9 : 2.5);
        c.fillStyle = ink2;
        c.fill();
        ell(x - 0.5, ey + 0.9, 0.62, 0.75);
        c.fillStyle = '#fff';
        c.fill();
        if (half) {
          c.fillStyle = skin;
          c.fillRect(x - 3, ey + 0.5, 6, 3);
          line(
            [
              [x - 2.6, ey + 0.55],
              [x + 2.6, ey + 0.55],
            ],
            0.9,
            ink2,
          );
        }
      }
      const by = ey + (m === 'ngac' || m === 'so' ? 7 : 5.4),
        tl = ({ gian: -1.7, buon: 1.4, so: 1.7, met: 0.9, nghi: d > 0 ? -0.4 : 1 } as Record<string, number>)[m] ?? 0.3;
      const lo = m === 'gian' ? 1 : 0;
      line(
        [
          [x - d * 2.7, by + tl * 0.6 - lo],
          [x + d * 2.7, by - tl * 0.6 - lo],
        ],
        m === 'gian' ? 1.6 : 1.15,
        ink2,
      );
    }
    if (sp.kinh) {
      c.strokeStyle = '#3a2a2a';
      c.lineWidth = 0.9;
      for (const d of [-1, 1]) {
        ell(fx + d * ex * (1 - Math.abs(look) * 0.18), ey, 4.3, 4.3);
        c.fillStyle = 'rgba(190,225,255,.25)';
        c.fill();
        c.stroke();
      }
      line(
        [
          [fx - ex + 4.2, ey + 0.6],
          [fx + ex - 4.2, ey + 0.6],
        ],
        0.9,
        '#3a2a2a',
      );
    }
    // miệng
    const my = -hh * 0.47,
      talk = o.talk ?? 0,
      open = Math.max(talk, 0);
    c.strokeStyle = ink2;
    c.lineWidth = 1.1;
    const mouthOpen = (w: number, h: number, up: number) => {
      c.beginPath();
      c.moveTo(fx - w, my + up);
      c.quadraticCurveTo(fx, my + up - (up > 0 ? 0.6 : -1.8), fx + w, my + up);
      c.quadraticCurveTo(fx + w * 0.7, my - h, fx, my - h);
      c.quadraticCurveTo(fx - w * 0.7, my - h, fx - w, my + up);
      c.closePath();
      c.fillStyle = '#5a1620';
      c.fill();
      c.save();
      c.clip();
      ell(fx, my - h, w * 0.75, h * 0.7);
      c.fillStyle = '#ff6f6f';
      c.fill();
      c.restore();
      c.stroke();
    };
    if (open > 0.12) mouthOpen(2.1 + open * 0.8, 0.6 + open * 3, ['buon', 'so', 'gian', 'met'].includes(m) ? -0.6 : 0.9);
    else if (m === 'vui' || m === 'thich') mouthOpen(3.3, 2.8, 1);
    else if (m === 'ngac') {
      ell(fx, my - 0.6, 1.5, 2);
      c.fillStyle = '#5a1620';
      c.fill();
      c.stroke();
    } else if (m === 'so') {
      c.beginPath();
      for (let i = 0; i <= 6; i++) c.lineTo(fx - 3.6 + i * 1.2, my + (i % 2 ? 0.8 : -0.6));
      c.stroke();
    } else if (m === 'gian') {
      c.beginPath();
      c.roundRect(fx - 3, my - 1.6, 6, 3, 0.8);
      c.fillStyle = '#fff';
      c.fill();
      c.stroke();
      for (let i = -1; i < 2; i++)
        line(
          [
            [fx + i * 1.5, my - 1.6],
            [fx + i * 1.5, my + 1.4],
          ],
          0.5,
          ink2,
        );
    } else {
      const k = m === 'buon' || m === 'met' ? -1.5 : m === 'nghi' ? 0.2 : m === 'ngu' ? 0.9 : 1.7;
      c.beginPath();
      c.moveTo(fx - 2.8, my);
      c.quadraticCurveTo(fx, my - k * 1.4, fx + 2.8, my + (m === 'nghi' ? 0.8 : 0));
      c.stroke();
    }
    if (sp.rau) {
      c.beginPath();
      c.moveTo(fx, my + 3.4);
      c.quadraticCurveTo(fx - 3, my + 4.2, fx - 5.2, my + 1.4);
      c.quadraticCurveTo(fx - 2.4, my + 1.8, fx, my + 2);
      c.quadraticCurveTo(fx + 2.4, my + 1.8, fx + 5.2, my + 1.4);
      c.quadraticCurveTo(fx + 3, my + 4.2, fx, my + 3.4);
      fillS(hc, 0.7);
    }
    if (m === 'buon') {
      ell(fx - ex + 0.5, ey - 4 - 2 * ((t * 0.8) % 1), 0.8, 1.2);
      c.fillStyle = '#58b7ff';
      c.fill();
    }
    if (m === 'met')
      for (const d of [-1, 1]) {
        const q = (t * 0.7 + (d > 0 ? 0.5 : 0)) % 1;
        ell(d * hw * 0.8, hh * 0.45 - q * 7, 0.9, 1.4);
        c.fillStyle = `rgba(80,180,255,${1 - q})`;
        c.fill();
      }
    ell(0, 0, hw, hh);
    c.strokeStyle = INK;
    c.lineWidth = 1.7;
    c.stroke();
    // tóc trước
    const cap = (low: number) => {
      c.beginPath();
      c.moveTo(-hw * 1.0, hh * low);
      c.bezierCurveTo(-hw * 1.06, hh * 1.42, hw * 1.06, hh * 1.42, hw * 1.0, hh * low);
    };
    const zig = (low: number, n: number, dep: number) => {
      cap(low);
      for (let i = 1; i < n; i++) {
        const q = i / n;
        c.lineTo(lerp(hw, -hw, q), hh * (low + 0.26) + (i % 2 ? dep : -dep * 0.55));
      }
      c.closePath();
      fillS(hg);
    };
    const shine = () => {
      c.beginPath();
      c.ellipse(-hw * 0.32, hh * 0.8, 4.4, 1.1, 0.5, 0, TAU);
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.fill();
    };
    if (!sp.mu || sp.mu === 'non_la')
      switch (sp.toc) {
        case 'chom':
          cap(0.52);
          c.quadraticCurveTo(hw * 0.4, hh * 0.58, 0, hh * 0.92);
          c.quadraticCurveTo(-hw * 0.4, hh * 0.58, -hw, hh * 0.52);
          fillS(hg);
          for (const [a, b] of [
            [-3, 5],
            [1, 7],
            [5, 4.5],
          ]) {
            c.beginPath();
            c.moveTo(a - 2.4, hh * 1.04);
            c.quadraticCurveTo(a - 2, hh * 1.04 + b, a + 2.6, hh * 1.04 + b + 0.5);
            c.quadraticCurveTo(a + 0.6, hh * 1.1 + b * 0.4, a + 2, hh * 1.02);
            fillS(hg, 0.9);
          }
          shine();
          break;
        case 're_ngoi':
          cap(0.1);
          c.lineTo(hw * 0.82, hh * 0.42);
          c.quadraticCurveTo(hw * 0.4, hh * 0.5, -hw * 0.25, hh * 0.86);
          c.quadraticCurveTo(-hw * 0.6, hh * 0.5, -hw * 0.84, hh * 0.35);
          c.closePath();
          fillS(hg);
          shine();
          break;
        case 'dai':
        case 'hai_bim':
          cap(0.0);
          c.quadraticCurveTo(hw * 0.72, hh * 0.5, hw * 0.1 + fx, hh * 0.7);
          c.quadraticCurveTo(-hw * 0.6, hh * 0.72, -hw, 0);
          c.closePath();
          fillS(hg);
          shine();
          break;
        case 'bui':
          cap(0.12);
          c.quadraticCurveTo(hw * 0.6, hh * 0.72, fx * 0.6, hh * 0.78);
          c.quadraticCurveTo(-hw * 0.6, hh * 0.72, -hw, hh * 0.12);
          c.closePath();
          fillS(hg);
          shine();
          break;
        case 'ngan':
          zig(0.22, 9, 1.4);
          shine();
          break;
      }
    else {
      cap(0.1);
      c.quadraticCurveTo(0, hh * 0.52, -hw, hh * 0.1);
      c.closePath();
      fillS(hg);
    }
    const hat = sp.mauMu ?? '#e9c779';
    if (sp.mu === 'non_la') {
      c.beginPath();
      c.moveTo(0, hh * 1.95);
      c.quadraticCurveTo(hw * 0.5, hh * 1.25, hw * 1.62, hh * 0.42);
      c.quadraticCurveTo(0, hh * 0.12, -hw * 1.62, hh * 0.42);
      c.quadraticCurveTo(-hw * 0.5, hh * 1.25, 0, hh * 1.95);
      const q = c.createLinearGradient(-hw, 0, hw, 0);
      q.addColorStop(0, '#fbe9b8');
      q.addColorStop(0.5, '#edce87');
      q.addColorStop(1, '#c79a4e');
      fillS(q, 1.5);
      c.save();
      c.clip();
      for (let i = 1; i < 6; i++) {
        c.beginPath();
        c.moveTo((-hw * 1.7 * i) / 5.2, hh * (1.95 - i * 0.29));
        c.quadraticCurveTo(0, hh * (1.75 - i * 0.33), (hw * 1.7 * i) / 5.2, hh * (1.95 - i * 0.29));
        c.strokeStyle = 'rgba(120,80,30,.5)';
        c.lineWidth = 0.6;
        c.stroke();
      }
      c.restore();
    }
    if (sp.mu === 'bao_ho') {
      c.beginPath();
      c.moveTo(-hw * 1.02, hh * 0.45);
      c.bezierCurveTo(-hw * 0.98, hh * 1.7, hw * 0.98, hh * 1.7, hw * 1.02, hh * 0.45);
      c.closePath();
      const q = c.createLinearGradient(-hw, hh, hw, 0);
      q.addColorStop(0, shade(hat, 0.4));
      q.addColorStop(0.5, hat);
      q.addColorStop(1, shade(hat, -0.25));
      fillS(q, 1.5);
      c.beginPath();
      c.roundRect(-1.9, hh * 0.8, 3.8, hh * 0.64, 1.8);
      fillS(shade(hat, 0.15), 0.9);
      c.beginPath();
      c.ellipse(look * 5, hh * 0.47, hw * 1.16, 2.3, 0, 0, TAU);
      fillS(hat, 1.3);
    }
    if (sp.mu === 'bao_hiem') {
      c.beginPath();
      c.moveTo(-hw * 1.08, -hh * 0.05);
      c.bezierCurveTo(-hw * 1.1, hh * 1.62, hw * 1.1, hh * 1.62, hw * 1.08, -hh * 0.05);
      c.lineTo(hw * 0.86, -hh * 0.05);
      c.quadraticCurveTo(hw * 0.8, hh * 0.62, 0, hh * 0.66);
      c.quadraticCurveTo(-hw * 0.8, hh * 0.62, -hw * 0.86, -hh * 0.05);
      c.closePath();
      const q = c.createLinearGradient(-hw, hh, hw, 0);
      q.addColorStop(0, shade(hat, 0.4));
      q.addColorStop(0.5, hat);
      q.addColorStop(1, shade(hat, -0.3));
      fillS(q, 1.5);
      c.beginPath();
      c.moveTo(-hw * 0.62, hh * 1.06);
      c.quadraticCurveTo(0, hh * 1.36, hw * 0.62, hh * 1.06);
      c.strokeStyle = '#fff';
      c.lineWidth = 2.2;
      c.stroke();
    }
    if (sp.mu === 'dau_bep') {
      c.beginPath();
      c.moveTo(-hw * 0.78, hh * 0.62);
      c.lineTo(-hw * 0.8, hh * 1.2);
      c.bezierCurveTo(-hw * 1.5, hh * 1.3, -hw * 1.1, hh * 2.1, -hw * 0.5, hh * 1.85);
      c.bezierCurveTo(-hw * 0.3, hh * 2.4, hw * 0.4, hh * 2.4, hw * 0.55, hh * 1.85);
      c.bezierCurveTo(hw * 1.2, hh * 2.05, hw * 1.45, hh * 1.25, hw * 0.8, hh * 1.2);
      c.lineTo(hw * 0.78, hh * 0.62);
      c.quadraticCurveTo(0, hh * 0.9, -hw * 0.78, hh * 0.62);
      fillS('#ffffff', 1.5);
      line(
        [
          [-hw * 0.8, hh * 1.18],
          [0, hh * 1.38],
          [hw * 0.8, hh * 1.18],
        ],
        0.8,
      );
    }
    if (sp.mu === 'ket') {
      c.beginPath();
      c.moveTo(-hw * 0.95, hh * 0.62);
      c.lineTo(-hw * 1.12, hh * 1.2);
      c.quadraticCurveTo(0, hh * 1.85, hw * 1.12, hh * 1.2);
      c.lineTo(hw * 0.95, hh * 0.62);
      c.closePath();
      fillS(hat, 1.5);
      c.beginPath();
      c.moveTo(-hw * 0.86, hh * 0.66);
      c.quadraticCurveTo(look * 4, hh * 0.22, hw * 0.86, hh * 0.66);
      c.quadraticCurveTo(0, hh * 0.86, -hw * 0.86, hh * 0.66);
      fillS('#1c2440', 1.2);
      ell(look * 4, hh * 1.12, 2.1, 2.1);
      fillS('#f7cf4a', 0.8);
    }
    if (sp.mu === 'len') {
      c.beginPath();
      c.moveTo(-hw * 1.02, hh * 0.4);
      c.bezierCurveTo(-hw, hh * 1.65, hw, hh * 1.65, hw * 1.02, hh * 0.4);
      c.closePath();
      fillS(hat, 1.5);
      ell(0, hh * 1.45, 3, 3);
      fillS('#fff', 1);
    }
    if (m === 'gian')
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const q = (t * 1.3 + i / 3) % 1;
          ell(d * (hw + 2 + q * 7), hh * 0.5 + q * 9, 1.6 + q * 2.2, 1.6 + q * 2);
          c.globalAlpha = 1 - q;
          fillS('#fff', 0.8);
          c.globalAlpha = 1;
        }
    c.restore();
  };
  head();
  // dụng cụ nằm giữa đầu và tay phải
  const a = sho(1),
    HR: P2 = [a[0] + p.hr[0], a[1] + p.hr[1]];
  if (o.tool) {
    c.save();
    c.translate(...HR);
    if (o.tool === 'cuoc' || o.tool === 'xeng') {
      const ang = Math.atan2(L[1] - HR[1], L[0] - HR[0]);
      c.rotate(ang);
      line(
        [
          [-22, 0],
          [18, 0],
        ],
        2.6,
      );
      line(
        [
          [-22, 0],
          [18, 0],
        ],
        1.5,
        '#c0833e',
      );
      if (o.tool === 'cuoc') {
        c.beginPath();
        c.moveTo(-23.5, 1.5);
        c.lineTo(-20, 1.5);
        c.lineTo(-20, 11);
        c.lineTo(-25, 11);
        c.closePath();
      } else {
        c.beginPath();
        c.roundRect(-34, -4, 12, 8, 3);
      }
      fillS('#a9b4c2', 1.1);
    }
    if (o.tool === 'bien') {
      c.translate(3, 0);
      line(
        [
          [0, -7],
          [0, 10],
        ],
        2.4,
      );
      line(
        [
          [0, -7],
          [0, 10],
        ],
        1.3,
        '#c0833e',
      );
      c.beginPath();
      c.roundRect(-17, 9, 34, 17, 1.6);
      fillS('#fff7e2', 1.4);
      c.save();
      c.scale(1, -1);
      c.fillStyle = '#c8352c';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const tx = o.toolText ?? '?',
        fs = Math.min(9, (44 / Math.max(4, tx.length)) * 1.1);
      c.font = `900 ${fs}px "Be Vietnam Pro"`;
      c.fillText(tx, 0, -17.3);
      c.restore();
    }
    if (o.tool === 'dien_thoai') {
      c.beginPath();
      c.roundRect(-2.6, -0.5, 5.2, 9, 1);
      fillS('#20242e', 1);
      c.beginPath();
      c.roundRect(-1.9, 0.5, 3.8, 7, 0.5);
      c.fillStyle = '#7ecbff';
      c.fill();
    }
    if (o.tool === 'ly') {
      c.beginPath();
      c.moveTo(-3, 8);
      c.lineTo(3, 8);
      c.lineTo(2.2, 0);
      c.lineTo(-2.2, 0);
      c.closePath();
      fillS('#ffd479', 1);
      line(
        [
          [0.5, 7],
          [2.5, 12],
        ],
        0.9,
        '#e8453c',
      );
    }
    if (o.tool === 'loa') {
      c.beginPath();
      c.moveTo(0, 2);
      c.lineTo(13, 8);
      c.lineTo(13, -5);
      c.closePath();
      fillS('#ff7a4d', 1.2);
    }
    if (o.tool === 'sach') {
      c.beginPath();
      c.moveTo(-8, 0);
      c.lineTo(-1, 2);
      c.lineTo(6, 0);
      c.lineTo(6, 9);
      c.lineTo(-1, 11);
      c.lineTo(-8, 9);
      c.closePath();
      fillS('#3f7fe0', 1.1);
      line(
        [
          [-1, 2],
          [-1, 11],
        ],
        0.8,
      );
    }
    c.restore();
  }
  R = arm(1, p.hr);
  void R;
  if (behind) {
    ell(L[0], L[1], 2.7, 2.7);
    fillS(skin, 1.05);
  }
  c.restore();
  c.restore();
};
