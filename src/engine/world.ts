import * as T from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { softTex, U } from './build';
import { CAST } from './cast';
import { drawCharacter, poseAt, type CastSpec, type Mood } from './character';
import { makeProp, type Upd } from './props';
import { SETS, type Cam } from './sets';
import { clamp, easeInOut, easeOut, lerp, pop, ramp, smooth } from './util';
type Env = {
  top: string;
  hor: string;
  fog: [string, number, number];
  sun: [number, number, number];
  sunC: string;
  sunK: number;
  sky: string;
  gnd: string;
  amb: number;
  tint: string;
  expo: number;
  snow: number;
  sat: number;
};
const day: Env = {
  top: '#3f9fe8',
  hor: '#cfeaf8',
  fog: ['#c3def0', 18, 66],
  sun: [-0.42, 0.86, 0.56],
  sunC: '#ffe2b4',
  sunK: 3.5,
  sky: '#b9d6fa',
  gnd: '#c79a84',
  amb: 1.6,
  tint: '#ffffff',
  expo: 1,
  snow: 0,
  sat: 1.16,
};
export const TROI: Record<string, Env> = {
  sang: day,
  chieu: {
    ...day,
    top: '#f0a85a',
    hor: '#ffd9a0',
    fog: ['#f3bd84', 12, 56],
    sun: [-0.7, 0.52, 0.5],
    sunC: '#ffb36b',
    sunK: 3,
    sky: '#ffcfa0',
    gnd: '#8a4a44',
    amb: 1.15,
    tint: '#ffe6cd',
  },
  nong: {
    ...day,
    top: '#f7b45a',
    hor: '#ffe0a3',
    fog: ['#ffc985', 12, 54],
    sunC: '#ffae62',
    sunK: 3,
    sky: '#ffd3a4',
    gnd: '#c0704c',
    amb: 1.35,
    tint: '#ffe0c8',
    sat: 1.06,
  },
  dem: {
    ...day,
    top: '#0d1540',
    hor: '#3a3f86',
    fog: ['#2c3270', 10, 48],
    sunC: '#9db4ff',
    sunK: 1.1,
    sky: '#5a6fc0',
    gnd: '#2b2650',
    amb: 0.95,
    tint: '#b9c3f0',
  },
  tuyet: {
    ...day,
    top: '#a9c4de',
    hor: '#e8f1f9',
    fog: ['#dce8f3', 9, 44],
    sunC: '#dfeaff',
    sunK: 1.7,
    sky: '#c9dcf2',
    gnd: '#93a9c9',
    amb: 1.5,
    tint: '#eaf2ff',
    snow: 1,
    sat: 0.98,
  },
  mua: {
    ...day,
    top: '#5a7088',
    hor: '#a3b4c2',
    fog: ['#93a5b5', 8, 42],
    sunC: '#cfd9e6',
    sunK: 0.9,
    sky: '#a5b8cc',
    gnd: '#5b5a66',
    amb: 1.4,
    tint: '#dfe6ef',
    sat: 0.95,
  },
  phong: {
    ...day,
    top: '#2a2f66',
    hor: '#2a2f66',
    fog: ['#2a2f66', 40, 90],
    sun: [0.62, 0.74, 0.62],
    sunC: '#ffd9a0',
    sunK: 2.2,
    sky: '#cdd2ff',
    gnd: '#b07a5a',
    amb: 1.5,
  },
  phong_sang: { ...day, fog: ['#b9c9ee', 40, 90], sun: [-0.55, 0.85, 0.5], sunC: '#fff0d2', sunK: 2.2, sky: '#d5e0ff', gnd: '#c79a78', amb: 1.55 },
  studio: {
    ...day,
    top: '#3d3c41',
    hor: '#56555b',
    fog: ['#56555b', 9, 34],
    sun: [-0.55, 0.7, 0.42],
    sunC: '#ffffff',
    sunK: 1.5,
    sky: '#c9c9d2',
    gnd: '#6f6e76',
    amb: 1.1,
    sat: 1.05,
  },
  vu_tru: {
    ...day,
    top: '#2a2c86',
    hor: '#4a37a0',
    fog: ['#2a2c86', 60, 120],
    sun: [-0.7, 0.4, 0.6],
    sunC: '#fff3da',
    sunK: 3,
    sky: '#6a74c8',
    gnd: '#1c1640',
    amb: 0.7,
  },
};
export type Keys<V> = V | [number, V][];
export type ActorS = {
  id: string;
  x?: number;
  y?: number;
  z?: number;
  lam?: Keys<string>;
  mat?: Keys<Mood>;
  quay?: number;
  noi?: boolean;
  chu?: string;
  hien?: number;
  an?: number;
  to?: number;
  xoay_dep?: number;
  tach?: number;
  toi?: { x?: number; y?: number; z?: number; luc?: number; trong?: number };
  ao?: Partial<CastSpec>;
};
export type CamS = string | Partial<Cam>;
export type Mode = 'trong' | 'luoi' | 'khoi' | 'mau' | 'sang' | 'khong_bong';
export type Shot3D = {
  canh: string;
  troi?: Keys<string>;
  nguoi?: ActorS[];
  do_vat?: Record<string, any>[];
  may?: CamS | CamS[];
  rung?: number;
  dung?: [number, Mode][];
  tuyet?: number;
};
type Ctx = { t: number; dur: number; loud: number };
const keyAt = <V>(k: Keys<V> | undefined, t: number, d: V): V => {
  if (k === undefined) return d;
  if (!Array.isArray(k)) return k;
  let v = (k[0] as [number, V])[1];
  for (const [a, b] of k as [number, V][]) if (a <= t) v = b;
  return v;
};
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const quad = (fs: string, u: Record<string, T.IUniform>) => {
  const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  return { u, q: new FullScreenQuad(m) };
};
class Actor {
  cv = document.createElement('canvas');
  tx!: T.CanvasTexture;
  mat: T.MeshBasicMaterial;
  mesh: T.Mesh;
  blob: T.Mesh;
  g = new T.Group();
  lv = 0;
  sp: CastSpec;
  unit: number;
  static W = 116;
  static H = 150;
  static B = 8;
  constructor(
    public a: ActorS,
    public seed: number,
  ) {
    const base = CAST[a.id];
    if (!base) throw new Error(`Không có nhân vật "${a.id}". Đang có: ${Object.keys(CAST).join(', ')}`);
    this.sp = { ...base, ...a.ao };
    this.unit = (this.sp.cao / 82) * (a.to ?? 1);
    this.mat = new T.MeshBasicMaterial({ alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide });
    const w = Actor.W * this.unit,
      h = Actor.H * this.unit,
      geo = new T.PlaneGeometry(w, h);
    geo.translate(0, h / 2 - Actor.B * this.unit, 0);
    this.mesh = new T.Mesh(geo, this.mat);
    this.mesh.castShadow = true;
    this.blob = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ map: softTex(), color: '#1a1026', transparent: true, opacity: 0.5, depthWrite: false }),
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.blob.scale.set(30 * this.unit, 13 * this.unit, 1);
    this.blob.renderOrder = 1;
    this.g.add(this.mesh, this.blob);
    this.g.userData.actor = true;
    this.level(5);
  }
  level(px: number) {
    if (this.lv === px) return;
    this.lv = px;
    this.tx?.dispose();
    this.cv.width = Actor.W * px;
    this.cv.height = Actor.H * px;
    this.tx = new T.CanvasTexture(this.cv);
    this.tx.colorSpace = T.SRGBColorSpace;
    this.tx.generateMipmaps = false;
    this.tx.minFilter = T.LinearFilter;
    const nu = !this.mat.map;
    this.mat.map = this.tx;
    if (nu) this.mat.needsUpdate = true;
  }
  update(c: Ctx, cam: T.PerspectiveCamera, H: number, shadow: boolean) {
    const a = this.a,
      m = a.toi,
      k = m ? smooth((c.t - (m.luc ?? 0)) / (m.trong ?? 1.5)) : 0,
      x = lerp(a.x ?? 0, m?.x ?? a.x ?? 0, k),
      y = lerp(a.y ?? 0, m?.y ?? a.y ?? 0, k),
      z = lerp(a.z ?? 0, m?.z ?? a.z ?? 0, k);
    this.g.position.set(x, y, z);
    const ks = (Array.isArray(a.lam) ? a.lam : [[0, a.lam ?? 'dung']]) as [number, string][],
      pa = poseAt(
        ks.map(([t, ten]) => ({ t, ten })),
        c.t,
        this.seed,
      );
    const mv = m && m.x !== undefined && k > 0 && k < 1 ? Math.sign(m.x - (a.x ?? 0)) : 0,
      dir = mv || a.quay || 1;
    const mood = keyAt(a.mat, c.t, 'cuoi' as Mood);
    const d = Math.max(0.6, cam.position.distanceTo(new T.Vector3(x, y + 0.8, z))),
      need = ((this.unit * H) / (2 * Math.tan((cam.fov * Math.PI) / 360) * d)) * 1.05;
    this.level([3, 5, 8, 12, 17].find((v) => v >= need) ?? 17);
    const px = this.lv,
      ctx = this.cv.getContext('2d', { willReadFrequently: true })!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    ctx.translate(this.cv.width / 2, this.cv.height - Actor.B * px);
    if (dir < 0) ctx.scale(-1, 1);
    const mir = dir < 0 && pa.tool === 'bien';
    if (mir) {
      ctx.scale(-1, 1);
    }
    drawCharacter(
      ctx,
      this.sp,
      {
        pose: pa.pose,
        mood,
        tool: pa.tool,
        toolText: a.chu,
        t: c.t + this.seed,
        seed: this.seed,
        talk: a.noi ? c.loud : 0,
        tach: a.tach ? ramp(c.t, a.tach, 0.5) : 0,
      },
      px,
    );
    this.tx.needsUpdate = true;
    this.g.rotation.y =
      Math.atan2(cam.position.x - x, cam.position.z - z) * 0.85 + (a.xoay_dep !== undefined ? Math.PI * 2 * easeInOut((c.t - a.xoay_dep) / 1.3) : 0);
    const s =
      (a.hien !== undefined ? Math.max(0.001, pop((c.t - a.hien) / 0.4)) : 1) * (a.an !== undefined ? Math.max(0.001, 1 - ramp(c.t, a.an, 0.3)) : 1);
    this.mesh.scale.set(s, s, s);
    this.mesh.visible = s > 0.01;
    this.mesh.castShadow = shadow;
    this.blob.visible = shadow && s > 0.5 && !a.y;
    this.blob.position.y = 0.02 + (this.seed % 5) * 0.001;
    (this.blob.material as T.MeshBasicMaterial).opacity = 0.5 * clamp(1 - pa.pose.y / 16);
  }
  tint(c: T.Color) {
    this.mat.color.copy(c);
  }
  dispose() {
    this.tx.dispose();
    this.mat.dispose();
    this.mesh.geometry.dispose();
  }
}
type Prep = { props: T.Group; actors: Actor[] };
type RTs = { a: T.WebGLRenderTarget; b: T.WebGLRenderTarget; ao: T.WebGLRenderTarget; b1: T.WebGLRenderTarget; b2: T.WebGLRenderTarget };
/** Một thế giới 3D cho mỗi tab. Frame nào cũng dựng lại hoàn toàn từ thời gian. */
export class World {
  r: T.WebGLRenderer;
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(36, 0.5625, 0.1, 160);
  sun = new T.DirectionalLight();
  hemi = new T.HemisphereLight();
  sky: T.Mesh;
  sets = new Map<string, T.Object3D>();
  preps = new Map<string, Prep>();
  rts = new Map<string, RTs>();
  wire = new T.MeshBasicMaterial({ color: '#8f9bb0', wireframe: true, transparent: true, opacity: 0.42 });
  clay = new T.MeshLambertMaterial({ color: '#d5d7dc' });
  clayD = new T.MeshLambertMaterial({ color: '#d5d7dc', side: T.DoubleSide });
  pAO = quad(
    `varying vec2 vUv; uniform sampler2D tD; uniform mat4 iP; uniform vec2 px; uniform float pr;
vec3 V(vec2 u){ float d=texture2D(tD,u).x; vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }
void main(){ vec3 P=V(vUv); if(P.z<-60.){ gl_FragColor=vec4(1.); return; } vec3 r=V(vUv+vec2(px.x,0.))-P, l=P-V(vUv-vec2(px.x,0.)), u=V(vUv+vec2(0.,px.y))-P, d=P-V(vUv-vec2(0.,px.y)); vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(u.z)<abs(d.z)?u:d));
 vec2 q=mod(floor(gl_FragCoord.xy),4.); float a0=(q.x*4.+q.y)/16.*6.2832, s=0.; const float R=.62; float pix=R*pr/-P.z; for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., a=a0+k*6.2832*3.; vec3 v=V(vUv+vec2(cos(a),sin(a))*k*pix*vec2(px.x/px.y,1.))-P; float vv=dot(v,v), vn=dot(v,n)-.012*-P.z*.25; float f=max(R*R-vv,0.); s+=f*f*f*max(0.,vn/(.02+vv)); } float A=max(0.,1.-s*5./(pow(R,6.)*14.)*.42); gl_FragColor=vec4(mix(A,1.,smoothstep(18.,45.,-P.z))); }`,
    { tD: { value: null }, iP: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, pr: { value: 1 } },
  );
  pBr = quad(
    'varying vec2 vUv; uniform sampler2D t; uniform vec2 d; uniform float th; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/16.); vec3 c=texture2D(t,vUv+d*float(i)).rgb; s+=g*min(max(c-th,0.),vec3(4.)); w+=g; } gl_FragColor=vec4(s/w,1.); }',
    { t: { value: null }, d: { value: new T.Vector2() }, th: { value: 1 } },
  );
  pC = quad(
    `varying vec2 vUv; uniform sampler2D tA,tB,dA,dB,tAO,tBl; uniform mat4 iPV; uniform vec3 org; uniform float fr,mixing,aoK,expo,sat,vig; uniform vec2 pxA;
float ao(){ float s=0.; for(int i=0;i<4;i++)for(int j=0;j<4;j++) s+=texture2D(tAO,vUv+(vec2(float(i),float(j))-1.5)*pxA).x; return s/16.; }
vec3 curve(vec3 x){ vec3 k=vec3(.55); return mix(x, k+(1.-k)*tanh((x-k)/(1.-k)), step(k,x)); }
void main(){ vec3 b=texture2D(tB,vUv).rgb, c=b; float A=mix(1.,ao(),aoK); c*=mix(vec3(1.),vec3(A)+vec3(.05,.0,.09)*(1.-A),1.);
 if(mixing>.5){ float d=min(texture2D(dA,vUv).x,texture2D(dB,vUv).x); vec4 p=iPV*vec4(vec3(vUv,d)*2.-1.,1.); vec3 w=p.xyz/p.w; float r=d>.99999?46.+vUv.y*8.:length((w-org)*vec3(1.,1.4,1.)); float k=smoothstep(fr-.05,fr+.05,r); vec3 a=texture2D(tA,vUv).rgb; c=mix(c,a,k); float e=exp(-abs(r-fr)*(d>.99999?.5:3.2)); c+=vec3(.12,.62,1.)*e*1.5*step(.02,fr); }
 c+=texture2D(tBl,vUv).rgb*.55; c*=expo; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(l),c,sat)); vec2 q=vUv-.5; c*=1.-vig*smoothstep(.25,.85,length(q*vec2(1.05,.95))); c=curve(c); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }`,
    {
      tA: { value: null },
      tB: { value: null },
      dA: { value: null },
      dB: { value: null },
      tAO: { value: null },
      tBl: { value: null },
      iPV: { value: new T.Matrix4() },
      org: { value: new T.Vector3() },
      fr: { value: 0 },
      mixing: { value: 0 },
      aoK: { value: 1 },
      expo: { value: 1 },
      sat: { value: 1 },
      vig: { value: 0.28 },
      pxA: { value: new T.Vector2() },
    },
  );
  constructor() {
    this.r = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(1);
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = T.PCFSoftShadowMap;
    this.r.toneMapping = T.NoToneMapping;
    const s = this.sun;
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    Object.assign(s.shadow.camera, { left: -10, right: 10, top: 11, bottom: -9, near: 1, far: 60 });
    s.shadow.bias = -0.0006;
    s.shadow.normalBias = 0.035;
    s.shadow.radius = 2.2;
    this.scene.add(s, s.target, this.hemi);
    this.scene.fog = new T.Fog('#fff', 10, 60);
    this.sky = new T.Mesh(
      new T.SphereGeometry(120, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } },
        vertexShader: 'varying float h; void main(){ h=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying float h; uniform vec3 a,b; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(.0,.5,h)),1.); }',
      }),
    );
    this.sky.renderOrder = -9;
    this.sky.userData.sky = true;
    this.scene.add(this.sky);
  }
  targets(w: number, h: number) {
    const k = `${w}x${h}`;
    let q = this.rts.get(k);
    if (!q) {
      const rt = () => {
          const t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 });
          t.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
          return t;
        },
        s = (d: number, ty: T.TextureDataType) => new T.WebGLRenderTarget(Math.ceil(w / d), Math.ceil(h / d), { type: ty, depthBuffer: false });
      q = { a: rt(), b: rt(), ao: s(2, T.UnsignedByteType), b1: s(4, T.HalfFloatType), b2: s(4, T.HalfFloatType) };
      this.rts.set(k, q);
    }
    return q;
  }
  set(n: string) {
    let s = this.sets.get(n);
    if (!s) {
      const d = SETS[n];
      if (!d) throw new Error(`Không có bối cảnh "${n}". Đang có: ${Object.keys(SETS).join(', ')}`);
      s = d.build();
      s.visible = false;
      this.sets.set(n, s);
      this.scene.add(s);
    }
    return s;
  }
  prep(key: string, sh: Shot3D) {
    let p = this.preps.get(key);
    if (!p) {
      p = { props: new T.Group(), actors: (sh.nguoi ?? []).map((a, i) => new Actor(a, i * 1.37 + a.id.length * 0.61)) };
      (sh.do_vat ?? []).forEach((o) => p!.props.add(makeProp(o)));
      p.actors.forEach((a) => p!.props.add(a.g));
      this.preps.set(key, p);
      this.scene.add(p.props);
      if (this.preps.size > 4) {
        const [k0, old] = this.preps.entries().next().value!;
        this.scene.remove(old.props);
        old.actors.forEach((a) => a.dispose());
        old.props.traverse((m) => {
          const q = m as T.Mesh;
          if (q.isMesh) q.geometry.dispose();
        });
        this.preps.delete(k0);
      }
    }
    return p;
  }
  camera(sh: Shot3D, c: Ctx) {
    const base = SETS[sh.canh].cam,
      find = (s: CamS): Cam => {
        if (typeof s !== 'string') return { ...base, ...s } as Cam;
        const [n, id] = s.split(':'),
          a = (sh.nguoi ?? []).find((q) => q.id === id),
          v = (f: number, dy = 0): Cam => ({
            p: [lerp(base.n[0], base.p[0], f), lerp(base.n[1], base.p[1], f) + dy, lerp(base.n[2], base.p[2], f)],
            n: [base.n[0], base.n[1] - (1 - f) * 0.75, base.n[2]],
            fov: base.fov,
          });
        switch (n) {
          case 'rong':
            return base;
          case 'trung':
            return v(0.76);
          case 'gan':
            return v(0.56);
          case 'thap':
            return { ...base, p: [base.p[0] + 0.6, base.p[1] - 1.3, base.p[2]], n: [base.n[0], base.n[1] + 0.35, base.n[2]] };
          case 'cao':
            return { ...base, p: [base.p[0], base.p[1] + 2.6, base.p[2]], n: [base.n[0], base.n[1] - 0.7, base.n[2]] };
          case 'trai':
            return { ...base, p: [base.p[0] - 1.7, base.p[1], base.p[2]] };
          case 'phai':
            return { ...base, p: [base.p[0] + 1.7, base.p[1], base.p[2]] };
          case 'can': {
            if (!a) throw new Error(`Góc máy "${s}": không có nhân vật "${id}" trong cảnh`);
            const H = CAST[a.id].cao * (a.to ?? 1),
              y = (a.y ?? 0) + H * 0.62;
            return { p: [(a.x ?? 0) + 0.15, y + 0.25, (a.z ?? 0) + H * 2.1 + 0.5], n: [a.x ?? 0, y - 0.12 * H, a.z ?? 0], fov: 36 };
          }
          default:
            throw new Error(`Không có góc máy "${s}"`);
        }
      };
    const l = Array.isArray(sh.may) ? sh.may : [sh.may ?? 'rong'],
      A = find(l[0]),
      Z = l.length > 1 ? find(l[l.length - 1]) : { ...A, p: A.p.map((v, i) => lerp(v, A.n[i], 0.055)) as Cam['p'] },
      e = l.length > 1 ? easeInOut(c.t / (c.dur * 0.9)) : c.t / c.dur,
      L = (u: number[], v: number[]) => u.map((q, i) => lerp(q, v[i], e));
    const p = L(A.p, Z.p),
      n = L(A.n, Z.n),
      w = sh.rung ?? 0;
    this.cam.fov = lerp(A.fov, Z.fov, e);
    this.cam.position.set(
      p[0] + 0.025 * Math.sin(c.t * 0.9) + w * 0.05 * Math.sin(c.t * 41),
      p[1] + 0.02 * Math.sin(c.t * 1.2 + 1) + w * 0.05 * Math.sin(c.t * 37 + 2),
      p[2],
    );
    this.cam.lookAt(n[0], n[1], n[2]);
    return n;
  }
  draw(rt: T.WebGLRenderTarget, mode: Mode, set: T.Object3D, p: Prep, e: Env, c: Ctx, H: number) {
    const grid = this.set('luoi'),
      empty = mode === 'trong',
      ev = empty ? TROI.studio : e,
      col = mode === 'sang' || mode === 'khong_bong' || empty;
    set.visible = !empty;
    if (empty || set === grid) grid.visible = true;
    const fog = this.scene.fog as T.Fog,
      sk = (this.sky.material as T.ShaderMaterial).uniforms;
    fog.color.set(mode === 'luoi' ? '#05060a' : mode === 'khoi' ? '#8b8d94' : ev.fog[0]);
    fog.near = ev.fog[1];
    fog.far = ev.fog[2];
    sk.a.value.set(mode === 'luoi' ? '#030407' : mode === 'khoi' ? '#4d4e55' : ev.top);
    sk.b.value.set(mode === 'luoi' ? '#07090f' : mode === 'khoi' ? '#a3a5ab' : ev.hor);
    if (mode === 'mau') {
      const g = new T.Color('#8f959c');
      sk.a.value.lerp(g, 0.7);
      sk.b.value.lerp(g, 0.7);
      fog.color.lerp(g, 0.7);
    }
    this.sun.color.set(ev.sunC);
    this.sun.intensity = mode === 'mau' ? 0 : mode === 'khoi' ? 1.6 : ev.sunK;
    this.hemi.color.set(col ? ev.sky : '#ffffff');
    this.hemi.groundColor.set(col ? ev.gnd : '#9a9aa2');
    this.hemi.intensity = mode === 'mau' ? 1.55 : mode === 'khoi' ? 1.1 : ev.amb;
    const sh = mode !== 'khong_bong' && mode !== 'mau';
    this.sun.shadow.intensity = sh ? 1 : 0;
    U.snow.value = col ? e.snow : 0;
    const tint = new T.Color(mode === 'sang' || mode === 'khong_bong' ? ev.tint : '#f2f2f4');
    p.actors.forEach((a) => {
      a.update(c, this.cam, H, sh);
      a.tint(tint);
    });
    p.props.children.forEach((o) => {
      if (!o.userData.actor) o.visible = !empty;
    });
    const back: [T.Mesh, T.Material | T.Material[]][] = [],
      hid: T.Object3D[] = [],
      ic: [T.InstancedMesh, T.InstancedBufferAttribute][] = [];
    if (mode === 'luoi' || mode === 'khoi')
      for (const root of [set, p.props])
        root.traverse((o) => {
          if (o.parent?.userData.actor || o.userData.actor) return;
          const m = o as T.Mesh;
          if ((o as T.Sprite).isSprite || (o as T.Points).isPoints) {
            if (o.visible) {
              hid.push(o);
              o.visible = false;
            }
          } else if (m.isMesh) {
            const im = o as T.InstancedMesh;
            if (im.isInstancedMesh && im.instanceColor) {
              ic.push([im, im.instanceColor]);
              im.instanceColor = null;
            }
            back.push([m, m.material]);
            m.material = mode === 'luoi' ? this.wire : (m.material as T.Material).side === T.DoubleSide ? this.clayD : this.clay;
          }
        });
    this.r.setRenderTarget(rt);
    this.r.clear();
    this.r.render(this.scene, this.cam);
    back.forEach(([m, q]) => {
      m.material = q;
    });
    ic.forEach(([m, q]) => {
      m.instanceColor = q;
    });
    hid.forEach((o) => {
      o.visible = true;
    });
    set.visible = false;
    grid.visible = false;
  }
  render(key: string, sh: Shot3D, c: Ctx, w: number, h: number): HTMLCanvasElement {
    w = Math.round(w);
    h = Math.round(h);
    const set = this.set(sh.canh),
      p = this.prep(key, sh),
      rt = this.targets(w, h);
    this.preps.forEach((q) => {
      q.props.visible = q === p;
    });
    this.sets.forEach((s) => {
      s.visible = false;
    });
    const sz = this.r.getSize(new T.Vector2());
    if (sz.x !== w || sz.y !== h) this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    const look = this.camera(sh, c);
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();
    this.sky.position.copy(this.cam.position);
    U.time.value = c.t;
    const ks = sh.troi ?? SETS[sh.canh].troi;
    let e = TROI[keyAt(ks, c.t, 'sang')];
    if (!e) throw new Error(`Không có kiểu trời "${JSON.stringify(ks)}". Đang có: ${Object.keys(TROI).join(', ')}`);
    if (Array.isArray(ks)) {
      let i = 0;
      while (i + 1 < ks.length && ks[i + 1][0] <= c.t) i++;
      if (i) {
        const k = smooth((c.t - ks[i][0]) / 0.9),
          a = TROI[ks[i - 1][1]],
          z = e,
          mx = (u: string, v: string) => `#${new T.Color(u).lerp(new T.Color(v), k).getHexString()}`,
          n = (u: number, v: number) => lerp(u, v, k);
        e = {
          top: mx(a.top, z.top),
          hor: mx(a.hor, z.hor),
          fog: [mx(a.fog[0], z.fog[0]), n(a.fog[1], z.fog[1]), n(a.fog[2], z.fog[2])],
          sun: z.sun.map((v, j) => n(a.sun[j], v)) as Env['sun'],
          sunC: mx(a.sunC, z.sunC),
          sunK: n(a.sunK, z.sunK),
          sky: mx(a.sky, z.sky),
          gnd: mx(a.gnd, z.gnd),
          amb: n(a.amb, z.amb),
          tint: mx(a.tint, z.tint),
          expo: n(a.expo, z.expo),
          snow: n(a.snow, z.snow),
          sat: n(a.sat, z.sat),
        };
      }
    }
    if (sh.tuyet !== undefined) e = { ...e, snow: sh.tuyet };
    this.sun.target.position.set(look[0], sh.canh === 'bau_troi' || sh.canh === 'vu_tru' ? look[1] : 0, look[2] - 1.5);
    this.sun.position
      .set(...e.sun)
      .normalize()
      .multiplyScalar(26)
      .add(this.sun.target.position);
    const uc = { shotT: c.t, dur: c.dur, cam: this.cam };
    for (const root of [set, p.props]) root.traverse((o) => (o.userData.update as Upd | undefined)?.(c.t, uc));
    const seq = sh.dung ?? ([[0, 'sang']] as [number, Mode][]);
    let i = 0;
    while (i + 1 < seq.length && seq[i + 1][0] <= c.t) i++;
    const cur = seq[i][1],
      k = i ? (c.t - seq[i][0]) / 1.05 : 1;
    if (k < 1) this.draw(rt.a, seq[i - 1][1], set, p, e, c, h);
    this.draw(rt.b, cur, set, p, e, c, h);
    const R = this.r,
      ao = this.pAO.u,
      u = this.pC.u;
    ao.tD.value = rt.b.depthTexture;
    ao.iP.value.copy(this.cam.projectionMatrixInverse);
    ao.px.value.set(1 / w, 1 / h);
    ao.pr.value = 0.5 / Math.tan((this.cam.fov * Math.PI) / 360);
    R.setRenderTarget(rt.ao);
    this.pAO.q.render(R);
    const br = this.pBr.u;
    br.t.value = rt.b.texture;
    br.th.value = 1.02;
    br.d.value.set(3 / w, 0);
    R.setRenderTarget(rt.b1);
    this.pBr.q.render(R);
    br.t.value = rt.b1.texture;
    br.th.value = 0;
    br.d.value.set(0, 5 / h);
    R.setRenderTarget(rt.b2);
    this.pBr.q.render(R);
    u.tA.value = rt.a.texture;
    u.tB.value = rt.b.texture;
    u.dA.value = rt.a.depthTexture;
    u.dB.value = rt.b.depthTexture;
    u.tAO.value = rt.ao.texture;
    u.tBl.value = rt.b2.texture;
    u.pxA.value.set(2 / w, 2 / h);
    u.iPV.value.multiplyMatrices(this.cam.matrixWorld, this.cam.projectionMatrixInverse);
    u.org.value.set(look[0], 0, look[2] + 1);
    u.fr.value = 58 * Math.pow(clamp(k), 2.6) + 3 * clamp(k);
    u.mixing.value = k < 1 ? 1 : 0;
    u.aoK.value = cur === 'luoi' || cur === 'trong' || cur === 'mau' || sh.canh === 'vu_tru' ? 0 : cur === 'khong_bong' ? 0.4 : 0.9;
    u.expo.value = e.expo;
    u.sat.value = cur === 'mau' ? 0.85 : e.sat;
    R.setRenderTarget(null);
    this.pC.q.render(R);
    return R.domElement;
  }
}
void easeOut;
let one: World | null = null;
export const world = () => (one ??= new World());
