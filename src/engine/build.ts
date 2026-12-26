import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rnd, rr, TAU } from './util';
/** Uniform dùng chung cho mọi vật liệu bối cảnh: tuyết phủ mặt trên, thời gian cho gió. */
export const U = { snow: { value: 0 }, time: { value: 0 }, wind: { value: 1 } };
export const patch = <M extends T.Material>(m: M, windy = false): M => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uSnow = U.snow;
    s.uniforms.uTime = U.time;
    s.uniforms.uWind = U.wind;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWN; varying vec3 vWP; uniform float uTime, uWind;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n${windy ? `vec3 ip = vec3(0.);\n#ifdef USE_INSTANCING\n ip = instanceMatrix[3].xyz;\n#endif\n float wv = sin(uTime*2.1 + ip.x*1.3 + ip.z*.9 + position.y*2.)*.5 + sin(uTime*3.7 + ip.x*2.9)*.2; transformed.x += wv*uWind*.22*position.y*position.y; transformed.z += wv*uWind*.1*position.y*position.y;` : ''}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>\n vec3 wn0 = objectNormal; vec4 wp0 = vec4(position,1.);\n#ifdef USE_INSTANCING\n wn0 = mat3(instanceMatrix)*wn0; wp0 = instanceMatrix*wp0;\n#endif\n vWN = normalize(mat3(modelMatrix)*wn0); vWP = (modelMatrix*wp0).xyz;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vWN; varying vec3 vWP; uniform float uSnow; float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n float mott = vn(vWP.xz*1.7+vWP.y*2.3)*.6+vn(vWP.zy*5.1+vWP.x*4.)*.4; diffuseColor.rgb *= .9+.2*mott; float sn = uSnow*smoothstep(.25,.75,vWN.y+.25*mott-.1); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.92,1.), sn*.94);',
      );
  };
  m.customProgramCacheKey = () => 'p' + windy;
  return m;
};
export const mat = (color: T.ColorRepresentation, o: T.MeshLambertMaterialParameters = {}) => patch(new T.MeshLambertMaterial({ color, ...o }));
export const glow = (color: T.ColorRepresentation, k = 1, o: T.MeshBasicMaterialParameters = {}) => {
  const m = new T.MeshBasicMaterial({ color, ...o });
  m.color.multiplyScalar(k);
  return m;
};
const VC = patch(new T.MeshLambertMaterial({ vertexColors: true })),
  VCW = patch(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), true);
const tmpC = new T.Color();
/** Gom nhiều khối nhỏ thành một mesh để máy yếu vẫn chạy. */
export class B {
  g: T.BufferGeometry[] = [];
  st: T.Matrix4[] = [new T.Matrix4()];
  get m() {
    return this.st[this.st.length - 1];
  }
  at(x: number, y: number, z: number, ry: number, f: () => void, s = 1) {
    this.st.push(
      this.m
        .clone()
        .multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s))),
    );
    f();
    this.st.pop();
    return this;
  }
  add(geo: T.BufferGeometry, col: T.ColorRepresentation, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, top?: T.ColorRepresentation) {
    let q = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    q.computeBoundingBox();
    const bb = q.boundingBox!,
      n = q.attributes.position.count,
      c = new Float32Array(n * 3),
      a = tmpC.set(col).clone(),
      b = top !== undefined ? new T.Color(top) : a;
    for (let i = 0; i < n; i++) {
      const k = (q.attributes.position.getY(i) - bb.min.y) / Math.max(1e-4, bb.max.y - bb.min.y);
      c[i * 3] = a.r + (b.r - a.r) * k;
      c[i * 3 + 1] = a.g + (b.g - a.g) * k;
      c[i * 3 + 2] = a.b + (b.b - a.b) * k;
    }
    q.setAttribute('color', new T.BufferAttribute(c, 3));
    q.applyMatrix4(
      this.m
        .clone()
        .multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))),
    );
    this.g.push(q);
    return this;
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, col: T.ColorRepresentation, ry = 0, rx = 0, rz = 0) {
    return this.add(new T.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz);
  }
  /** hộp đặt trên mặt đất: y là đáy */
  bx(x: number, y: number, z: number, w: number, h: number, d: number, col: T.ColorRepresentation, ry = 0) {
    return this.box(x, y + h / 2, z, w, h, d, col, ry);
  }
  cyl(x: number, y: number, z: number, r0: number, r1: number, h: number, col: T.ColorRepresentation, seg = 14, rx = 0, rz = 0, ry = 0) {
    return this.add(new T.CylinderGeometry(r1, r0, h, seg), col, x, y, z, rx, ry, rz);
  }
  sph(x: number, y: number, z: number, r: number, col: T.ColorRepresentation, sy = 1, seg = 20, top?: T.ColorRepresentation, sx = 1, sz = 1) {
    const g = new T.SphereGeometry(r, seg, Math.max(6, seg >> 1));
    g.scale(sx, sy, sz);
    return this.add(g, col, x, y, z, 0, 0, 0, top);
  }
  tube(pts: [number, number, number][], r: number, col: T.ColorRepresentation, seg = 24) {
    return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), seg, r, 6), col);
  }
  done(windy = false) {
    const m = new T.Mesh(mergeGeometries(this.g, false)!, windy ? VCW : VC);
    this.g.forEach((q) => q.dispose());
    this.g = [];
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}
const cache = new Map<string, T.CanvasTexture>();
export const tex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, rx = 0, ry = rx) => {
  const k = `${key}|${rx}|${ry}`;
  let t = cache.get(k);
  if (!t) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    draw(cv.getContext('2d')!, w, h);
    t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    if (rx) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rx, ry);
    }
    cache.set(k, t);
  }
  return t;
};
/** Biển chữ. */
export const label = (
  text: string,
  w: number,
  h: number,
  bg: string,
  fg: string,
  o: { r?: number; bd?: string; basic?: boolean; font?: number } = {},
) => {
  const W = 512,
    H = Math.max(32, Math.round((512 * h) / w)),
    t = tex(`lb${text}${bg}${fg}${w}${h}${o.bd}`, W, H, (c) => {
      c.fillStyle = bg;
      c.beginPath();
      c.roundRect(0, 0, W, H, o.r ?? 0);
      c.fill();
      if (o.bd) {
        c.strokeStyle = o.bd;
        c.lineWidth = 12;
        c.beginPath();
        c.roundRect(10, 10, W - 20, H - 20, o.r ?? 0);
        c.stroke();
      }
      c.fillStyle = fg;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const ls = text.split('\n');
      let fs = (H * 0.62) / ls.length;
      c.font = `900 ${fs}px "Be Vietnam Pro"`;
      const mw = Math.max(...ls.map((l) => c.measureText(l).width));
      if (mw > W * 0.86) fs *= (W * 0.86) / mw;
      c.font = `900 ${fs}px "Be Vietnam Pro"`;
      ls.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * fs * 1.18 + fs * 0.05));
    });
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    o.basic ? new T.MeshBasicMaterial({ map: t, transparent: !!o.r }) : patch(new T.MeshLambertMaterial({ map: t, transparent: !!o.r })),
  );
  m.receiveShadow = !o.basic;
  return m;
};
/** Nền phẳng có hoạ tiết. */
export const ground = (t: T.Texture | null, w: number, d: number, col: T.ColorRepresentation = '#ffffff') => {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), mat(col, { map: t }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
};
export const stoneTex = (rx: number, ry: number, pal = ['#b49a92', '#a58c8b', '#c2a79a', '#98838a', '#b8a3a0'], gap = '#4a3438') =>
  tex(
    'stone' + pal[0],
    1024,
    1024,
    (c) => {
      c.fillStyle = gap;
      c.fillRect(0, 0, 1024, 1024);
      const R = 8,
        h = 128;
      let id = 0;
      for (let r = 0; r < R; r++) {
        let x = -rr(r, 2, 0, 160);
        const x0 = x;
        while (x < 1024) {
          const w = Math.min(rr(id, 3, 150, 250), 1100);
          for (const ox of [0, 1024]) {
            const X = x + ox - (x + ox > 1024 ? 1024 : 0);
            if (ox && x > x0 + 1) continue;
            c.fillStyle = pal[Math.floor(rnd(id, 5) * pal.length)];
            c.beginPath();
            c.roundRect(X + 5, r * h + 5, w - 9, h - 9, 13);
            c.fill();
            c.save();
            c.clip();
            c.fillStyle = 'rgba(255,240,230,.2)';
            c.fillRect(X, r * h + 4, w, 7);
            c.fillStyle = 'rgba(40,20,40,.22)';
            c.fillRect(X, r * h + h - 13, w, 9);
            for (let k = 0; k < 26; k++) {
              c.fillStyle = `rgba(${rnd(k, id) > 0.5 ? '255,240,225' : '60,35,50'},${rr(k, id + 7, 0.02, 0.09)})`;
              c.beginPath();
              c.ellipse(X + rnd(k, id + 1) * w, r * h + rnd(k, id + 2) * h, rr(k, id + 3, 8, 50), rr(k, id + 4, 3, 12), 0, 0, TAU);
              c.fill();
            }
            if (rnd(id, 8) > 0.72) {
              c.strokeStyle = 'rgba(50,28,40,.5)';
              c.lineWidth = 2;
              c.beginPath();
              let a = X + w * 0.4,
                b = r * h + 4;
              c.moveTo(a, b);
              for (let k = 0; k < 5; k++) {
                a += rr(k, id, -14, 16);
                b += 15;
                c.lineTo(a, b);
              }
              c.stroke();
            }
            c.restore();
          }
          x += w;
          id++;
        }
      }
    },
    rx,
    ry,
  );
export const woodTex = (rx: number, ry: number, base = '#c98f56') =>
  tex(
    'wood' + base,
    1024,
    1024,
    (c) => {
      const n = 6,
        w = 1024 / n;
      for (let i = 0; i < n; i++) {
        const k = new T.Color(base).offsetHSL(rr(i, 1, -0.012, 0.012), rr(i, 2, -0.05, 0.05), rr(i, 3, -0.05, 0.05));
        c.fillStyle = `#${k.getHexString()}`;
        c.fillRect(i * w, 0, w, 1024);
        for (let j = 0; j < 34; j++) {
          c.strokeStyle = `rgba(${rnd(j, i) > 0.5 ? '90,45,15' : '255,225,180'},${rr(j, i + 3, 0.05, 0.17)})`;
          c.lineWidth = rr(j, i + 5, 1, 4);
          const x = i * w + rnd(j, i + 9) * w;
          c.beginPath();
          c.moveTo(x, 0);
          c.bezierCurveTo(x + rr(j, 1, -14, 14), 340, x + rr(j, 2, -14, 14), 680, x, 1024);
          c.stroke();
        }
        c.fillStyle = 'rgba(60,28,10,.65)';
        c.fillRect(i * w, 0, 5, 1024);
        const y = rnd(i, 21) * 1024;
        c.fillRect(i * w, y, w, 5);
      }
    },
    rx,
    ry,
  );
export const noiseTex = (key: string, a: string, b: string, rx: number, n = 900, s = 40) =>
  tex(
    'n' + key,
    512,
    512,
    (c) => {
      c.fillStyle = a;
      c.fillRect(0, 0, 512, 512);
      c.fillStyle = b;
      for (let i = 0; i < n; i++) {
        c.globalAlpha = rr(i, 4, 0.04, 0.22);
        c.beginPath();
        c.ellipse(rnd(i, 1) * 512, rnd(i, 2) * 512, rr(i, 3, 2, s), rr(i, 5, 2, s * 0.5), rnd(i, 6) * 3, 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
    },
    rx,
  );
export const softTex = () =>
  tex('soft', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
/** Đám hạt mềm luôn quay về máy quay. Vị trí tính lại từ thời gian mỗi frame. */
export const puffs = (
  n: number,
  col: T.ColorRepresentation,
  f: (i: number, t: number) => [number, number, number, number, number],
  o: { add?: boolean; k?: number } = {},
) => {
  const g = new T.Group(),
    base = new T.Color(col).multiplyScalar(o.k ?? 1);
  const ms = Array.from({ length: n }, () => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: softTex(),
        color: base,
        transparent: true,
        depthWrite: false,
        blending: o.add ? T.AdditiveBlending : T.NormalBlending,
      }),
    );
    g.add(s);
    return s;
  });
  g.userData.update = (t: number) =>
    ms.forEach((s, i) => {
      const [x, y, z, r, a] = f(i, t);
      s.position.set(x, y, z);
      s.scale.setScalar(Math.max(0.001, r));
      (s.material as T.SpriteMaterial).opacity = a;
      s.visible = a > 0.004;
    });
  return g;
};
export const group = (...o: T.Object3D[]) => {
  const g = new T.Group();
  g.add(...o);
  return g;
};
export const place = <O extends T.Object3D>(o: O, x = 0, y = 0, z = 0, ry = 0, s = 1) => {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  o.scale.multiplyScalar(s);
  return o;
};
export const cast = <O extends T.Object3D>(o: O, c = true, r = true) => {
  o.traverse((m) => {
    if ((m as T.Mesh).isMesh) {
      m.castShadow = c;
      m.receiveShadow = r;
    }
  });
  return o;
};
