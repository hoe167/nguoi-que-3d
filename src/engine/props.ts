import * as T from 'three';
import { B, cast, glow, group, label, mat, noiseTex, patch, place, puffs, softTex, tex, U } from './build';
import { clamp, lerp, pick, pop, ramp, rnd, rr, smooth, TAU } from './util';
/** Đạo cụ đặt được từ kịch bản: {"loai":"cay","x":1,"z":-2}. p là tham số ghi trong JSON, k là tiến độ xuất hiện 0..1. */
export type PropP = Record<string, any>;
export type Upd = (t: number, c: { shotT: number; dur: number; cam: T.Camera }) => void;
const up = <O extends T.Object3D>(o: O, f: Upd) => {
  const prev = o.userData.update as Upd | undefined;
  o.userData.update = prev
    ? (t: number, c: any) => {
        prev(t, c);
        f(t, c);
      }
    : f;
  return o;
};
const la = ['#3c8f42', '#4ba54c', '#5fb955', '#33803f'];
const leafBall = (b: B, x: number, y: number, z: number, r: number, n: number, sd: number, pal = la) => {
  for (let i = 0; i < n; i++) {
    const u = rnd(i, sd) * 2 - 1,
      a = rnd(i, sd + 1) * TAU,
      q = Math.sqrt(1 - u * u),
      R = r * rr(i, sd + 2, 0.72, 1.05),
      s = r * rr(i, sd + 3, 0.16, 0.27);
    const g = new T.IcosahedronGeometry(s, 0);
    g.scale(1.25, 0.55, 1);
    b.add(
      g,
      pick(pal, i, sd + 4),
      x + R * q * Math.cos(a),
      y + R * u * 0.82,
      z + R * q * Math.sin(a),
      rnd(i, 7) * 3,
      rnd(i, 8) * 6,
      rnd(i, 9) * 2,
      pick(['#6cc05a', '#8bd069', '#5bb052'], i, sd + 5),
    );
  }
};
const wheel = (b: B, x: number, y: number, z: number, r: number, w = 0.07, rim = '#d5dbe3') => {
  b.add(new T.TorusGeometry(r, w, 8, 22), '#23212a', x, y, z);
  b.cyl(x, y, z, r * 0.32, r * 0.32, w * 1.4, rim, 12, Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    b.box(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, z, r, 0.025, 0.025, rim, 0, 0, a);
  }
};
const arrow = (col: string, k: number) => {
  const g = new T.Group(),
    m = glow(col, k);
  const pts = Array.from({ length: 22 }, (_, i) => new T.Vector3(Math.sin(i * 0.62) * 0.09, i * 0.045, 0));
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.032, 6), m));
  const h = new T.Mesh(new T.ConeGeometry(0.1, 0.2, 10), m);
  h.position.set(pts[21].x, 1.04, 0);
  g.add(h);
  return g;
};
export const blanket = (hue: string, alt: string, w: number, d: number, layer: number, stitch = '#ffffff') => {
  const nx = 40,
    nz = 40,
    g = new T.PlaneGeometry(1, 1, nx, nz),
    m = new T.Mesh(
      g,
      patch(
        new T.MeshLambertMaterial({
          side: T.DoubleSide,
          map: tex(`bl${hue}${alt}${layer}`, 512, 512, (c) => {
            for (let i = 0; i < 8; i++)
              for (let j = 0; j < 8; j++) {
                c.fillStyle = (i + j) % 2 ? hue : alt;
                c.fillRect(i * 64, j * 64, 64, 64);
                c.strokeStyle = stitch;
                c.globalAlpha = 0.55;
                c.setLineDash([9, 7]);
                c.lineWidth = 3;
                c.strokeRect(i * 64 + 5, j * 64 + 5, 54, 54);
                c.globalAlpha = 1;
              }
          }),
        }),
      ),
    );
  m.castShadow = m.receiveShadow = true;
  /** q: 0 = lơ lửng trên cao, 1 = phủ kín */
  m.userData.drape = (t: number, q: number, topY: number) => {
    const p = g.attributes.position as T.BufferAttribute,
      L = layer * 0.045;
    for (let i = 0; i <= nz; i++)
      for (let j = 0; j <= nx; j++) {
        const u = (j / nx) * 2 - 1,
          v = (i / nz) * 2 - 1,
          X = u * (w / 2 + 0.42),
          Z = v * (d / 2 + 0.3),
          ex = Math.max(0, Math.abs(X) - w / 2),
          ez = Math.max(0, Z - d / 2),
          drop = (ex + ez) * (1.75 - layer * 0.24),
          wav = 0.035 * Math.sin(X * 9) * (ex + ez > 0 ? 1.6 : 0.35) + 0.03 * Math.sin(Z * 7);
        const bx = Math.sign(X) * Math.min(Math.abs(X), w / 2 + 0.06 + L),
          bz = Math.min(Z, d / 2 + 0.06 + L),
          dome = 0.3 * Math.exp(-((X / 0.8) ** 2) - ((Z + d * 0.18) / 0.7) ** 2);
        const fx = X,
          fy = topY + 1.5 + 0.16 * Math.sin(X * 2.4 + t * 5) + 0.12 * Math.cos(Z * 3 + t * 4) - 0.18 * Math.abs(u) ** 3,
          fz = Z;
        p.setXYZ(
          i * (nx + 1) + j,
          lerp(fx, bx + (ex ? wav * 0.5 : 0), q),
          lerp(fy, topY + 0.05 + L + dome - drop + (ex + ez > 0 ? 0 : wav), q),
          lerp(fz, bz + (ez ? wav : 0), q),
        );
      }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  return m;
};
/** Mặt biểu cảm cho Trái Đất, phân tử, đồ vật. */
const face = (c: CanvasRenderingContext2D, x: number, y: number, r: number, mood: string, t: number, ma = true, ink = '#231f33') => {
  c.lineCap = 'round';
  c.strokeStyle = c.fillStyle = ink;
  const e = r * 0.42;
  const bl = t % 2.9 < 0.12;
  for (const d of [-1, 1]) {
    const X = x + d * e;
    c.lineWidth = r * 0.07;
    c.beginPath();
    if (mood === 'ngu' || bl) {
      c.arc(X, y - r * 0.05, r * 0.15, 0.15, Math.PI - 0.15);
      c.stroke();
    } else if (mood === 'vui') {
      c.arc(X, y + r * 0.08, r * 0.16, Math.PI + 0.2, -0.2);
      c.stroke();
    } else {
      c.fillStyle = '#fff';
      c.ellipse(X, y, r * 0.19, r * 0.22, 0, 0, TAU);
      c.fill();
      c.lineWidth = r * 0.035;
      c.stroke();
      c.fillStyle = '#231f33';
      c.beginPath();
      c.arc(X + (mood === 'lanh' ? r * 0.02 * Math.sin(t * 40) : 0), y + r * 0.02, r * 0.09, 0, TAU);
      c.fill();
    }
    c.lineWidth = r * 0.055;
    const tl = mood === 'lanh' || mood === 'buon' || mood === 'nong' ? r * 0.09 : 0;
    c.beginPath();
    c.moveTo(X - r * 0.15, y - r * 0.33 + (d < 0 ? tl : -tl));
    c.lineTo(X + r * 0.15, y - r * 0.33 + (d < 0 ? -tl : tl));
    c.stroke();
    if (ma) {
      c.fillStyle = 'rgba(255,95,120,.5)';
      c.beginPath();
      c.ellipse(X + d * r * 0.24, y + r * 0.3, r * 0.14, r * 0.09, 0, 0, TAU);
      c.fill();
    }
  }
  c.fillStyle = ink;
  c.lineWidth = r * 0.06;
  c.beginPath();
  if (mood === 'vui') {
    c.arc(x, y + r * 0.28, r * 0.17, 0, Math.PI);
    c.closePath();
    c.fill();
  } else if (mood === 'ngu') {
    c.arc(x, y + r * 0.25, r * 0.13, 0.2, Math.PI - 0.2);
    c.stroke();
  } else if (mood === 'lanh') {
    for (let i = 0; i <= 6; i++) c.lineTo(x - r * 0.2 + i * r * 0.066, y + r * 0.38 + (i % 2 ? r * 0.045 : -r * 0.045));
    c.stroke();
  } else {
    c.ellipse(x, y + r * 0.4, r * 0.1, r * (mood === 'nong' ? 0.16 : 0.1), 0, 0, TAU);
    c.fill();
  }
};
const facePlane = (size: number, ma = true, ink?: string) => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  cv.getContext('2d', { willReadFrequently: true });
  const t = new T.CanvasTexture(cv);
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.userData.draw = (mood: string, time: number) => {
    const c = cv.getContext('2d')!;
    c.clearRect(0, 0, 256, 256);
    face(c, 128, 118, 118, mood, time, ma, ink);
    t.needsUpdate = true;
  };
  m.renderOrder = 3;
  return m;
};
export const PROPS: Record<string, { mo: string; f: (p: PropP) => T.Object3D }> = {
  cay: {
    mo: 'cây xanh tán tròn',
    f: (p) => {
      const b = new B();
      b.tube(
        [
          [0, 0, 0],
          [0.06, 0.9, 0],
          [-0.04, 1.9, 0.03],
        ],
        0.13,
        '#6b4530',
      );
      b.tube(
        [
          [0, 1.4, 0],
          [0.4, 2, 0.1],
        ],
        0.06,
        '#6b4530',
      );
      const t = b.done(),
        l = new B();
      leafBall(l, 0, 2.7, 0, 1, 210, 3 + (p.x ?? 0));
      leafBall(l, 0.55, 2.35, 0.2, 0.62, 90, 9);
      leafBall(l, -0.55, 2.4, -0.1, 0.66, 90, 14);
      return group(t, l.done());
    },
  },
  dua: {
    mo: 'cây dừa',
    f: (p) => {
      const b = new B(),
        h = p.cao ?? 4.6,
        sd = Math.round((p.x ?? 0) * 7 + (p.z ?? 0) * 3);
      b.tube(
        [
          [0, 0, 0],
          [0.1, h * 0.4, 0],
          [0.34, h * 0.8, 0],
          [0.5, h, 0],
        ],
        0.11,
        '#7a5a40',
      );
      for (let i = 0; i < 16; i++) b.cyl(0.1 * smooth(i / 8) + 0.4 * smooth((i - 5) / 11), (h * (i + 0.5)) / 16, 0, 0.135, 0.12, 0.05, '#664832', 10);
      const t = b.done(),
        l = new B();
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU + rnd(i, sd) * 0.4,
          L = rr(i, sd + 1, 1.5, 2),
          dr = rr(i, sd + 2, 0.7, 1.35),
          pt = (q: number): [number, number, number] => [0.5 + Math.cos(a) * L * q, h + 0.42 * Math.sin(q * 2.2) - dr * q * q, Math.sin(a) * L * q];
        l.tube([pt(0), pt(0.35), pt(0.7), pt(1)], 0.022, '#6f9a3c', 12);
        for (let j = 2; j < 17; j++) {
          const q = j / 17,
            P = pt(q);
          for (const d of [-1, 1]) {
            const len = 0.5 * Math.sin(Math.PI * Math.min(1, q * 0.82 + 0.16)),
              g = new T.BufferGeometry();
            const px = Math.cos(a + d * 1.05),
              pz = Math.sin(a + d * 1.05);
            g.setAttribute(
              'position',
              new T.Float32BufferAttribute([0, 0, 0, Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07, px * len, -len * 0.55, pz * len], 3),
            );
            g.computeVertexNormals();
            const nn = g.attributes.normal;
            for (let k = 0; k < 3; k++) nn.setXYZ(k, 0.1, 0.95, 0.2);
            l.add(g, pick(['#4f9a3e', '#3f8a3a', '#69ad48'], j, i), ...P);
          }
        }
      }
      for (let i = 0; i < 4; i++) l.sph(0.5 + Math.cos(i * 1.6) * 0.17, h - 0.14, Math.sin(i * 1.6) * 0.17, 0.12, '#8a9a3c', 1.15, 10);
      const lm = l.done();
      (lm.material as T.Material) = LEAF2;
      return group(
        t,
        up(lm, (t2) => {
          lm.rotation.z = 0.02 * Math.sin(t2 * 1.1 + sd);
        }),
      );
    },
  },
  tre: {
    mo: 'bụi tre',
    f: (p) => {
      const b = new B(),
        sd = Math.round((p.x ?? 0) * 5);
      for (let i = 0; i < 12; i++) {
        const x = rr(i, sd, -0.45, 0.45),
          z = rr(i, sd + 1, -0.3, 0.3),
          h = rr(i, sd + 2, 2.6, 4),
          dx = x * 0.9;
        b.tube(
          [
            [x, 0, z],
            [x + dx * 0.3, h * 0.6, z],
            [x + dx, h, z],
          ],
          0.035,
          pick(['#7da544', '#5f8d3a', '#94b552'], i, sd),
          10,
        );
        for (let j = 0; j < 26; j++) {
          const q = rr(j, i + sd, 0.35, 1),
            g = new T.ConeGeometry(0.045, 0.34, 3);
          g.scale(1, 1, 0.3);
          b.add(
            g,
            pick(['#4f9440', '#6cb04c', '#3f8038'], j, i),
            x + dx * q * q + rr(j, i, -0.3, 0.3),
            h * q,
            z + rr(j, i + 3, -0.25, 0.25),
            rr(j, 3, 1.8, 3.4),
            rnd(j, 4) * 6,
            rr(j, 5, -1, 1),
          );
        }
      }
      return b.done();
    },
  },
  bui_hoa: {
    mo: 'khóm hoa',
    f: (p) => {
      const b = new B(),
        n = p.so ?? 9,
        sd = Math.round((p.x ?? 0) * 11 + (p.z ?? 0) * 5);
      for (let i = 0; i < n; i++) {
        const x = rr(i, sd, -0.35, 0.35),
          z = rr(i, sd + 1, -0.25, 0.25),
          h = rr(i, sd + 2, 0.22, 0.5),
          c = pick(['#ff7f9f', '#ffd257', '#ffffff', '#c793ff', '#ff9d5c'], i, sd + 3);
        b.cyl(x, h / 2, z, 0.009, 0.009, h, '#4b8d3b', 5);
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * TAU,
            g = new T.SphereGeometry(0.05, 6, 4);
          g.scale(1, 0.8, 0.35);
          b.add(g, c, x + Math.cos(a) * 0.062, h + Math.sin(a) * 0.062, z);
        }
        b.sph(x, h, z + 0.02, 0.035, '#f7b52c', 1, 8);
      }
      return b.done();
    },
  },
  chau_cay: {
    mo: 'chậu cây',
    f: () => {
      const b = new B();
      b.cyl(0, 0.25, 0, 0.2, 0.29, 0.5, '#c0673a', 18).cyl(0, 0.5, 0, 0.32, 0.32, 0.08, '#cf7646', 18);
      leafBall(b, 0, 0.85, 0, 0.34, 60, 5);
      return b.done();
    },
  },
  xe_may: {
    mo: 'xe máy tay ga',
    f: (p) => {
      const b = new B(),
        c = p.mau ?? '#e5483b';
      wheel(b, -0.55, 0.26, 0, 0.22, 0.07);
      wheel(b, 0.6, 0.26, 0, 0.22, 0.07);
      b.sph(-0.42, 0.58, 0, 0.36, c, 0.72, 16, '#ff9a86', 1.15, 0.55);
      b.bx(0.02, 0.28, 0, 0.62, 0.1, 0.3, c);
      b.box(0.42, 0.66, 0, 0.1, 0.72, 0.36, c, 0, 0, 0.22).sph(0.6, 0.5, 0, 0.2, c, 0.8, 12, undefined, 1, 0.5);
      b.box(-0.34, 0.88, 0, 0.66, 0.1, 0.28, '#3a2a2e');
      b.cyl(0.36, 1.08, 0, 0.025, 0.025, 0.56, '#d5dbe3', 8, Math.PI / 2).sph(0.46, 1.02, 0, 0.13, '#fff3cf', 1, 12);
      for (const d of [-1, 1]) {
        b.cyl(0.34, 1.08, d * 0.28, 0.035, 0.035, 0.12, '#2a2428', 8, Math.PI / 2)
          .cyl(0.36, 1.24, d * 0.2, 0.01, 0.01, 0.28, '#d5dbe3', 6)
          .sph(0.36, 1.39, d * 0.22, 0.06, '#d5dbe3', 1, 8);
      }
      return b.done();
    },
  },
  xe_banh_mi: {
    mo: 'xe đẩy bánh mì có dù',
    f: (p) => {
      const b = new B();
      b.bx(0, 0.5, 0, 1.6, 0.62, 0.78, '#f2b632').bx(0, 1.1, 0, 1.7, 0.07, 0.88, '#d9382e').bx(0, 0.46, 0, 1.66, 0.07, 0.84, '#d9382e');
      for (const x of [-0.76, 0.76]) for (const z of [-0.36, 0.36]) b.cyl(x, 1.42, z, 0.018, 0.018, 0.64, '#cfe3ee', 6);
      b.bx(0, 1.72, 0, 1.64, 0.04, 0.84, '#cfe3ee');
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 7; i++) {
          const g = new T.CapsuleGeometry(0.07, 0.22, 4, 10);
          b.add(g, '#d9913f', -0.62 + i * 0.205, 1.24 + j * 0.22, 0.08 - j * 0.1, Math.PI / 2 - 0.3, 0, 0, '#f3c071');
        }
      b.bx(0, 1.4, -0.05, 1.5, 0.02, 0.6, '#cfe3ee');
      wheel(b, -0.52, 0.32, 0.42, 0.3, 0.035, '#d9382e');
      wheel(b, 0.52, 0.32, 0.42, 0.3, 0.035, '#d9382e');
      b.cyl(-0.98, 0.92, 0, 0.025, 0.025, 0.7, '#8a5a34', 8, Math.PI / 2);
      for (let i = 0; i < 6; i++) b.sph(-0.5 + i * 0.2, 1.2, 0.34, 0.055, i % 2 ? '#e5483b' : '#58b045', 1, 8);
      b.cyl(0.1, 1.9, -0.1, 0.03, 0.03, 1.7, '#e8e8ea', 8);
      const u = new T.ConeGeometry(1.45, 0.55, 10, 1, true);
      const pos = u.toNonIndexed(),
        n = pos.attributes.position.count;
      for (let i = 0; i < 10; i++) {
        const s = new T.BufferGeometry(),
          a = (i / 10) * TAU,
          c2 = ((i + 1) / 10) * TAU,
          R = 1.5,
          v = (A: number, r: number, y: number) => [Math.sin(A) * r, y, Math.cos(A) * r];
        s.setAttribute(
          'position',
          new T.Float32BufferAttribute(
            [
              ...v(a, 0, 0.56),
              ...v(a, R, 0),
              ...v(c2, R, 0),
              ...v(a, R, 0),
              ...v(a, R, -0.17),
              ...v(c2, R, 0),
              ...v(c2, R, 0),
              ...v(a, R, -0.17),
              ...v(c2, R, -0.17),
            ],
            3,
          ),
        );
        s.computeVertexNormals();
        b.add(s, i % 2 ? '#e33d31' : '#fbf5ec', 0.1, 2.55, -0.1);
      }
      void n;
      const m = b.done();
      m.material = LEAF2;
      const s = label(p.chu ?? 'BÁNH MÌ', 1.2, 0.36, '#fff6dc', '#d3302a', { bd: '#d3302a' });
      s.position.set(0, 0.82, 0.4);
      return group(m, s);
    },
  },
  ghe_nhua: {
    mo: 'ghế nhựa',
    f: (p) => {
      const b = new B(),
        c = p.mau ?? '#2f6fe0';
      b.bx(0, 0.38, 0, 0.32, 0.05, 0.32, c);
      for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.12]) b.box(x * 1.15, 0.19, z * 1.15, 0.05, 0.38, 0.05, c);
      b.box(0, 0.16, 0.14, 0.26, 0.04, 0.02, c);
      return b.done();
    },
  },
  den_long: {
    mo: 'dây đèn lồng',
    f: (p) => {
      const g = new T.Group(),
        n = p.so ?? 8,
        w = p.rong ?? 6,
        sag = 0.55,
        b = new B(),
        Y = (x: number) => -sag * (1 - ((2 * x) / w) ** 2);
      b.tube(
        Array.from({ length: 11 }, (_, i) => {
          const x = -w / 2 + (w * i) / 10;
          return [x, Y(x), 0] as [number, number, number];
        }),
        0.012,
        '#2b2024',
      );
      g.add(b.done());
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (w * (i + 0.5)) / n,
          c = pick(['#e8402f', '#f59a2c', '#2fb1a3', '#d9429a', '#f3cf3e'], i, Math.round((p.z ?? 0) * 3) + 2),
          l = new B();
        l.sph(0, -0.3, 0, 0.2, c, 1.12, 14, new T.Color(c).lerp(new T.Color('#fff'), 0.25).getHex())
          .cyl(0, -0.08, 0, 0.08, 0.08, 0.05, '#8a5a24', 10)
          .cyl(0, -0.53, 0, 0.08, 0.08, 0.05, '#8a5a24', 10)
          .cyl(0, -0.66, 0, 0.012, 0.03, 0.2, '#f3cf3e', 6);
        const m = l.done();
        m.position.set(x, Y(x), 0);
        up(m, (t) => {
          m.rotation.z = 0.1 * Math.sin(t * 1.5 + i * 1.3);
        });
        g.add(m);
      }
      return g;
    },
  },
  co: {
    mo: 'lá cờ Việt Nam',
    f: (p) => {
      const b = new B();
      if (p.can !== false) b.cyl(0, 0, 0, 0.02, 0.02, 1.5, '#d8d2c4', 8);
      const g = new T.PlaneGeometry(0.9, 0.6, 14, 6),
        m = new T.Mesh(
          g,
          patch(
            new T.MeshLambertMaterial({
              side: T.DoubleSide,
              map: tex('covn', 384, 256, (c) => {
                c.fillStyle = '#da251d';
                c.fillRect(0, 0, 384, 256);
                c.fillStyle = '#ffde00';
                c.beginPath();
                for (let i = 0; i < 10; i++) {
                  const r = i % 2 ? 29 : 76,
                    a = (i / 10) * TAU - Math.PI / 2;
                  c.lineTo(192 + r * Math.cos(a), 128 + r * Math.sin(a));
                }
                c.fill();
              }),
            }),
          ),
        );
      m.position.set(0.46, 0.42, 0);
      m.castShadow = true;
      up(m, (t) => {
        const q = g.attributes.position;
        for (let i = 0; i < q.count; i++) {
          const x = q.getX(i) + 0.45;
          q.setZ(i, 0.07 * x * Math.sin(x * 7 - t * 5) * 1.6);
        }
        q.needsUpdate = true;
        g.computeVertexNormals();
      });
      return p.can !== false ? group(b.done(), m) : group(m);
    },
  },
  den_duong: {
    mo: 'đèn đường',
    f: () => {
      const b = new B();
      b.cyl(0, 1.7, 0, 0.05, 0.035, 3.4, '#2f4a45', 10)
        .cyl(0, 0.12, 0, 0.12, 0.09, 0.24, '#2f4a45', 10)
        .tube(
          [
            [0, 3.3, 0],
            [0.05, 3.75, 0],
            [0.4, 3.85, 0],
            [0.62, 3.6, 0],
          ],
          0.025,
          '#2f4a45',
          16,
        )
        .add(new T.ConeGeometry(0.2, 0.18, 14), '#2f4a45', 0.62, 3.52, 0);
      const l = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), glow('#ffe9a8', 1.3));
      l.position.set(0.62, 3.4, 0);
      return group(b.done(), l);
    },
  },
  cot_dien: {
    mo: 'cột điện',
    f: () => {
      const b = new B();
      b.cyl(0, 3.2, 0, 0.13, 0.09, 6.4, '#9b938e', 12);
      b.box(0, 5.7, 0, 1.3, 0.09, 0.09, '#6b4f3c')
        .cyl(0.32, 5.05, 0.1, 0.17, 0.17, 0.6, '#7b8390', 14)
        .bx(-0.02, 1.6, 0.16, 0.34, 0.5, 0.2, '#aab2ba');
      return b.done();
    },
  },
  nha_tranh: {
    mo: 'nhà tranh',
    f: () => {
      const b = new B(),
        W = 3;
      b.bx(0, 0, 0, W, 1.3, 1.7, '#d3bd93').bx(0, 0, 0.87, 0.62, 1.05, 0.04, '#3b2a20');
      for (const x of [-0.95, 0.95]) {
        b.box(x, 0.8, 0.87, 0.42, 0.36, 0.04, '#3b2a20');
        for (let i = -1; i < 2; i++) b.box(x + i * 0.1, 0.8, 0.9, 0.025, 0.36, 0.02, '#a67c4a');
      }
      for (const x of [-1.45, -0.45, 0.45, 1.45]) b.cyl(x, 0.68, 1, 0.045, 0.045, 1.36, '#8a6238', 8);
      const n = 9;
      for (let r = 0; r < n; r++) {
        const q = r / n;
        for (const d of [-1, 1])
          for (let i = 0; i < 26; i++) {
            const g = new T.BoxGeometry(0.16, 0.05, 0.34);
            b.add(
              g,
              pick(['#c9a55c', '#b48f4b', '#d9b970', '#a5803f'], i + r * 26, 3),
              -W / 2 - 0.2 + ((W + 0.4) * (i + 0.5)) / 26,
              2.35 - q * 1.08 + rr(i, r, -0.02, 0.02),
              d * (0.06 + q * 1.22),
              d * 0.72,
              0,
              rr(i, r + 5, -0.09, 0.09),
            );
          }
      }
      b.cyl(0, 2.4, 0, 0.1, 0.1, W + 0.5, '#a5803f', 8, 0, Math.PI / 2);
      return b.done();
    },
  },
  dong_rom: {
    mo: 'đống rơm',
    f: () => {
      const b = new B();
      b.add(
        new T.LatheGeometry(
          [
            [0.95, 0],
            [1.02, 0.35],
            [0.85, 0.9],
            [0.45, 1.45],
            [0.04, 1.8],
          ].map(([x, y]) => new T.Vector2(x, y)),
          22,
        ),
        '#b5843a',
        0,
        0,
        0,
        0,
        0,
        0,
        '#e3b85e',
      );
      for (let i = 0; i < 190; i++) {
        const q = rnd(i, 2),
          a = rnd(i, 3) * TAU,
          r = lerp(1.03, 0.12, q ** 1.4);
        b.box(
          Math.cos(a) * r,
          q * 1.72,
          Math.sin(a) * r,
          0.02,
          0.3,
          0.02,
          pick(['#e8c26a', '#c4923f', '#d8ab52'], i),
          a,
          rr(i, 4, -0.3, 0.3),
          rr(i, 5, -0.5, 0.5),
        );
      }
      b.cyl(0, 1.95, 0, 0.025, 0.025, 0.6, '#8a6238', 6);
      return b.done();
    },
  },
  trau: {
    mo: 'con trâu',
    f: () => {
      const b = new B(),
        c = '#6d5f66',
        d = '#4f444c';
      b.sph(0, 0.95, 0, 0.5, c, 0.82, 20, '#8a7a80', 1.5, 0.8);
      b.sph(0.62, 1.08, 0, 0.32, c, 0.95, 14);
      for (const [x, z] of [
        [-0.5, 0.2],
        [-0.5, -0.2],
        [0.48, 0.2],
        [0.48, -0.2],
      ])
        b.cyl(x, 0.36, z, 0.08, 0.1, 0.74, d, 10);
      const h = new B();
      h.sph(0, 0, 0, 0.24, c, 0.9, 14, undefined, 1.35, 0.85).sph(0.24, -0.07, 0, 0.15, '#93838a', 0.8, 12);
      for (const s of [-1, 1]) {
        h.tube(
          [
            [-0.05, 0.14, s * 0.12],
            [-0.12, 0.26, s * 0.34],
            [-0.32, 0.42, s * 0.42],
            [-0.52, 0.44, s * 0.34],
          ],
          0.045,
          '#2f2a30',
        );
        h.sph(-0.1, 0.04, s * 0.26, 0.09, c, 0.5, 8, undefined, 0.7, 1.5)
          .sph(0.12, 0.06, s * 0.185, 0.035, '#fff', 1, 8)
          .sph(0.145, 0.06, s * 0.2, 0.02, '#111', 1, 6)
          .sph(0.36, -0.05, s * 0.06, 0.02, '#332', 1, 6);
      }
      const hm = h.done();
      hm.position.set(1.02, 1.16, 0);
      up(hm, (t) => {
        hm.rotation.z = -0.1 + 0.13 * Math.sin(t * 0.9);
      });
      const tl = new B();
      tl.tube(
        [
          [0, 0, 0],
          [-0.12, -0.2, 0],
          [-0.1, -0.55, 0],
        ],
        0.025,
        d,
      ).sph(-0.1, -0.6, 0, 0.06, '#2f2a30', 1.4, 8);
      const tm = tl.done();
      tm.position.set(-0.73, 1.1, 0);
      up(tm, (t) => {
        tm.rotation.x = 0.5 * Math.sin(t * 2.3);
      });
      return group(b.done(), hm, tm);
    },
  },
  giuong: {
    mo: 'giường gỗ',
    f: () => {
      const b = new B(),
        w = '#a45a2c',
        q = '#7f421f';
      b.bx(0, 0.22, 0, 2.3, 0.2, 2.5, w);
      for (const x of [-1.15, 1.15]) {
        b.bx(x, 0, -1.25, 0.16, 1.55, 0.16, q)
          .sph(x, 1.62, -1.25, 0.12, w, 1, 12)
          .bx(x, 0, 1.25, 0.16, 0.62, 0.16, q)
          .sph(x, 0.68, 1.25, 0.1, w, 1, 12);
      }
      b.bx(0, 0.4, -1.28, 2.2, 1, 0.09, w).bx(0, 0.3, 1.28, 2.2, 0.2, 0.09, w);
      const g = new T.BoxGeometry(2.16, 0.32, 2.4, 1, 1, 1);
      b.add(g, '#e6e9f2', 0, 0.56, 0, 0, 0, 0, '#ffffff');
      for (const x of [-0.72, 0.72]) b.sph(x, 0.82, -0.95, 0.4, '#ffffff', 0.42, 14, undefined, 1.1, 0.6);
      return b.done();
    },
  },
  ke_sach: {
    mo: 'kệ sách',
    f: (p) => {
      const b = new B(),
        w = '#99572b';
      b.bx(0, 0, -0.16, 1.2, 2.1, 0.05, '#6e3a1c');
      for (const x of [-0.6, 0.6]) b.bx(x, 0, 0, 0.07, 2.1, 0.36, w);
      for (let r = 0; r < 5; r++) {
        b.bx(0, r * 0.5, 0, 1.2, 0.06, 0.36, w);
        if (r < 4) {
          let x = -0.53,
            i = r * 20;
          while (x < 0.46) {
            const bw = rr(i, 3, 0.05, 0.11),
              h = rr(i, 4, 0.26, 0.4);
            if (rnd(i, 6) > 0.1)
              b.bx(
                x + bw / 2,
                r * 0.5 + 0.06,
                0.02,
                bw - 0.008,
                h,
                0.24,
                pick(['#e5483b', '#3f86dd', '#f4bd3a', '#49a860', '#8c63cf', '#f1ece0', '#ef7f3a'], i, 5 + (p.x ?? 0)),
              );
            x += bw;
            i++;
          }
        }
      }
      return b.done();
    },
  },
  tham: {
    mo: 'thảm tròn',
    f: () => {
      const b = new B();
      ['#f3e2b2', '#e9583f', '#fbf6ea', '#3f86cc', '#fbf6ea', '#f3bf4c'].forEach((c, i) =>
        b.cyl(0, 0.012 + i * 0.004, 0, 2.5 - i * 0.43, 2.5 - i * 0.43, 0.016, c, 56),
      );
      return b.done();
    },
  },
  nhiet_ke: {
    mo: 'nhiệt kế lớn, mức: [đầu, cuối] từ 0 đến 1',
    f: (p) => {
      const b = new B();
      b.bx(0, 0, -0.05, 0.78, 2.7, 0.12, '#8a4a24').bx(0, 0.1, 0.02, 0.6, 2.5, 0.04, '#fbf3df');
      for (let i = 0; i < 17; i++) b.box(0.16, 0.78 + i * 0.1, 0.05, i % 4 ? 0.1 : 0.19, 0.014, 0.01, '#5a3a2a');
      b.cyl(0, 1.5, 0.08, 0.062, 0.062, 1.75, '#dfe8ee', 12);
      const g = b.done(),
        m = mat('#ff3b2e', { emissive: '#a01208', emissiveIntensity: 0.6 }),
        bulb = new T.Mesh(new T.SphereGeometry(0.2, 18, 12), m),
        col = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 1, 12), m);
      bulb.position.set(0, 0.45, 0.1);
      const [a, z] = p.muc ?? [0.4, 0.4];
      const cold = new T.Color('#4aa3ff'),
        hot = new T.Color('#ff3b2e'),
        o = group(g, bulb, col);
      [-20, 0, 20, 40].forEach((n, i) => {
        const l = label(String(n), 0.17, 0.1, '#fbf3df', '#5a3a2a');
        l.position.set(-0.18, 0.78 + i * 0.4, 0.05);
        o.add(l);
      });
      return up(o, (_, c) => {
        const q = lerp(a, z, smooth((c.shotT - (p.luc ?? 0)) / (p.trong ?? 1.6))),
          h = 0.22 + q * 1.62;
        col.scale.y = h;
        col.position.set(0, 0.5 + h / 2, 0.09);
        m.color.copy(cold).lerp(hot, clamp(q * 1.6 - 0.2));
        m.emissive.copy(m.color).multiplyScalar(0.45);
      });
    },
  },
  trai_dat: {
    mo: 'Trái Đất có mặt; mat: vui, ngu, lanh, nong, buon',
    f: (p) => {
      const r = p.r ?? 0.95,
        earth = tex('earth', 1024, 512, (c) => {
          const g = c.createLinearGradient(0, 0, 0, 512);
          g.addColorStop(0, '#3fa7e8');
          g.addColorStop(0.5, '#1f7fd0');
          g.addColorStop(1, '#1a63b4');
          c.fillStyle = g;
          c.fillRect(0, 0, 1024, 512);
          const blob = (x: number, y: number, s: number, sd: number) => {
            for (const [k, col] of [
              [1.13, '#8fd6f5'],
              [1, '#6cba4d'],
              [0.66, '#8ccc58'],
            ] as const) {
              c.fillStyle = col;
              c.beginPath();
              for (let i = 0; i <= 26; i++) {
                const a = (i / 26) * TAU,
                  R = s * k * (0.72 + 0.3 * Math.sin(a * 3 + sd) + 0.2 * Math.sin(a * 5 + sd * 2) + 0.12 * Math.sin(a * 9 + sd));
                c.lineTo(x + R * Math.cos(a) * 1.25, y + R * Math.sin(a));
              }
              c.fill();
            }
          };
          blob(190, 120, 80, 1);
          blob(300, 175, 46, 3);
          blob(330, 350, 50, 5);
          blob(70, 330, 60, 8);
          blob(530, 130, 78, 2.2);
          blob(610, 330, 60, 4.1);
          blob(800, 140, 92, 6.6);
          blob(880, 350, 48, 7.7);
          blob(960, 240, 34, 9);
          c.fillStyle = '#f4fbff';
          c.beginPath();
          c.moveTo(0, 0);
          for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 26 + 12 * Math.sin(x * 0.031));
          c.lineTo(1024, 0);
          c.fill();
          c.beginPath();
          c.moveTo(0, 512);
          for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 482 + 9 * Math.sin(x * 0.025));
          c.lineTo(1024, 512);
          c.fill();
        });
      const m = mat('#ffffff', { map: earth, emissive: '#ffffff', emissiveMap: earth, emissiveIntensity: 0.28 }),
        s = new T.Mesh(new T.SphereGeometry(r, 48, 32), m),
        f = facePlane(r * 1.45);
      f.position.z = r * 1.02;
      s.castShadow = s.receiveShadow = true;
      s.rotation.y = -1.2;
      const veil = new T.Mesh(
        new T.SphereGeometry(r * 1.006, 48, 32),
        new T.MeshLambertMaterial({ color: '#ff5a1e', transparent: true, opacity: 0, depthWrite: false }),
      );
      const g = group(s, veil, f),
        lo = new T.Color();
      return up(g, (t, c) => {
        const md = p.mat ?? 'vui',
          seq = Array.isArray(md) ? (c.shotT < (p.doi ?? c.dur / 2) ? md[0] : md[1]) : md;
        f.userData.draw(seq, t);
        const hot = seq === 'nong' ? ramp(c.shotT, 0, 0.8) : 0,
          cold = seq === 'lanh' ? 1 : 0;
        lo.set(cold ? '#d4f0ff' : '#ff6a26');
        const vm = veil.material;
        vm.color.copy(lo);
        vm.emissive.copy(lo).multiplyScalar(0.35);
        vm.opacity = cold ? 0.5 : hot * 0.55;
        veil.visible = vm.opacity > 0.01;
        g.children[0].position.x = veil.position.x = f.position.x = cold ? 0.012 * Math.sin(t * 60) : 0;
        s.scale.setScalar(1 + 0.012 * Math.sin(t * 2));
        veil.scale.copy(s.scale);
      });
    },
  },
  chan: {
    mo: 'chăn phủ giường, lop: số lớp, roi: giây bắt đầu rơi',
    f: (p) => {
      const g = new T.Group(),
        pal = [
          ['#4f8fe0', '#bcd9fb'],
          ['#f1803a', '#fbd08d'],
          ['#c868d8', '#f0c4f4'],
          ['#e8c23c', '#fdf0b0'],
          ['#4a5a96', '#8f9fd0'],
        ];
      const n = p.lop ?? 1,
        off = p.tu ?? 0;
      for (let i = 0; i < n; i++) {
        const [a, b] = pal[(i + off) % 5],
          m = blanket(a, b, 2.4, 2.02, i);
        g.add(m);
        up(m, (t, c) => {
          const st = p.roi === undefined ? -9 : p.roi + i * (p.cach ?? 0.55),
            up2 = p.bay !== undefined ? ramp(c.shotT, p.bay, 0.7) : 0,
            q = Math.max(0, smooth((c.shotT - st) / 0.55) - up2);
          m.visible = c.shotT > st - 0.5 && up2 < 0.99;
          m.userData.drape(t, q, 0.74);
          m.position.y = up2 * 1.4;
        });
      }
      g.position.z = 0.32;
      return g;
    },
  },
  mat_troi: {
    mo: 'mặt trời hoạt hình',
    f: (p) => {
      const g = new T.Group(),
        r = p.r ?? 0.8;
      const d = new T.Mesh(new T.CircleGeometry(r, 40), glow('#ffd531', 1.25));
      g.add(d);
      const rays = new T.Group();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU,
          m = new T.Mesh(new T.ConeGeometry(r * 0.13, r * 0.34, 3), glow('#ffb52a', 1.2));
        m.position.set(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32, 0);
        m.rotation.z = a - Math.PI / 2;
        m.scale.z = 0.1;
        rays.add(m);
      }
      g.add(rays);
      const h = new T.Sprite(
        new T.SpriteMaterial({ map: softTex(), color: '#ffe28a', transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending }),
      );
      h.scale.setScalar(r * 5);
      h.position.z = -0.5;
      g.add(h);
      g.traverse((o) => {
        const q = (o as T.Mesh).material as T.Material & { fog?: boolean };
        if (q && 'fog' in q) q.fog = false;
      });
      if (p.mat) {
        const f = facePlane(r * 1.7);
        f.position.z = 0.03;
        g.add(f);
        up(f, (t) => f.userData.draw(p.mat, t));
      }
      return up(g, (t) => {
        rays.rotation.z = t * 0.25;
      });
    },
  },
  tia_nang: {
    mo: 'vạch nắng rơi xuống',
    f: (p) => {
      const g = new T.Group(),
        m = glow(p.mau ?? '#ffe34d', 1.5),
        n = p.so ?? 26;
      for (let i = 0; i < n; i++) {
        const q = new T.Mesh(new T.CapsuleGeometry(0.022, 0.3, 3, 6), m);
        q.rotation.z = 0.42;
        g.add(q);
      }
      return up(g, (t) =>
        g.children.forEach((q, i) => {
          const k = (t * 0.75 + rnd(i, 4)) % 1;
          q.position.set(rr(i, 1, -3, 3) + k * 1.9 - 1, 5.6 - k * 5.4, rr(i, 2, -2.5, 1.2));
          q.scale.setScalar(Math.min(1, k * 8, (1 - k) * 8));
        }),
      );
    },
  },
  hoi_nong: {
    mo: 'mũi tên nhiệt bay lên',
    f: (p) => {
      const g = new T.Group(),
        n = p.so ?? 8,
        tr = p.tran;
      for (let i = 0; i < n; i++) g.add(arrow(p.mau ?? '#ff7a2c', 1.15));
      return up(g, (t) =>
        g.children.forEach((q, i) => {
          let k = (t * 0.42 + rnd(i, 4)) % 1;
          const x = rr(i, 1, -2.6, 2.6),
            z = rr(i, 2, -2.6, 0);
          const y = tr ? (k < 0.5 ? k * 2 * tr : tr * (2 - 2 * k)) : k * 5;
          q.position.set(x, y, z);
          q.rotation.z = tr && k > 0.5 ? Math.PI : 0;
          q.scale.setScalar(Math.min(1, k * 7, (1 - k) * 7) * (p.co ?? 1));
        }),
      );
    },
  },
  phan_tu: {
    mo: 'phân tử khí có mặt, khi: CO2, CH4, H2O, N2, O2; nhan: hiện tên',
    f: (p) => {
      const k = p.khi ?? 'CO2',
        b = new B(),
        def: Record<string, [string, number, string, [number, number, number][], number, string]> = {
          CO2: [
            '#34323e',
            0.3,
            '#e33a30',
            [
              [-0.44, 0, 0],
              [0.44, 0, 0],
            ],
            0.24,
            '#4a4654',
          ],
          CH4: [
            '#2f9a5a',
            0.3,
            '#f4f6fa',
            [
              [-0.3, 0.22, 0.05],
              [0.3, 0.22, 0.05],
              [-0.24, -0.27, 0.05],
              [0.24, -0.27, 0.05],
            ],
            0.15,
            '#2f9a5a',
          ],
          H2O: [
            '#3a8be8',
            0.33,
            '#f4f6fa',
            [
              [-0.29, -0.24, 0.05],
              [0.29, -0.24, 0.05],
            ],
            0.17,
            '#3a8be8',
          ],
          N2: ['#5a78d8', 0.27, '#7894ea', [[0.4, 0, 0]], 0.27, '#5a78d8'],
          O2: ['#e0584a', 0.27, '#ee7a6c', [[0.4, 0, 0]], 0.27, '#e0584a'],
        };
      const [c0, r0, c1, ps, r1, lb] = def[k] ?? def.CO2;
      b.sph(0, 0, 0, r0, c0, 1, 40);
      ps.forEach((q) => b.sph(...q, r1, c1, 1, 32));
      const f = facePlane(r0 * 1.7, false, k === 'CO2' ? '#ffffff' : undefined);
      f.position.z = r0 * 1.02;
      const g = group(b.done(), f);
      if (p.nhan) {
        const l = label(k.replace('2', '₂').replace('4', '₄'), 0.62, 0.26, lb, '#ffffff', { r: 40, bd: '#ffffff' });
        l.position.set(0, -0.62, 0.05);
        g.add(l);
        up(l, (_, c) => {
          l.scale.setScalar(Math.max(0.001, pop((c.shotT - (p.nhan === true ? 0.3 : p.nhan)) / 0.4)));
        });
      }
      const sd = (p.x ?? 0) * 3 + (p.y ?? 0);
      return up(g, (t) => {
        f.userData.draw(p.mat ?? 'binh', t + sd);
        g.children[0].position.y = f.position.y = 0.07 * Math.sin(t * 1.7 + sd);
        g.children[0].rotation.z = 0.12 * Math.sin(t * 1.1 + sd);
      });
    },
  },
  khinh_khi_cau: {
    mo: 'khinh khí cầu, đặt người vào cùng toạ độ x, y cộng 0.35',
    f: () => {
      const b = new B(),
        pr = (v: number): number => 1.35 * Math.sin(Math.PI * Math.min(1, 0.1 + v * 0.9)) ** 0.72 * (v < 0.02 ? 0.3 : 1),
        cs = ['#e5402f', '#ffd24a', '#fff6e6'];
      for (let i = 0; i < 12; i++) {
        const g = new T.LatheGeometry(
          Array.from({ length: 17 }, (_, j) => new T.Vector2(Math.max(0.01, pr(j / 16)), (j / 16) * 2.9)),
          5,
          (i / 12) * TAU,
          TAU / 12,
        );
        b.add(g, cs[i % 3], 0, 1.95, 0);
      }
      const m = b.done();
      m.material = LEAF2;
      const k = new B();
      k.cyl(0, 0.3, 0, 0.36, 0.46, 0.6, '#a9682f', 18).add(new T.TorusGeometry(0.46, 0.05, 8, 22), '#7c451d', 0, 0.6, 0, Math.PI / 2);
      for (let i = 0; i < 6; i++) k.add(new T.TorusGeometry(0.38 + i * 0.015, 0.018, 6, 22), '#87501f', 0, 0.08 + i * 0.09, 0, Math.PI / 2);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.78;
        k.tube(
          [
            [Math.cos(a) * 0.42, 0.6, Math.sin(a) * 0.42],
            [Math.cos(a) * 0.4, 2.05, Math.sin(a) * 0.4],
          ],
          0.016,
          '#5b3a22',
          4,
        );
      }
      return group(m, k.done());
    },
  },
  nuoc: {
    mo: 'mặt nước dâng, cao: [đầu, cuối]',
    f: (p) => {
      const g = new T.PlaneGeometry(40, 40, 90, 90),
        m = new T.Mesh(g, new T.MeshLambertMaterial({ color: p.mau ?? '#2f8fa8', transparent: true, opacity: 0.86 }));
      g.rotateX(-Math.PI / 2);
      m.receiveShadow = true;
      const [a, z] = p.cao ?? [0, 0.3];
      return up(m, (t, c) => {
        const q = g.attributes.position;
        for (let i = 0; i < q.count; i++) {
          const x = q.getX(i),
            y = q.getZ(i);
          q.setY(i, 0.05 * Math.sin(x * 1.3 + t * 1.6) + 0.04 * Math.sin(y * 1.9 - t * 1.9));
        }
        q.needsUpdate = true;
        g.computeVertexNormals();
        m.position.y = lerp(a, z, smooth(c.shotT / (p.trong ?? c.dur)));
      });
    },
  },
  be_tre: {
    mo: 'bè tre',
    f: () => {
      const b = new B();
      for (let i = 0; i < 12; i++)
        b.cyl(0, 0.08, -1 + i * 0.18, 0.095, 0.095, 4.2 + rr(i, 1, -0.2, 0.2), pick(['#d9a441', '#c98f35', '#e6b957'], i), 10, 0, Math.PI / 2);
      for (const x of [-1.5, 0, 1.5]) b.cyl(x, 0.19, 0, 0.05, 0.05, 2.3, '#8a5a2c', 8, Math.PI / 2);
      return b.done();
    },
  },
  tuyet_dong: {
    mo: 'đống tuyết',
    f: () => {
      const b = new B();
      for (let i = 0; i < 9; i++)
        b.sph(rr(i, 1, -0.75, 0.75), rr(i, 2, 0, 0.4), rr(i, 3, -0.35, 0.35), rr(i, 4, 0.3, 0.58), '#dcebf8', 0.8, 14, '#ffffff');
      return b.done();
    },
  },
  canh_cut: {
    mo: 'chim cánh cụt',
    f: () => {
      const b = new B();
      b.sph(0, 0.42, 0, 0.3, '#23262f', 1.35, 18)
        .sph(0, 0.4, 0.09, 0.24, '#f7f8fa', 1.35, 16)
        .sph(0, 0.88, 0, 0.22, '#23262f', 1, 16)
        .sph(0.0, 0.85, 0.09, 0.15, '#f7f8fa', 0.9, 14);
      b.add(new T.ConeGeometry(0.05, 0.14, 8), '#ffa62b', 0, 0.84, 0.27, Math.PI / 2);
      for (const d of [-1, 1])
        b.sph(d * 0.08, 0.92, 0.2, 0.032, '#15161c', 1, 8)
          .sph(d * 0.31, 0.46, 0, 0.09, '#23262f', 2.4, 10, undefined, 0.5, 1)
          .sph(d * 0.12, 0.04, 0.12, 0.1, '#ffa62b', 0.4, 8, undefined, 1, 1.4);
      const m = b.done();
      return up(m, (t) => {
        m.rotation.z = 0.07 * Math.sin(t * 4);
      });
    },
  },
  dong_than: {
    mo: 'đống than',
    f: () => {
      const b = new B();
      for (let i = 0; i < 130; i++) {
        const q = rnd(i, 1),
          a = rnd(i, 2) * TAU,
          r = 1.25 * (1 - q) * Math.sqrt(rnd(i, 6) * 0.7 + 0.3);
        b.add(
          new T.DodecahedronGeometry(rr(i, 3, 0.13, 0.25), 0),
          pick(['#2b2220', '#3a2c27', '#201a1b', '#4a3429'], i),
          Math.cos(a) * r,
          q * 1.05 + 0.06,
          Math.sin(a) * r * 0.7,
          rnd(i, 4) * 3,
          rnd(i, 5) * 3,
        );
      }
      return b.done();
    },
  },
  o_to: {
    mo: 'ô tô',
    f: (p) => {
      const b = new B(),
        c = p.mau ?? '#f2b01e';
      b.sph(0, 0.62, 0, 0.62, c, 0.5, 20, '#ffd76a', 2, 0.85)
        .bx(0, 0.4, 0, 2.3, 0.3, 1, c)
        .sph(-0.1, 0.98, 0, 0.5, c, 0.72, 18, '#ffd76a', 1.45, 0.82);
      b.box(-0.1, 1.02, 0.4, 1.1, 0.3, 0.06, '#33424f').box(-0.1, 1.02, 0.4, 0.05, 0.32, 0.08, c);
      b.sph(1.17, 0.6, 0.3, 0.1, '#fff3cf', 1, 10).sph(1.17, 0.6, -0.3, 0.1, '#fff3cf', 1, 10);
      for (const x of [-0.72, 0.74])
        for (const z of [-0.48, 0.48])
          b.cyl(x, 0.28, z, 0.27, 0.27, 0.18, '#23212a', 18, Math.PI / 2).cyl(x, 0.28, z * 1.03, 0.14, 0.14, 0.19, '#d5dbe3', 14, Math.PI / 2);
      return b.done();
    },
  },
  cot_xang: {
    mo: 'cột bơm xăng',
    f: () => {
      const b = new B();
      b.bx(0, 0, 0, 0.7, 1.6, 0.45, '#e5402f')
        .bx(0, 1.6, 0, 0.8, 0.14, 0.52, '#fbf5ec')
        .bx(0, 1.02, 0.22, 0.5, 0.36, 0.04, '#2a3a44')
        .tube(
          [
            [0.36, 1.2, 0.1],
            [0.62, 1, 0.12],
            [0.6, 0.5, 0.12],
            [0.4, 0.8, 0.12],
          ],
          0.03,
          '#23212a',
        );
      const l = label('XĂNG', 0.5, 0.2, '#fbf5ec', '#e5402f');
      l.position.set(0, 0.66, 0.235);
      return group(b.done(), l);
    },
  },
  khoi: {
    mo: 'cột khói bốc lên',
    f: (p) =>
      puffs(p.so ?? 16, p.mau ?? '#5d5258', (i, t) => {
        const n = p.so ?? 16,
          k = (t * 0.16 + i / n) % 1;
        return [k * (p.gio ?? 1.1) + 0.16 * Math.sin(i * 2.1 + t), k * 3.4, 0, 0.5 + k * 2.1, 0.62 * Math.min(1, k * 7) * (1 - k)];
      }),
  },
  ong_khoi: {
    mo: 'ống khói sọc',
    f: (p) => {
      const b = new B(),
        h = p.cao ?? 4.4;
      b.cyl(0, h / 2, 0, 0.42, 0.3, h, '#d3432e', 20);
      for (const q of [0.7, 0.9]) b.cyl(0, h * q, 0, 0.42 - q * 0.12 + 0.015, 0.42 - q * 0.12, 0.4, '#fbf0e2', 20);
      const s = PROPS.khoi.f({ mau: '#4d4348', gio: p.gio ?? 1.3 });
      s.position.y = h;
      return group(b.done(), s);
    },
  },
  ban: {
    mo: 'bàn gỗ',
    f: (p) => {
      const b = new B(),
        w = p.rong ?? 1.5;
      b.bx(0, 0.7, 0, w, 0.07, 0.75, '#b96c36');
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.bx(x * (w / 2 - 0.07), 0, z * 0.3, 0.06, 0.7, 0.06, '#5b4640');
      return b.done();
    },
  },
  ghe: {
    mo: 'ghế xoay',
    f: (p) => {
      const b = new B(),
        c = p.mau ?? '#2f86d8';
      b.cyl(0, 0.04, 0, 0.27, 0.22, 0.07, '#2b2630', 18)
        .cyl(0, 0.24, 0, 0.035, 0.035, 0.4, '#8d949e', 8)
        .cyl(0, 0.46, 0, 0.25, 0.27, 0.08, c, 20)
        .box(-0.24, 0.74, 0, 0.06, 0.42, 0.4, c);
      return b.done();
    },
  },
  may_tinh: {
    mo: 'màn hình máy tính, chu: chữ gõ dần',
    f: (p) => {
      const b = new B();
      b.bx(0, 0.02, 0, 0.36, 0.03, 0.22, '#3a3f4a')
        .bx(0, 0.04, -0.03, 0.07, 0.2, 0.05, '#3a3f4a')
        .bx(0, 0.2, 0, 1.02, 0.66, 0.05, '#23262f')
        .bx(0, 0.01, 0.34, 0.62, 0.03, 0.2, '#eef1f5');
      const cv = document.createElement('canvas');
      cv.width = 768;
      cv.height = 480;
      const tx = new T.CanvasTexture(cv);
      tx.colorSpace = T.SRGBColorSpace;
      tx.anisotropy = 8;
      const s = new T.Mesh(new T.PlaneGeometry(0.96, 0.6), new T.MeshBasicMaterial({ map: tx }));
      s.position.set(0, 0.53, 0.028);
      let last = '';
      const g = group(b.done(), s);
      up(g, (t, c) => {
        const chu = String(p.chu ?? ''),
          n = Math.floor(clamp((c.shotT - (p.luc ?? 0.2)) * (p.nhip ?? 24), 0, chu.length)),
          key = `${n}|${Math.floor(t * 2) % 2}`;
        if (key === last) return;
        last = key;
        const q = cv.getContext('2d')!;
        q.fillStyle = p.nen ?? '#fbfaf6';
        q.fillRect(0, 0, 768, 480);
        if (!chu) {
          q.fillStyle = '#dfe9f7';
          q.fillRect(60, 60, 648, 360);
          drawIconMan(q, 384, 240, 150);
        } else {
          q.fillStyle = '#2b2a33';
          q.textAlign = 'center';
          q.font = '900 52px "Be Vietnam Pro"';
          q.fillText(p.tieu_de ?? 'Trợ lý AI', 384, 100);
          q.fillStyle = '#ffffff';
          q.strokeStyle = '#d9d5ca';
          q.lineWidth = 3;
          q.beginPath();
          q.roundRect(56, 150, 656, 250, 24);
          q.fill();
          q.stroke();
          q.fillStyle = '#2b2a33';
          q.textAlign = 'left';
          q.font = '600 34px "Be Vietnam Pro"';
          let line = '',
            y = 208;
          for (const w of chu.slice(0, n).split(' ')) {
            if (q.measureText(line + w).width > 590) {
              q.fillText(line, 88, y);
              y += 48;
              line = '';
            }
            line += w + ' ';
          }
          q.fillText(line.trimEnd() + (Math.floor(t * 2) % 2 ? '|' : ''), 88, y);
          q.fillStyle = '#2f7df0';
          q.beginPath();
          q.arc(660, 350, 28, 0, TAU);
          q.fill();
          q.strokeStyle = '#fff';
          q.lineWidth = 6;
          q.beginPath();
          q.moveTo(660, 364);
          q.lineTo(660, 337);
          q.moveTo(648, 348);
          q.lineTo(660, 336);
          q.lineTo(672, 348);
          q.stroke();
        }
        tx.needsUpdate = true;
      });
      return g;
    },
  },
  bang: {
    mo: 'bảng treo tường',
    f: (p) => {
      const b = new B(),
        w = p.rong ?? 3.4,
        h = p.cao ?? 1.7;
      b.box(0, 0, 0, w + 0.14, h + 0.14, 0.06, '#c57b3c');
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        patch(
          new T.MeshLambertMaterial({
            map: tex('bangpt', 1024, 512, (c) => {
              c.fillStyle = '#efe9da';
              c.fillRect(0, 0, 1024, 512);
              const cs = ['#ffd9c2', '#fff0b8', '#d5efc4', '#ffd0d0', '#e6d6f7', '#cde8f5', '#fbe3b5', '#d8f0de'];
              for (let i = 0; i < 8; i++) {
                const x = 36 + (i % 4) * 244,
                  y = 34 + Math.floor(i / 4) * 240;
                c.fillStyle = cs[i];
                c.strokeStyle = '#8f8778';
                c.lineWidth = 4;
                c.fillRect(x, y, 216, 150);
                c.strokeRect(x, y, 216, 150);
                drawIconMan(c, x + 60 + (i % 3) * 45, y + 82, 52);
                c.fillStyle = '#b9b0a0';
                c.fillRect(x, y + 166, 190, 9);
                c.fillRect(x, y + 184, 130, 9);
              }
            }),
          }),
        ),
      );
      m.position.z = 0.035;
      m.receiveShadow = true;
      return group(b.done(), m);
    },
  },
  bien: {
    mo: 'biển chữ 3D, chu, mau, nen',
    f: (p) => {
      const w = p.rong ?? 1.6,
        h = p.cao ?? 0.6,
        l = label(p.chu ?? '...', w, h, p.nen ?? '#fff6dc', p.mau ?? '#d3302a', { bd: p.mau ?? '#d3302a', r: 20 });
      return p.luc !== undefined ? up(l, (_, c) => l.scale.setScalar(Math.max(0.001, pop((c.shotT - p.luc) / 0.4)))) : l;
    },
  },
  bang_gia: {
    mo: 'khối băng trong suốt',
    f: (p) => {
      const g = new T.Group(),
        w = p.rong ?? 1.1,
        h = p.cao ?? 1.9;
      const m = new T.Mesh(
        new T.BoxGeometry(w, h, 0.7),
        new T.MeshLambertMaterial({
          color: '#a9dcff',
          transparent: true,
          opacity: 0.3,
          emissive: '#5aa8e8',
          emissiveIntensity: 0.25,
          depthWrite: false,
        }),
      );
      m.position.y = h / 2;
      const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: '#f2fbff', transparent: true, opacity: 0.8 }));
      e.position.copy(m.position);
      g.add(m, e);
      return up(g, (_, c) => g.scale.setScalar(Math.max(0.001, pop((c.shotT - (p.luc ?? 0)) / 0.35))));
    },
  },
  may: {
    mo: 'đám mây',
    f: (p) => {
      const b = new B(),
        sd = Math.round((p.x ?? 0) * 3);
      for (let i = 0; i < 8; i++)
        b.sph(
          (i - 3.5) * 0.42,
          rr(i, sd, -0.05, 0.3) + 0.28 * Math.sin((i / 7) * Math.PI),
          rr(i, sd + 1, -0.25, 0.25),
          rr(i, sd + 2, 0.38, 0.62),
          '#dbe9f6',
          0.85,
          26,
          '#ffffff',
        );
      const m = b.done();
      m.material = CLOUD;
      m.castShadow = false;
      m.receiveShadow = false;
      return up(m, (t) => {
        m.position.x = (p.x ?? 0) + 0.12 * Math.sin(t * 0.3 + sd);
      });
    },
  },
  hanh_tinh: {
    mo: 'hành tinh, mau, vanh: true',
    f: (p) => {
      const r = p.r ?? 0.7,
        c = new T.Color(p.mau ?? '#ef9a4a'),
        g = new T.Group();
      const s = new T.Mesh(
        new T.SphereGeometry(r, 36, 24),
        mat('#ffffff', {
          map: tex(`ht${c.getHexString()}`, 256, 256, (q) => {
            for (let i = 0; i < 16; i++) {
              q.fillStyle = `#${c
                .clone()
                .offsetHSL(rr(i, 1, -0.02, 0.02), 0, rr(i, 2, -0.1, 0.1))
                .getHexString()}`;
              q.fillRect(0, i * 16, 256, 17);
            }
          }),
        }),
      );
      s.castShadow = true;
      g.add(s);
      if (p.vanh) {
        const v = new T.Mesh(new T.RingGeometry(r * 1.35, r * 1.95, 60), mat('#f3d9a4', { side: T.DoubleSide, transparent: true, opacity: 0.85 }));
        v.rotation.x = 1.25;
        v.rotation.y = 0.3;
        g.add(v);
      }
      return up(g, (t) => {
        s.rotation.y = t * 0.2;
      });
    },
  },
  ten_lua: {
    mo: 'tên lửa',
    f: () => {
      const b = new B();
      b.add(
        new T.LatheGeometry(
          [
            [0.22, 0],
            [0.34, 0.3],
            [0.36, 0.9],
            [0.24, 1.5],
            [0.01, 1.95],
          ].map(([x, y]) => new T.Vector2(x, y)),
          24,
        ),
        '#e9edf4',
      ).add(new T.ConeGeometry(0.23, 0.5, 24), '#e5402f', 0, 1.74, 0);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.5;
        b.box(Math.cos(a) * 0.38, 0.22, Math.sin(a) * 0.38, 0.3, 0.5, 0.06, '#e5402f', -a);
      }
      b.sph(0, 1.05, 0.28, 0.15, '#7ecbff', 1, 14);
      const g = group(b.done());
      const f = puffs(
        10,
        '#ffb23c',
        (i, t) => {
          const k = (t * 1.6 + i / 10) % 1;
          return [0.08 * Math.sin(i * 3), -k * 1.1, 0, 0.5 * (1 - k * 0.5), 1 - k];
        },
        { add: true, k: 1.6 },
      );
      g.add(f);
      return g;
    },
  },
  nha_kinh: {
    mo: 'nhà kính trồng rau, người đứng bên trong được ở z từ -0.6 đến 0.8',
    f: () => {
      const b = new B(),
        w = 3.5,
        d = 2.6,
        h = 1.95,
        top = 2.75,
        fr = '#f4f7f5';
      b.bx(0, 0, -d / 2, w, 0.22, 0.12, '#b5624a').bx(-w / 2, 0, 0, 0.12, 0.22, d, '#b5624a').bx(w / 2, 0, 0, 0.12, 0.22, d, '#b5624a');
      for (const z of [-d / 2, 0, d / 2]) {
        for (const s of [-1, 1]) {
          b.bx((s * w) / 2, 0, z, 0.07, h, 0.07, fr);
          const L = Math.hypot(w / 2, top - h);
          b.box((s * w) / 4, (h + top) / 2, z, L, 0.07, 0.07, fr, 0, 0, -s * Math.atan2(top - h, w / 2));
        }
      }
      for (const x of [-w / 6, w / 6]) b.bx(x, 0, -d / 2, 0.05, 2.45, 0.05, fr);
      b.box(0, top, 0, 0.07, 0.07, d, fr).box(-w / 2, h, 0, 0.07, 0.07, d, fr).box(w / 2, h, 0, 0.07, 0.07, d, fr).box(0, h, -d / 2, w, 0.05, 0.05, fr);
      // hai luống rau và giàn cà chua sát vách sau
      for (const s of [-1, 1]) b.bx(s * 1.15, 0, -0.75, 0.95, 0.3, 0.8, '#8a5530').bx(s * 1.15, 0.28, -0.75, 0.85, 0.05, 0.7, '#4a2f20');
      for (let i = 0; i < 14; i++) {
        const s = i % 2 ? 1 : -1,
          x = s * 1.15 + rr(i, 1, -0.36, 0.36),
          z = -0.75 + rr(i, 2, -0.24, 0.26);
        leafBall(b, x, 0.46, z, 0.16, 9, i + 3, ['#5fbf4a', '#7ed05a', '#4aa63f']);
      }
      for (let i = 0; i < 4; i++) {
        const x = [-1.35, -0.85, 0.85, 1.35][i];
        b.bx(x, 0.3, -1.05, 0.03, 1.25, 0.03, '#c99a5b');
        for (let k = 0; k < 3; k++) {
          leafBall(b, x, 0.75 + k * 0.33, -1.05, 0.2, 9, i * 5 + k, la);
          b.sph(x + rr(i * 3 + k, 6, -0.16, 0.16), 0.7 + k * 0.33, -0.86, 0.065, '#ee3f2f', 1, 12, '#ff7a55');
        }
      }
      const glass = new T.MeshLambertMaterial({ color: '#bfeaf2', transparent: true, opacity: 0.27, emissive: '#8fd8ea', emissiveIntensity: 0.35, side: T.DoubleSide, depthWrite: false }),
        g = group(b.done()),
        pane = (pw: number, ph: number, x: number, y: number, z: number, rx: number, ry: number, rz = 0) => {
          const m = new T.Mesh(new T.PlaneGeometry(pw, ph), glass);
          m.rotation.set(rx, ry, rz);
          m.position.set(x, y, z);
          g.add(m);
        };
      const shine = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.38, depthWrite: false });
      for (const [x, y, k] of [
        [-1.2, 1.55, 0.09],
        [-1.02, 1.5, 0.04],
        [0.12, 1.75, 0.07],
        [1.15, 1.6, 0.09],
      ]) {
        const m = new T.Mesh(new T.PlaneGeometry(k, 0.75), shine);
        m.rotation.z = -0.6;
        m.position.set(x, y, -d / 2 + 0.06);
        g.add(m);
      }
      pane(w, h, 0, h / 2, -d / 2, 0, 0);
      for (const s of [-1, 1]) {
        pane(d, h, (s * w) / 2, h / 2, 0, 0, Math.PI / 2);
        const r = new T.Group(),
          m = new T.Mesh(new T.PlaneGeometry(Math.hypot(w / 2, top - h), d), glass);
        m.rotation.x = -Math.PI / 2;
        r.add(m);
        r.rotation.z = -s * Math.atan2(top - h, w / 2);
        r.position.set((s * w) / 4, (h + top) / 2 + 0.1, 0);
        g.add(r);
      }
      return g;
    },
  },
  khi_quyen: {
    mo: 'vòng khí quyển quanh Trái Đất, đặt cùng toạ độ; r: bán kính, lop: số lớp hoặc [đầu, cuối], luc, trong, mau',
    f: (p) => {
      const g = new T.Group(),
        r = p.r ?? 0.95,
        [a, z] = Array.isArray(p.lop) ? p.lop : [p.lop ?? 1, p.lop ?? 1],
        n = Math.max(a, z),
        c = new T.Color(p.mau ?? '#8fd8ff');
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(
          new T.RingGeometry(r * (1.05 + i * 0.13), r * (1.165 + i * 0.13), 96),
          new T.MeshBasicMaterial({ color: c.clone().offsetHSL(0, 0, -0.05 * i), transparent: true, opacity: 0.55, depthWrite: false }),
        );
        m.position.z = -0.02 * (i + 1);
        g.add(m);
      }
      return up(g, (t, sh) =>
        g.children.forEach((m, i) => {
          const k = i < a ? 1 : ramp(sh.shotT, (p.luc ?? 0) + (i - a) * ((p.trong ?? 1.2) / Math.max(1, n - a)), 0.4);
          m.scale.setScalar(Math.max(0.001, (0.9 + 0.1 * k) * (1 + 0.008 * Math.sin(t * 2 + i))));
          ((m as T.Mesh).material as T.MeshBasicMaterial).opacity = 0.55 * k * (1 - i * 0.07);
        }),
      );
    },
  },
  tia_mau: {
    mo: 'sóng ánh sáng màu, tu, den: điểm đầu/cuối, mau, bo: bước sóng, mui: true thêm đầu mũi tên',
    f: (p) => {
      const g = new T.Group(),
        a = new T.Vector3(...(p.tu ?? [-2, 4, 0])),
        z = new T.Vector3(...(p.den ?? [1, 1, 0])),
        n = 90,
        L = a.distanceTo(z),
        dir = z.clone().sub(a).normalize(),
        side = new T.Vector3(-dir.y, dir.x, 0),
        w = p.bo ?? 0.5,
        am = p.bien ?? 0.12;
      const line = new T.Mesh(new T.BufferGeometry(), glow(p.mau ?? '#3b82f6', 1.35));
      g.add(line);
      const tip = p.mui ? new T.Mesh(new T.ConeGeometry((p.day ?? 0.035) * 3.4, (p.day ?? 0.035) * 7, 14), line.material) : null;
      if (tip) {
        tip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
        g.add(tip);
      }
      return up(g, (t, c) => {
        const q = clamp((c.shotT - (p.luc ?? 0)) / (p.trong ?? 0.7));
        line.visible = q > 0.02;
        if (tip) tip.visible = line.visible;
        if (!line.visible) return;
        const m = Math.max(3, Math.floor(n * q)),
          pts = Array.from({ length: m }, (_, i) => {
            const s = (i / (n - 1)) * L;
            return a
              .clone()
              .addScaledVector(dir, s)
              .addScaledVector(side, am * Math.sin((s / w) * TAU - t * 7));
          });
        if (tip) tip.position.copy(pts[m - 1]).addScaledVector(dir, (p.day ?? 0.035) * 3);
        line.geometry.dispose();
        line.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), m * 2, p.day ?? 0.035, 6);
      });
    },
  },
  mua: { mo: 'mưa', f: () => roi(160, '#cfe6ff', 0.5, 9, true) },
  tuyet_roi: { mo: 'tuyết rơi', f: () => roi(170, '#ffffff', 0.95, 1.5, false) },
  den_ban: {
    mo: 'đèn bàn ấm',
    f: () => {
      const b = new B();
      b.cyl(0, 0.02, 0, 0.14, 0.12, 0.04, '#c98a2d', 14).cyl(0, 0.22, 0, 0.02, 0.02, 0.4, '#c98a2d', 8);
      const s = new T.Mesh(new T.CylinderGeometry(0.12, 0.22, 0.26, 18, 1, true), glow('#ffdc92', 1.4, { side: T.DoubleSide }));
      s.position.y = 0.5;
      const h = new T.Sprite(
        new T.SpriteMaterial({ map: softTex(), color: '#ffc65a', transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }),
      );
      h.scale.setScalar(1.7);
      h.position.y = 0.5;
      return group(b.done(), s, h);
    },
  },
};
const roi = (n: number, col: string, op: number, sp: number, rain: boolean) => {
  const g = new T.Group(),
    m = new T.InstancedMesh(
      rain ? new T.BoxGeometry(0.012, 0.34, 0.012) : new T.IcosahedronGeometry(0.032, 1),
      new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op }),
      n * 3,
    ),
    d = new T.Object3D();
  m.frustumCulled = false;
  g.add(m);
  return up(g, (t) => {
    for (let i = 0; i < n * 3; i++) {
      const k = (((t * sp) / 8) * rr(i, 3, 0.75, 1.25) + rnd(i, 4)) % 1;
      d.position.set(rr(i, 1, -5.5, 5.5) + (rain ? -k * 0.8 : 0.3 * Math.sin(t * 1.2 + i)), 8 - k * 8, rr(i, 2, -8, 5));
      d.scale.setScalar(rain ? 1 : rr(i, 5, 0.6, 1.5));
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
};
/** hình người nhỏ dùng trên bảng và màn hình */
const drawIconMan = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  c.strokeStyle = '#3a3438';
  c.fillStyle = '#ffffff';
  c.lineWidth = s * 0.07;
  c.beginPath();
  c.ellipse(x, y - s * 0.3, s * 0.36, s * 0.32, 0, 0, TAU);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + s * 0.38);
  c.lineTo(x - s * 0.18, y + s * 0.8);
  c.moveTo(x, y + s * 0.38);
  c.lineTo(x + s * 0.18, y + s * 0.8);
  c.moveTo(x - s * 0.28, y + s * 0.3);
  c.lineTo(x, y + s * 0.12);
  c.lineTo(x + s * 0.3, y - s * 0.02);
  c.stroke();
};
const CLOUD = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#dfeaf6', emissiveIntensity: 0.5 });
export const LEAF2 = patch(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
export const makeProp = (p: PropP): T.Object3D => {
  const d = PROPS[p.loai];
  if (!d) throw new Error(`Không có đạo cụ "${p.loai}". Các loại: ${Object.keys(PROPS).join(', ')}`);
  const o = d.f(p),
    g = new T.Group();
  g.add(o);
  g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
  if (p.loai === 'may') g.position.x = 0;
  g.rotation.y = ((p.xoay ?? 0) * Math.PI) / 180;
  g.scale.setScalar(p.co_lon ?? 1);
  if (p.hien !== undefined || p.an !== undefined || p.toi)
    up(g, (_, c) => {
      const k = p.hien !== undefined ? Math.max(0.001, pop((c.shotT - p.hien) / 0.42)) : 1,
        q = p.an !== undefined ? 1 - ramp(c.shotT, p.an, 0.3) : 1;
      g.scale.setScalar(Math.max(0.001, (p.co_lon ?? 1) * k * q));
      if (p.toi) {
        const e = smooth((c.shotT - (p.toi.luc ?? 0)) / (p.toi.trong ?? c.dur));
        g.position.set(lerp(p.x ?? 0, p.toi.x ?? p.x ?? 0, e), lerp(p.y ?? 0, p.toi.y ?? p.y ?? 0, e), lerp(p.z ?? 0, p.toi.z ?? p.z ?? 0, e));
      }
    });
  return g;
};
export { cast, noiseTex, place, U };
