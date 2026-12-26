import * as T from 'three';
import { B, cast, glow, ground, group, label, mat, noiseTex, patch, place, stoneTex, tex, woodTex } from './build';
import { LEAF2, makeProp, PROPS } from './props';
import { lerp, pick, rnd, rr, TAU } from './util';
export type Cam = { p: [number, number, number]; n: [number, number, number]; fov: number };
export type SetDef = { mo: string; cam: Cam; troi: string; trong_nha?: boolean; build: () => T.Object3D };
const P = (loai: string, x: number, z: number, o: Record<string, unknown> = {}) => makeProp({ loai, x, z, ...o });
const SHOPS = ['PHỞ BÒ', 'TẠP HOÁ', 'CÀ PHÊ', 'HIỆU SÁCH', 'BÚN CHẢ', 'MAY ĐO', 'CHÁO GÀ', 'SỬA XE', 'BÁNH CUỐN', 'TIỆM ẢNH', 'TRÀ ĐÁ', 'GIÀY DÉP'];
const WALL = ['#f0c24f', '#8fc7d8', '#f3e3c4', '#e99a6a', '#9ccf9f', '#f2d58a', '#d9a0b4', '#7fb3d9', '#f5efe0'],
  SHUT = ['#2f6b52', '#2d4f8f', '#7a3f8c', '#a4432f', '#24706e'];
/** một căn nhà phố quay mặt về +z trong toạ độ riêng */
const shophouse = (b: B, signs: T.Group, i: number, w: number, floors: number) => {
  const c = WALL[i % WALL.length],
    sh = SHUT[i % SHUT.length],
    H0 = 2.5,
    FH = 1.75,
    H = H0 + floors * FH,
    d = 2.6;
  b.bx(0, 0, -d / 2, w, H, d, c);
  for (let f = 0; f <= floors; f++) b.bx(0, H0 + f * FH - 0.06, 0.03, w + 0.04, 0.12, 0.14, '#fbf4e6');
  for (const x of [-1, 1]) b.bx(x * (w / 2 - 0.07), 0, 0.03, 0.14, H, 0.1, new T.Color(c).offsetHSL(0, 0, 0.06));
  // tầng trệt
  b.bx(0, 0.1, 0.02, w * 0.82, 1.75, 0.05, '#4a2f2a');
  b.bx(-w * 0.43, 0.05, 0.1, 0.16, 1.85, 0.1, sh).bx(w * 0.43, 0.05, 0.1, 0.16, 1.85, 0.1, sh);
  for (let r = 0; r < 4; r++) {
    b.bx(0, 0.32 + r * 0.42, 0.06, w * 0.76, 0.035, 0.14, '#8d5a34');
    for (let k = 0; k < 11; k++)
      if (rnd(k, i * 7 + r) > 0.12)
        b.bx(
          -w * 0.36 + k * w * 0.072,
          0.355 + r * 0.42,
          0.1,
          w * 0.058,
          rr(k, i + r, 0.14, 0.3),
          0.1,
          pick(['#e5533b', '#f4c04a', '#4a93d8', '#57b06a', '#f3ecdc', '#a56bd0', '#ef8a3a'], k, i * 3 + r),
        );
  }
  const n = 9,
    ac = pick(['#d8432f', '#2f7fc4', '#2f9a62', '#e58a2a'], i, 4);
  for (let k = 0; k < n; k++)
    b.box(-w * 0.46 + (w * 0.92 * (k + 0.5)) / n, 1.98, 0.5, (w * 0.92) / n, 0.035, 1, k % 2 ? '#fbf5ea' : ac, 0, 0.34).box(
      -w * 0.46 + (w * 0.92 * (k + 0.5)) / n,
      1.72,
      0.98,
      (w * 0.92) / n,
      0.2,
      0.02,
      k % 2 ? '#fbf5ea' : ac,
    );
  const s = label(
    SHOPS[i % SHOPS.length],
    w * 0.8,
    0.36,
    pick(['#8f1f2a', '#1f4f7a', '#f4d35a', '#245a44'], i, 6),
    i % 4 === 2 ? '#7a1f1a' : '#fff3cf',
    { bd: '#f3d48b' },
  );
  s.position.set(0, 2.27, 0.13);
  s.applyMatrix4(b.m);
  signs.add(s);
  for (let f = 0; f < floors; f++) {
    const y = H0 + f * FH + 0.2,
      nx = w > 2.5 ? 2 : 1;
    for (let q = 0; q < nx; q++) {
      const x = nx === 1 ? 0 : (q - 0.5) * w * 0.46;
      b.bx(x, y, 0.02, 0.56, 1.2, 0.05, '#fbf4e6')
        .bx(x, y + 0.05, 0.04, 0.46, 1.08, 0.04, '#31465a')
        .bx(x, y + 0.58, 0.07, 0.46, 0.03, 0.02, '#fbf4e6')
        .bx(x, y + 0.05, 0.07, 0.03, 1.08, 0.02, '#fbf4e6');
      for (const e of [-1, 1]) {
        b.bx(x + e * 0.4, y + 0.02, 0.1, 0.27, 1.14, 0.04, sh);
        for (let k = 0; k < 9; k++) b.box(x + e * 0.4, y + 0.12 + k * 0.118, 0.125, 0.22, 0.05, 0.02, new T.Color(sh).offsetHSL(0, 0, 0.09), 0, 0.5);
      }
    }
    if ((i + f) % 2 === 0) {
      b.bx(0, y - 0.16, 0.34, w * 0.86, 0.08, 0.66, '#efe4d0');
      b.bx(0, y + 0.42, 0.64, w * 0.86, 0.035, 0.035, '#2a2a33');
      for (let k = 0; k <= 16; k++) b.bx(-w * 0.43 + (w * 0.86 * k) / 16, y - 0.1, 0.64, 0.02, 0.54, 0.02, '#2a2a33');
      for (let k = 0; k < 24; k++) {
        const x = -w * 0.4 + rnd(k, i + f) * w * 0.8;
        b.sph(
          x,
          y - 0.02 + rnd(k, 3) * 0.3,
          0.5 + rnd(k, 4) * 0.2,
          rr(k, 5, 0.06, 0.13),
          pick(['#3f9444', '#59b04c', '#e0447a', '#ff7aa0', '#347f3c'], k, i),
          0.8,
          6,
        );
      }
    } else b.bx(w * 0.3, y - 0.1, 0.16, 0.46, 0.32, 0.26, '#e8edf0').cyl(w * 0.3, y + 0.06, 0.3, 0.11, 0.11, 0.02, '#8a949c', 14, Math.PI / 2);
  }
  if (i % 3) {
    b.box(0, H + 0.38, -0.42, w, 0.06, 1.75, '#a83c26', 0, 0.5);
    for (let k = 0; k < Math.round(w / 0.2); k++)
      for (let r = 0; r < 4; r++)
        b.add(
          new T.CylinderGeometry(0.085, 0.1, 0.46, 7),
          pick(['#d9573a', '#c94a30', '#e56a48'], k + r * 9, i),
          -w / 2 + 0.1 + k * 0.2,
          H + 0.1 + r * 0.2,
          0.24 - r * 0.37,
          -(Math.PI / 2 - 0.5),
        );
  } else b.bx(0, H, -0.06, w, 0.42, 0.1, '#fbf4e6').bx(0, H + 0.42, -0.06, w * 0.5, 0.3, 0.1, c);
};
const skyline = (b: B, z: number, n: number, col: string, h0: number, h1: number, w = 26) => {
  for (let i = 0; i < n; i++)
    b.bx(-w / 2 + (w * (i + 0.5)) / n, 0, z + rr(i, 3, -2, 2), rr(i, 4, (w / n) * 0.7, (w / n) * 1.2), rr(i, 5, h0, h1), 2, col);
};
export const SETS: Record<string, SetDef> = {
  luoi: {
    mo: 'phòng lưới xám như phần mềm 3D',
    troi: 'studio',
    cam: { p: [0, 1.75, 9], n: [0, 1.25, 0], fov: 34 },
    build: () => {
      const g = new T.Group();
      const f = ground(null, 160, 160, '#5b5a5f');
      g.add(f);
      const grid = new T.GridHelper(80, 160, '#77777d', '#77777d');
      (grid.material as T.Material).transparent = true;
      (grid.material as T.Material).opacity = 0.38;
      grid.position.y = 0.004;
      g.add(grid);
      const b1 = new T.Mesh(new T.PlaneGeometry(80, 0.022), glow('#d8324c')),
        b2 = new T.Mesh(new T.PlaneGeometry(0.022, 80), glow('#69b52c'));
      b1.rotation.x = b2.rotation.x = -Math.PI / 2;
      b1.position.y = b2.position.y = 0.008;
      g.add(b1, b2);
      return g;
    },
  },
  pho: {
    mo: 'phố cổ Việt Nam: nhà ống, đèn lồng, cờ, xe bánh mì',
    troi: 'sang',
    cam: { p: [0, 1.95, 13.4], n: [0, 1.5, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      const f = ground(stoneTex(4, 12), 14, 60);
      f.position.z = -14;
      g.add(f);
      const b = new B(),
        signs = new T.Group();
      let i = 0;
      for (const side of [-1, 1]) {
        let z = 7.5,
          k = 0;
        while (z > -34) {
          const w = rr(k, side + 3, 2.3, 3.1);
          b.at(side * (3.72 + (k % 3) * 0.1), 0, z - w / 2, (-side * Math.PI) / 2, () =>
            shophouse(b, signs, i, w, 2 + Math.floor(rnd(k, side + 9) * 2.5)),
          );
          z -= w + 0.02;
          k++;
          i++;
        }
        b.bx(side * 3.4, 0, -14, 0.7, 0.14, 60, '#a88f86');
        b.bx(side * 3.02, 0, -14, 0.1, 0.15, 60, '#cdb9ab');
      }
      g.add(b.done(), signs);
      const far = new B();
      far
        .cyl(-1.6, 5.5, -40, 1.7, 1.25, 11, '#d98f86', 16)
        .cyl(-1.6, 11.2, -40, 1.6, 1.6, 0.5, '#e7a79c', 16)
        .cyl(-1.6, 12.2, -40, 0.9, 0.7, 2, '#d98f86', 16);
      skyline(far, -46, 7, '#a9c3dc', 9, 19);
      g.add(far.done());
      g.add(P('co', -1.6, -40, { y: 14, co_lon: 3 }));
      for (const [z, y, n] of [
        [-1.5, 4.55, 8],
        [-5, 4.8, 8],
        [-9, 4.9, 9],
        [-13.5, 5, 9],
      ])
        g.add(P('den_long', 0, z, { y, so: n, rong: 7.6 }));
      g.add(P('den_duong', 2.75, -2.2, { xoay: 180 }), P('den_duong', -2.75, -7, {}), P('cot_dien', 3.05, 1.2), P('cot_dien', 3.05, -9));
      for (const [x, z] of [
        [-2.7, -2.4],
        [2.75, -4],
        [-2.75, -9.5],
        [2.75, -10.5],
      ])
        g.add(P('co', x, z, { y: 2.9 + rnd(x + z, 2) * 0.4 }));
      const w = new B();
      for (let q = 0; q < 6; q++) {
        const x = 2.5 + q * 0.22;
        for (const [a, c] of [
          [1.2, -9],
          [-9, -22],
          [10, 1.2],
        ])
          w.tube(
            [
              [x, 5.75, a],
              [x, 5.2 - q * 0.05, (a + c) / 2],
              [x, 5.75, c],
            ],
            0.012,
            '#26222a',
            14,
          );
      }
      g.add(w.done());
      g.add(
        P('cay', -2, -10.5, { co_lon: 1.1 }),
        P('cay', 2.2, -15),
        P('cay', -2.2, -18),
        P('xe_may', 2.55, -4.6, { xoay: 80, mau: '#2f8fd8' }),
        P('xe_may', 2.5, -6.2, { xoay: 80, mau: '#f1ede4' }),
        P('chau_cay', -2.75, 3.6),
        P('chau_cay', 2.8, 4.4),
        P('ghe_nhua', 1.4, -5.6),
        P('ghe_nhua', 0.8, -6, { mau: '#e5483b' }),
        P('ghe_nhua', 1.1, -6.6),
      );
      return g;
    },
  },
  lang: {
    mo: 'làng quê: cỏ, hoa, nhà tranh, dừa, núi đá, ao',
    troi: 'sang',
    cam: { p: [0, 2.05, 13.2], n: [0, 1.5, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      const f = ground(noiseTex('co', '#7a9a4e', '#4f7a34', 14), 90, 80, '#dfe8cc');
      f.position.z = -20;
      g.add(f);
      const path = new T.Mesh(new T.PlaneGeometry(3, 12, 10, 24), mat('#e2c3a0', { map: noiseTex('dat', '#d9a26a', '#a86f3f', 3) }));
      path.rotation.x = -Math.PI / 2;
      const pp = path.geometry.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const y = pp.getY(i);
        pp.setX(i, pp.getX(i) * (0.55 + 0.2 * Math.sin(y * 0.8)) + 0.8 * Math.sin(y * 0.33));
      }
      path.geometry.computeVertexNormals();
      path.position.set(1.7, 0.012, -0.5);
      path.receiveShadow = true;
      g.add(path);
      const bl = new T.BufferGeometry(),
        vs: number[] = [],
        cs: number[] = [];
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI + 0.3,
          dx = Math.cos(a) * 0.022,
          dz = Math.sin(a) * 0.022,
          ox = rr(k, 1, -0.06, 0.06),
          oz = rr(k, 2, -0.06, 0.06),
          h = rr(k, 3, 0.7, 1.1),
          tx = rr(k, 4, -0.12, 0.12);
        vs.push(ox - dx, 0, oz - dz, ox + dx, 0, oz + dz, ox + tx, h, oz);
        cs.push(0.16, 0.33, 0.1, 0.16, 0.33, 0.1, 0.72, 0.86, 0.36);
      }
      bl.setAttribute('position', new T.Float32BufferAttribute(vs, 3));
      bl.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
      bl.setAttribute(
        'normal',
        new T.Float32BufferAttribute(
          vs.map((_, i) => (i % 3 === 1 ? 1 : 0)),
          3,
        ),
      );
      const N = 19000,
        m = new T.InstancedMesh(bl, patch(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), true), N),
        d = new T.Object3D(),
        c = new T.Color();
      let n = 0;
      for (let i = 0; i < N * 1.6 && n < N; i++) {
        const z = 8.8 - 19.5 * rnd(i, 2) ** 1.35,
          x = rr(i, 1, -1, 1) * (2.4 + (8.8 - z) * 0.48),
          y = -(z + 0.5),
          cx = 1.7 + 0.8 * Math.sin(y * 0.33);
        if (Math.abs(x - cx) < 1.05 + 0.3 * rnd(i, 8) && z < 6.2) continue;
        d.position.set(x, 0, z);
        d.rotation.y = rnd(i, 3) * 6;
        d.scale.setScalar(rr(i, 4, 0.2, 0.42) * (z > 4.8 ? 1.35 : z > -1.5 && Math.abs(x) < 2.6 ? 0.62 : 1));
        d.updateMatrix();
        m.setMatrixAt(n, d.matrix);
        m.setColorAt(n, c.setHSL(rr(i, 5, 0.23, 0.3), rr(i, 6, 0.45, 0.7), rr(i, 7, 0.5, 0.72)));
        n++;
      }
      m.count = n;
      m.receiveShadow = true;
      m.frustumCulled = false;
      g.add(m);
      for (let i = 0; i < 26; i++) {
        const x = rr(i, 11, -4.4, 4.4),
          z = rr(i, 12, -4.5, 6.4);
        if ((Math.abs(x - 1.7) < 1.4 && z < 4) || (z > 0.2 && z < 4.6 && Math.abs(x) < 1.7)) continue;
        g.add(P('bui_hoa', x, z, { so: 8, co_lon: 0.72 }));
      }
      g.add(
        P('nha_tranh', -2.7, -7.6, { xoay: 14 }),
        P('nha_tranh', 3.4, -9, { xoay: -14 }),
        P('dong_rom', 0.5, -8.4),
        P('dua', -3.1, -2, { cao: 5.2 }),
        P('dua', 4.2, -5.4, { cao: 4.6, xoay: 160 }),
        P('dua', -5.6, -8, { cao: 5 }),
        P('dua', 5.8, -11, { cao: 5.6, xoay: 100 }),
        P('tre', -1.3, -11),
        P('tre', 1.9, -11.6),
        P('tre', -5.6, -11),
        P('tre', 6, -12.5),
      );
      const po = new T.Mesh(new T.CircleGeometry(2.4, 36), mat('#5cc3d6', { emissive: '#1a6f86', emissiveIntensity: 0.35 }));
      po.rotation.x = -Math.PI / 2;
      po.scale.set(1.5, 0.5, 1);
      po.position.set(-3.6, 0.02, -5.1);
      g.add(po);
      const h = new B();
      for (let i = 0; i < 13; i++) {
        const x = -21 + i * 3.5 + rr(i, 1, -1, 1),
          z = rr(i, 2, -36, -25),
          H = rr(i, 3, 4.6, 9.4),
          R = rr(i, 4, 1.8, 2.9),
          ge = new T.LatheGeometry(
            [
              [1, 0],
              [0.95, 0.3],
              [0.78, 0.62],
              [0.5, 0.86],
              [0.2, 0.97],
              [0.01, 1],
            ].map(([a, q]) => new T.Vector2(a * R, q * H)),
            14,
          );
        const q = ge.attributes.position;
        for (let k = 0; k < q.count; k++) {
          const s = 1 + 0.12 * Math.sin(q.getY(k) * 1.7 + k);
          q.setX(k, q.getX(k) * s);
        }
        ge.computeVertexNormals();
        h.add(ge, '#6fa27e', x, 0, z, 0, 0, 0, '#a9cbb0');
      }
      g.add(h.done());
      g.add(P('may', -4, -30, { y: 11, co_lon: 2.6 }), P('may', 6, -32, { y: 13, co_lon: 3 }), P('may', 1, -34, { y: 16, co_lon: 2.4 }));
      return g;
    },
  },
  phong_ngu: {
    mo: 'phòng ngủ buổi tối: giường, cửa sổ sao, kệ sách, thảm',
    troi: 'phong',
    trong_nha: true,
    cam: { p: [0, 2.35, 11.6], n: [0, 1.5, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      g.add(ground(woodTex(3, 3, '#d49a62'), 12, 14));
      const wt = tex(
        'giaysao',
        512,
        512,
        (c) => {
          c.fillStyle = '#6f86cf';
          c.fillRect(0, 0, 512, 512);
          c.fillStyle = '#7a90d6';
          for (let i = 0; i < 4; i++) c.fillRect(i * 128, 0, 64, 512);
          c.fillStyle = '#e8eeff';
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) {
              const x = 32 + i * 64,
                y = 32 + j * 64 + (i % 2) * 32,
                r = (i + j) % 3 ? 3.5 : 7;
              c.beginPath();
              for (let k = 0; k < 10; k++) {
                const q = k % 2 ? r * 0.45 : r,
                  a = (k / 10) * TAU;
                c.lineTo(x + q * Math.sin(a), y - q * Math.cos(a));
              }
              c.fill();
            }
        },
        2.6,
        1.4,
      );
      const wall = new T.Mesh(new T.PlaneGeometry(12, 6.4), mat('#ffffff', { map: wt }));
      wall.position.set(0, 3.2, -3.1);
      wall.receiveShadow = true;
      const l = wall.clone();
      l.position.set(-4.4, 3.2, 0);
      l.rotation.y = Math.PI / 2;
      const r = l.clone();
      r.position.x = 4.4;
      r.rotation.y = -Math.PI / 2;
      g.add(wall, l, r);
      const b = new B();
      b.bx(0, 0, -3.05, 12, 0.26, 0.06, '#f6f3ee').bx(-4.36, 0, 0, 0.06, 0.26, 12, '#f6f3ee').bx(4.36, 0, 0, 0.06, 0.26, 12, '#f6f3ee');
      const W = 2.3,
        H = 2.1,
        y0 = 1.75;
      b.box(0, y0 - 0.06, -3, W + 0.3, 0.13, 0.2, '#ffffff').box(0, y0 + H + 0.05, -3, W + 0.3, 0.12, 0.14, '#ffffff');
      for (const x of [-W / 2, 0, W / 2]) b.box(x, y0 + H / 2, -3, 0.1, H, 0.12, '#ffffff');
      b.box(0, y0 + H / 2, -3, W, 0.08, 0.1, '#ffffff');
      b.cyl(0, y0 + H + 0.3, -2.85, 0.035, 0.035, 4, '#b5742f', 8, 0, Math.PI / 2);
      for (const s of [-1, 1])
        for (let i = 0; i < 7; i++) b.cyl(s * (1.28 + i * 0.105), y0 + H / 2 - 0.1, -2.86, 0.075, 0.06, H + 0.75, i % 2 ? '#e5593f' : '#d04a34', 8);
      const nt = new T.Mesh(
        new T.PlaneGeometry(W, H),
        new T.MeshBasicMaterial({
          map: tex('demsao', 512, 512, (c) => {
            const q = c.createLinearGradient(0, 0, 0, 512);
            q.addColorStop(0, '#17174a');
            q.addColorStop(1, '#4b3f98');
            c.fillStyle = q;
            c.fillRect(0, 0, 512, 512);
            c.fillStyle = '#fff';
            for (let i = 0; i < 110; i++) {
              c.globalAlpha = rr(i, 3, 0.3, 1);
              c.beginPath();
              c.arc(rnd(i, 1) * 512, rnd(i, 2) * 512, rr(i, 4, 0.7, 2.4), 0, TAU);
              c.fill();
            }
            c.globalAlpha = 1;
            const m = c.createRadialGradient(350, 140, 30, 350, 140, 110);
            m.addColorStop(0, 'rgba(255,248,215,.6)');
            m.addColorStop(1, 'rgba(255,248,215,0)');
            c.fillStyle = m;
            c.fillRect(200, 0, 312, 300);
            c.fillStyle = '#fff6d8';
            c.beginPath();
            c.arc(350, 140, 42, 0, TAU);
            c.fill();
            c.fillStyle = 'rgba(200,180,140,.45)';
            for (const [x, y, s] of [
              [338, 130, 9],
              [364, 152, 7],
              [356, 120, 5],
            ]) {
              c.beginPath();
              c.arc(x, y, s, 0, TAU);
              c.fill();
            }
          }),
        }),
      );
      nt.position.set(0, y0 + H / 2, -3.04);
      g.add(nt);
      for (const s of [-1, 1]) {
        b.bx(s * 1.72, 0, -1.9, 0.62, 0.66, 0.55, '#b0622f')
          .bx(s * 1.72, 0.32, -1.6, 0.5, 0.2, 0.03, '#8c4a22')
          .sph(s * 1.72, 0.42, -1.57, 0.03, '#f3cf6a', 1, 8);
      }
      g.add(b.done());
      g.add(
        P('giuong', 0, -0.9),
        P('ke_sach', -3.15, -2.75, { co_lon: 1.05 }),
        P('ke_sach', 3.15, -2.75, { co_lon: 1.05 }),
        P('tham', 0, 2.5, { co_lon: 0.92 }),
        P('den_ban', 1.72, -1.9, { y: 0.66 }),
        P('hanh_tinh', -1.75, -1.7, { y: 3.85, r: 0.2, mau: '#ef8f3e', vanh: true }),
        P('hanh_tinh', 1.55, -1.7, { y: 4, r: 0.17, mau: '#f2d060' }),
        P('hanh_tinh', 0.5, -1.9, { y: 4.25, r: 0.12, mau: '#7cc3e8' }),
      );
      const st = new B();
      for (const [x, y, z] of [
        [-1.75, 3.85, -1.7],
        [1.55, 4, -1.7],
        [0.5, 4.25, -1.9],
      ])
        st.cyl(x, y + 1.4, z, 0.006, 0.006, 2.6, '#e8eeff', 4);
      g.add(st.done());
      return g;
    },
  },
  van_phong: {
    mo: 'phòng làm phim: bàn, máy tính, bảng phân cảnh, đèn thả',
    troi: 'phong_sang',
    trong_nha: true,
    cam: { p: [0, 2.35, 12.6], n: [0, 1.55, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      g.add(ground(woodTex(3, 3, '#d9a066'), 14, 16));
      const b = new B();
      const wl = noiseTex('tuong', '#8fa8e0', '#7d97d4', 3, 300, 90);
      for (const [x, z, r] of [
        [0, -5, 0],
        [-5, 0, Math.PI / 2],
        [5, 0, -Math.PI / 2],
      ]) {
        const w = new T.Mesh(new T.PlaneGeometry(16, 11), mat('#ffffff', { map: wl }));
        w.position.set(x, 5.5, z);
        w.rotation.y = r;
        w.receiveShadow = true;
        g.add(w);
      }
      b.bx(0, 0, -4.94, 14, 0.3, 0.08, '#f3ede2');
      for (const x of [-3.7, 3.7]) {
        b.box(x, 3.4, -4.93, 1.1, 1.9, 0.08, '#ffffff');
        const s = new T.Mesh(new T.PlaneGeometry(0.92, 1.7), glow('#dff0ff', 1.12));
        s.position.set(x, 3.4, -4.88);
        g.add(s);
        b.box(x, 3.4, -4.86, 0.06, 1.7, 0.04, '#ffffff').box(x, 3.4, -4.86, 0.92, 0.06, 0.04, '#ffffff');
      }
      for (const [x, z] of [
        [-2, -1.4],
        [2, -1.4],
        [0, -2.6],
      ]) {
        b.cyl(x, 7, z, 0.012, 0.012, 5, '#4a4148', 5).add(new T.ConeGeometry(0.36, 0.3, 20, 1, true), '#f1b83a', x, 4.45, z);
        const l = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), glow('#fff0b8', 1.5));
        l.position.set(x, 4.32, z);
        g.add(l);
      }
      const bm = b.done();
      bm.material = LEAF2;
      g.add(bm, P('bang', 0, -4.9, { y: 3.3 }));
      for (const [x, z] of [
        [-2.3, -3.2],
        [0, -3.4],
        [2.3, -3.2],
      ])
        g.add(P('ban', x, z, { rong: 1.4 }), P('may_tinh', x, z, { y: 0.74 }));
      g.add(P('chau_cay', -4.2, -4.1, { co_lon: 1.5 }), P('chau_cay', 4.2, -4.1, { co_lon: 1.5 }));
      return g;
    },
  },
  nha_may: {
    mo: 'khu nhà máy có ống khói, cửa hàng, trời cam',
    troi: 'chieu',
    cam: { p: [0, 2, 13.4], n: [0, 1.55, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      g.add(ground(stoneTex(6, 6, ['#c08a78', '#b27a6d', '#cf9a84', '#a8716a']), 34, 34));
      const b = new B(),
        s = new T.Group();
      b.at(-2.6, 0, -4.4, 0.06, () => shophouse(b, s, 7, 3.1, 1));
      b.at(-5.9, 0, -4.7, 0.12, () => shophouse(b, s, 0, 3, 2));
      b.bx(2.7, 0, -5.8, 5.6, 2.5, 2.6, '#c4502f').bx(2.7, 2.3, -4.46, 5.7, 0.14, 0.1, '#f3e2c4');
      for (let i = 0; i < 5; i++) {
        const sh = new T.Shape([new T.Vector2(-0.56, 0), new T.Vector2(0.56, 0), new T.Vector2(-0.56, 0.95)]),
          e = new T.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false });
        b.add(e, '#5d4a50', 0.46 + i * 1.12, 2.5, -7.1);
      }
      for (let i = 0; i < 4; i++)
        b.bx(0.75 + i * 1.3, 0.55, -4.48, 0.7, 0.75, 0.05, '#ffd878')
          .bx(0.75 + i * 1.3, 0.9, -4.45, 0.7, 0.05, 0.05, '#6b3a28')
          .bx(0.75 + i * 1.3, 0.55, -4.45, 0.05, 0.75, 0.05, '#6b3a28');
      g.add(b.done(), s);
      const l = label('NHÀ MÁY ĐIỆN THAN', 3.4, 0.5, '#a51f1a', '#fff3cf', { bd: '#fff3cf' });
      l.position.set(2.7, 1.86, -4.42);
      g.add(
        l,
        P('ong_khoi', 1.3, -8.4, { cao: 6.2 }),
        P('ong_khoi', 2.8, -8.8, { cao: 7 }),
        P('ong_khoi', 4.2, -8.6, { cao: 5.8 }),
        P('cay', -3.4, -1.7, { co_lon: 1.25 }),
        P('cot_dien', -4.6, -0.5),
      );
      const w = new B();
      for (let q = 0; q < 5; q++)
        w.tube(
          [
            [-9, 5.7 + q * 0.16, -2.6],
            [0, 5.1 + q * 0.14, -2.8],
            [9, 5.7 + q * 0.16, -2.6],
          ],
          0.012,
          '#2b2024',
          16,
        );
      g.add(w.done());
      const f = new B();
      skyline(f, -26, 9, '#d99a72', 8, 17, 34);
      g.add(f.done());
      return g;
    },
  },
  bau_troi: {
    mo: 'trên cao, nhìn xuống ruộng và núi; hợp khinh khí cầu, phân tử',
    troi: 'sang',
    cam: { p: [0, 7.4, 12.6], n: [0, 6.9, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      const f = ground(noiseTex('ruong', '#79ad4c', '#4f8d3a', 8), 120, 120, '#e8f5d8');
      f.position.z = -30;
      g.add(f);
      const b = new B();
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 12; j++) {
          const c = pick(['#8fc255', '#6fae4a', '#a9cf62', '#5aa6b0', '#7fbc58', '#d2c65c'], i * 12 + j, 4),
            x = -21 + i * 3.7 + rr(i * 12 + j, 1, -0.3, 0.3),
            z = -36 + j * 3.4;
          b.bx(x, 0.02, z, 3.3, 0.1, 3, c);
          if (c !== '#5aa6b0') for (let k = 0; k < 5; k++) b.bx(x, 0.1, z - 1.2 + k * 0.6, 3, 0.16, 0.12, '#5d9a40');
        }
      for (let i = 0; i < 12; i++) {
        const H = rr(i, 3, 5, 10),
          R = rr(i, 4, 2, 3.4);
        b.add(
          new T.LatheGeometry(
            [
              [1, 0],
              [0.95, 0.3],
              [0.78, 0.62],
              [0.5, 0.86],
              [0.01, 1],
            ].map(([a, q]) => new T.Vector2(a * R, q * H)),
            14,
          ),
          '#6fa27e',
          -24 + i * 4.3,
          0,
          rr(i, 2, -44, -36),
          0,
          0,
          0,
          '#a9cbb0',
        );
      }
      g.add(b.done());
      g.add(P('nha_tranh', -2.6, -7), P('nha_tranh', 2.8, -9), P('dong_rom', 0.2, -8), P('dua', -4.6, -7), P('dua', 4.8, -8));
      for (const [x, y, z, s] of [
        [-3.4, 9.6, -9, 1.3],
        [3.6, 5.2, -10, 1.2],
        [4.2, 11.4, -13, 1.7],
        [-4.4, 5.6, -13, 1.5],
        [0, 12.6, -18, 2],
      ])
        g.add(P('may', x, z, { y, co_lon: s }));
      return g;
    },
  },
  vu_tru: {
    mo: 'không gian vũ trụ đầy sao',
    troi: 'vu_tru',
    cam: { p: [0, 0, 11], n: [0, 0, 0], fov: 36 },
    build: () => {
      const g = new T.Group(),
        n = 1500,
        v = new Float32Array(n * 3),
        c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        v[i * 3] = rr(i, 1, -26, 26);
        v[i * 3 + 1] = rr(i, 2, -30, 30);
        v[i * 3 + 2] = rr(i, 3, -34, -12);
        const k = rr(i, 4, 0.35, 1.3),
          w = rnd(i, 5);
        c.set([k * (w > 0.8 ? 1 : 0.8), k * 0.88, k * (w < 0.3 ? 0.8 : 1.1)], i * 3);
      }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.BufferAttribute(v, 3));
      q.setAttribute('color', new T.BufferAttribute(c, 3));
      g.add(new T.Points(q, new T.PointsMaterial({ size: 0.1, vertexColors: true, sizeAttenuation: true })));
      g.add(P('hanh_tinh', -3.4, -11, { y: 4.6, r: 0.9, mau: '#e58a4a', vanh: true }), P('hanh_tinh', 3.8, -12, { y: -4.2, r: 0.7, mau: '#8a7fe0' }));
      return g;
    },
  },
  bien: {
    mo: 'bãi biển: cát, sóng, dừa, đảo',
    troi: 'sang',
    cam: { p: [0, 2.05, 13.2], n: [0, 1.55, 0], fov: 36 },
    build: () => {
      const g = new T.Group();
      const f = ground(noiseTex('cat', '#f0d19a', '#d3a965', 10), 60, 24, '#fff6e4');
      f.position.z = 6;
      g.add(f);
      const n = P('nuoc', 0, -23, { cao: [0.05, 0.05], mau: '#27a6c4' });
      n.children[0].scale.set(2, 1, 0.9);
      g.add(n);
      const fo = new T.Mesh(new T.PlaneGeometry(50, 0.5, 90, 1), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
      fo.rotation.x = -Math.PI / 2;
      const q = fo.geometry.attributes.position,
        x0 = q.array.slice();
      fo.position.set(0, 0.13, -5);
      fo.userData.update = (t: number) => {
        for (let i = 0; i < q.count; i++) q.setY(i, x0[i * 3 + 1] + 0.22 * Math.sin(x0[i * 3] * 1.1 + t * 0.8) + 0.35 * Math.sin(t * 0.9));
        q.needsUpdate = true;
      };
      g.add(fo);
      const b = new B();
      for (const [x, s] of [
        [-9, 1],
        [8, 1.5],
        [15, 1],
      ])
        b.add(
          new T.LatheGeometry(
            [
              [1, 0],
              [0.9, 0.4],
              [0.5, 0.9],
              [0.01, 1],
            ].map(([a, c]) => new T.Vector2(a * 3 * s, c * 4 * s)),
            14,
          ),
          '#5f9a78',
          x,
          0,
          -34,
          0,
          0,
          0,
          '#a5cdb0',
        );
      for (let i = 0; i < 26; i++)
        b.sph(rr(i, 1, -4, 4), 0.03, rr(i, 2, -2.5, 5.5), rr(i, 3, 0.03, 0.08), pick(['#fff1e0', '#e8a58a', '#c9b7a5'], i), 0.6, 8);
      g.add(b.done());
      g.add(
        P('dua', -2.9, -1.4, { cao: 5 }),
        P('dua', 3.6, -3, { cao: 4.3, xoay: 170 }),
        P('dua', -4.4, -3.6, { cao: 4.4 }),
        P('may', -2.6, -28, { y: 9.4, co_lon: 1.9 }),
        P('may', 5, -30, { y: 12, co_lon: 2.8 }),
      );
      return g;
    },
  },
};
export const setTypes = Object.keys(SETS);
export const propTypes = Object.keys(PROPS);
void group;
void cast;
void place;
void lerp;
