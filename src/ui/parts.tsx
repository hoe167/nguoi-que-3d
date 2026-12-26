import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Img, continueRender, delayRender, staticFile } from 'remotion';
import { CAST } from '../engine/cast';
import { drawCharacter, poseAt, type Mood } from '../engine/character';
import { clamp, easeOut, pop, ramp, rnd, TAU } from '../engine/util';
import type { UI, Word } from '../types';
export const FONT = '"Be Vietnam Pro"',
  X0 = 82,
  W0 = 916;
const VI =
  'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB';
let fp: Promise<unknown> | null = null;
export const loadFonts = () =>
  (fp ??= Promise.all(
    [600, 700, 900].flatMap((w) =>
      ['latin', 'vietnamese'].map(async (s) => {
        const f = new FontFace('Be Vietnam Pro', `url(${staticFile(`fonts/be-vietnam-pro-${s}-${w}-normal.woff2`)})`, {
          weight: String(w),
          ...(s === 'vietnamese' ? { unicodeRange: VI } : {}),
        });
        await f.load();
        (document.fonts as unknown as Set<FontFace>).add(f);
      }),
    ),
  ));
export const useFonts = () => {
  const [ok, set] = useState(false),
    [h] = useState(() => delayRender('nạp phông chữ'));
  useEffect(() => {
    loadFonts().then(() => {
      set(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};
const I: Record<string, string> = {
  nguoi: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 3.6-7 8-7s8 3 8 7',
  nhom: 'M12 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 20c0-3.4 2.6-6 6-6s6 2.6 6 6M4.5 8.5a2 2 0 1 0 .1 0M19.5 8.5a2 2 0 1 0 .1 0M1.5 17c0-2 1.2-3.6 3-4M22.5 17c0-2-1.2-3.6-3-4',
  nha: 'M4 21V9l8-6 8 6v12zM9 21v-6h6v6M9 11h.1M15 11h.1',
  den: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2v.2h5.4v-.2c0-.8.3-1.5.9-2A6 6 0 0 0 12 3',
  phim: 'M3 7h12v11H3zM15 11l6-3v9l-6-3M6 7V4M12 7V4',
  but: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M4 20h16',
  am: 'M3 12h2M7 8v8M11 4v16M15 7v10M19 10v4M22 12h-1',
  bao: 'M12 3l10 18H2zM12 10v5M12 18h.1',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  rang: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  mat: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  tich: 'M4 12l5 6L20 5',
  cau: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  nang: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',
  hoi: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
};
export const iconNames = Object.keys(I);
const Icon = ({ n = 'den', s, c = '#6fd0f5', k = 1 }: { n?: string; s: number; c?: string; k?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round">
    <path d={I[n] ?? I.den} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
  </svg>
);
const card = (red = false, on = false): CSSProperties => ({
  position: 'absolute',
  boxSizing: 'border-box',
  borderRadius: 30,
  border: `2.5px solid ${red ? '#d3364a' : on ? '#63bbff' : '#2a62b8'}`,
  borderTopColor: red ? '#ff7484' : '#74b6f5',
  background: 'radial-gradient(120% 130% at 50% 0%, #143a86 0%, #071a4d 46%, #020923 100%)',
  boxShadow: `0 0 44px ${red ? 'rgba(230,40,60,.28)' : 'rgba(35,110,255,.36)'}, 0 14px 40px rgba(0,0,0,.45), inset 0 2px 14px rgba(120,185,255,.2)`,
  color: '#fff',
  fontFamily: FONT,
  fontWeight: 600,
  overflow: 'hidden',
});
const blue: CSSProperties = {
    background: 'linear-gradient(180deg,#7cc4fb,#2f77d2 60%,#1f59ae)',
    boxShadow: '0 0 22px rgba(80,165,255,.5), inset 0 2px 4px rgba(255,255,255,.5)',
  },
  dim: CSSProperties = { background: 'rgba(6,14,38,.85)', border: '2px solid rgba(70,105,170,.35)' };
const fit = (s: string, max: number, w: number) => Math.min(max, w / Math.max(1, s.length * 0.555));
const Tile = ({ n, s = 108, red, k = 1 }: { n?: string; s?: number; red?: boolean; k?: number }) => (
  <div
    style={{
      width: s,
      height: s,
      borderRadius: s * 0.24,
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      background: red ? 'linear-gradient(160deg,#4a1026,#1c0614)' : 'linear-gradient(160deg,#0b1f4d,#040c24)',
      boxShadow: 'inset 0 1.5px 2px rgba(150,200,255,.3), 0 4px 14px rgba(0,0,0,.5)',
    }}
  >
    <Icon n={n} s={s * 0.6} c={red ? '#ff5b6c' : undefined} k={k} />
  </div>
);
type P = { u: UI; t: number; dur: number };
const Typed = ({ s, t, sp = 26 }: { s: string; t: number; sp?: number }) => {
  const n = Math.floor(clamp(t * sp, 0, s.length));
  return (
    <>
      {s.slice(0, n)}
      <span style={{ opacity: n < s.length ? 1 : 0, color: '#6fd0f5' }}>|</span>
      <span style={{ opacity: 0 }}>{s.slice(n)}</span>
    </>
  );
};
/** nhân vật vẽ thẳng lên giao diện */
export const Nguoi = ({
  id,
  t,
  lam = 'dung',
  mat = 'vui',
  w,
  h,
  k = 1,
  dy = 0,
  tach = 0,
}: {
  id: string;
  t: number;
  lam?: string;
  mat?: Mood;
  w: number;
  h: number;
  k?: number;
  dy?: number;
  tach?: number;
}) => {
  const r = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = r.current!.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w * 1.5, h * 1.5);
    c.translate(w * 0.75, h * 1.5 - 8 + dy * 1.5);
    const p = poseAt([{ t: 0, ten: lam }], t, 1);
    drawCharacter(c, CAST[id], { pose: p.pose, mood: mat, tool: p.tool, t, seed: 1, tach }, ((h * 1.5) / 108) * k);
  });
  return <canvas ref={r} width={w * 1.5} height={h * 1.5} style={{ width: w, height: h, display: 'block' }} />;
};
export const PARTS: Record<string, (p: P) => ReactNode> = {
  the: ({ u, t }) => {
    const a = u.giu ? 1 : easeOut(t / 0.32),
      y = u.y ?? 1276,
      [k, n] = u.tien_do ?? [0, 0];
    return (
      <div
        style={{
          ...card(u.do),
          left: X0,
          width: W0,
          top: y,
          height: 156,
          display: 'flex',
          alignItems: 'center',
          gap: 34,
          paddingLeft: 24,
          opacity: a,
          transform: `translateY(${(1 - a) * 46}px) scale(${0.94 + 0.06 * a})`,
        }}
      >
        <Tile n={u.icon} red={u.do} k={u.giu ? 1 : easeOut((t - 0.1) / 0.55)} />
        <div style={{ flex: 1, opacity: ramp(t, u.giu ? 0 : 0.08, 0.22), transform: `translateY(${(1 - easeOut((t - 0.04) / 0.3)) * 18}px)` }}>
          <div
            style={{
              fontSize: fit(u.chu, 66, 720),
              lineHeight: 1.2,
              letterSpacing: '-.022em',
              whiteSpace: 'nowrap',
              color: u.do ? '#ff4f62' : '#fff',
            }}
          >
            {u.chu}
          </div>
          {n > 0 && (
            <div style={{ display: 'flex', gap: 9, marginTop: 9, marginRight: 34 }}>
              {Array.from({ length: n }, (_, i) => (
                <div key={i} style={{ flex: 1, height: 6, borderRadius: 4, background: 'rgba(95,140,215,.3)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: '#63c1fb', width: `${i < k - 1 ? 100 : i === k - 1 ? 100 * easeOut(t / 0.5) : 0}%` }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  },
  buoc: ({ u, t }) => {
    const a = u.giu ? 1 : pop(t / 0.42);
    return (
      <div
        style={{
          ...card(),
          left: X0,
          width: W0,
          top: u.y ?? 286,
          height: 148,
          display: 'flex',
          alignItems: 'center',
          gap: 30,
          padding: '0 20px',
          opacity: clamp(t * 6 + (u.giu ? 1 : 0)),
          transform: `scale(${0.86 + 0.14 * a})`,
        }}
      >
        <div
          style={{
            ...blue,
            borderRadius: 22,
            height: 108,
            padding: '0 22px',
            display: 'grid',
            placeItems: 'center',
            fontSize: 50,
            letterSpacing: '-.02em',
            whiteSpace: 'nowrap',
          }}
        >
          Bước {u.so}
        </div>
        <div style={{ fontSize: fit(u.chu, 60, 610), letterSpacing: '-.022em', whiteSpace: 'nowrap' }}>{u.chu}</div>
      </div>
    );
  },
  chu_thich: ({ u, t }) => (
    <>
      {(u.muc as any[]).map((m, i) => {
        const q = t - (m.luc ?? i * 0.5),
          a = pop(q / 0.35);
        if (q < 0) return null;
        const w = m.w ?? 312,
          cx = m.x + (m.toi[0] > m.x + w / 2 ? w : 0),
          cy = m.y + 44;
        return (
          <div key={i}>
            <svg style={{ position: 'absolute', inset: 0 }} width={1080} height={1920}>
              <line
                x1={cx}
                y1={cy}
                x2={cx + (m.toi[0] - cx) * clamp(q / 0.3)}
                y2={cy + (m.toi[1] - cy) * clamp(q / 0.3)}
                stroke="#69c4ff"
                strokeWidth={5}
              />
              <circle cx={m.toi[0]} cy={m.toi[1]} r={12 * clamp(q / 0.3)} fill="#fff" stroke="#4aaeff" strokeWidth={6} />
            </svg>
            <div
              style={{
                ...card(),
                left: m.x,
                top: m.y,
                width: w,
                height: 88,
                borderRadius: 24,
                display: 'grid',
                placeItems: 'center',
                fontSize: 42,
                letterSpacing: '-.02em',
                transform: `scale(${a})`,
              }}
            >
              {m.chu}
            </div>
          </div>
        );
      })}
    </>
  ),
  luoi_the: ({ u, t }) => (
    <>
      {(u.muc as any[]).map((m, i) => {
        const q = t - (m.luc ?? i * 0.3),
          a = pop(q / 0.4);
        return q < 0 ? null : (
          <div
            key={i}
            style={{
              ...card(false, u.sang === i),
              left: X0 + (i % 2) * 466,
              top: (u.y ?? 286) + Math.floor(i / 2) * 478,
              width: 450,
              height: 460,
              transform: `scale(${a})`,
              opacity: clamp(q * 7),
            }}
          >
            <div style={{ position: 'absolute', left: 32, top: 22, fontSize: 74, fontWeight: 700, color: '#7fcbfa' }}>{m.so ?? i + 1}</div>
            <div style={{ position: 'absolute', left: 125, top: 82 }}>
              <Tile n={m.icon} s={200} k={easeOut((q - 0.1) / 0.6)} />
            </div>
            <div
              style={{ position: 'absolute', bottom: 48, width: '100%', textAlign: 'center', fontSize: fit(m.chu, 62, 420), letterSpacing: '-.02em' }}
            >
              {m.chu}
            </div>
          </div>
        );
      })}
    </>
  ),
  kich_ban: ({ u, t }) => (
    <div
      style={{
        ...card(),
        left: X0,
        width: W0,
        top: u.y ?? 456,
        height: u.h ?? 440,
        padding: '32px 44px',
        opacity: clamp(t * 6),
        transform: `translateY(${(1 - easeOut(t / 0.35)) * 40}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, letterSpacing: '-.02em' }}>
        <Tile n="but" s={82} />
        {u.tieu_de ?? 'Kịch bản'}
      </div>
      <div style={{ marginTop: 22, fontSize: 46, lineHeight: 1.5, letterSpacing: '-.018em', whiteSpace: 'pre-line' }}>
        <Typed s={u.chu} t={t - 0.3} sp={u.nhip ?? 30} />
      </div>
    </div>
  ),
  song_am: ({ u, t }) => {
    const n = 64,
      q = clamp((t - 0.3) / (u.trong ?? 3));
    return (
      <div
        style={{
          ...card(),
          left: X0,
          width: W0,
          top: u.y ?? 916,
          height: 520,
          padding: '32px 44px',
          opacity: clamp(t * 6),
          transform: `translateY(${(1 - easeOut(t / 0.35)) * 40}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, letterSpacing: '-.02em' }}>
          <Tile n="am" s={82} />
          {u.tieu_de ?? 'Giọng đọc'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 200, marginTop: 14 }}>
          {Array.from({ length: n }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                borderRadius: 5,
                height: 14 + 170 * Math.abs(Math.sin(i * 0.38)) * (0.25 + 0.75 * rnd(i, 2)),
                background: i / n < q ? '#64bdf6' : 'rgba(110,135,185,.35)',
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 18, marginTop: 14 }}>
          {(u.nut ?? ['Tự thu âm', 'Dùng AI đọc']).map((b: string, i: number) => {
            const on = i === (u.chon ?? 1) && t > (u.chon_luc ?? 1);
            return (
              <div
                key={i}
                style={{
                  ...(on ? blue : dim),
                  flex: 1,
                  height: 104,
                  borderRadius: 24,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 46,
                  letterSpacing: '-.02em',
                  color: on ? '#fff' : '#8b9bc0',
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
  bang: ({ u, t }) => (
    <>
      {(u.hang as any[]).map(([k, v, l], i) => {
        const on = t > (l ?? i * 0.7),
          a = clamp((t - i * 0.06) * 6);
        return (
          <div
            key={i}
            style={{
              ...(on ? blue : dim),
              position: 'absolute',
              boxSizing: 'border-box',
              left: X0,
              width: W0,
              top: (u.y ?? 890) + i * 110,
              height: 98,
              borderRadius: 22,
              padding: '0 32px',
              display: 'flex',
              alignItems: 'center',
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 45,
              letterSpacing: '-.02em',
              color: on ? '#fff' : '#7f8db0',
              opacity: a,
            }}
          >
            <div style={{ width: 270, flex: 'none' }}>{k}</div>
            <div style={{ opacity: on ? 1 : 0, whiteSpace: 'nowrap', fontSize: fit(v, 45, 590) }}>{v}</div>
          </div>
        );
      })}
    </>
  ),
  code: ({ u, t }) => {
    let left = Math.floor(clamp((t - 0.4) * (u.nhip ?? 60), 0, 9999));
    return (
      <div
        style={{
          ...card(),
          left: X0,
          width: W0,
          top: u.y ?? 456,
          height: u.h ?? 790,
          padding: 36,
          opacity: clamp(t * 6),
          transform: `translateY(${(1 - easeOut(t / 0.35)) * 40}px)`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 54, color: '#7fcbfa' }}>
          <b>{u.tieu_de ?? 'Kịch bản cảnh'}</b>
          <span style={{ fontSize: 38, color: '#fff' }}>{u.ten ?? 'tap.json'}</span>
        </div>
        <div
          style={{
            marginTop: 26,
            background: 'rgba(2,7,24,.75)',
            border: '2px solid rgba(90,130,200,.3)',
            borderRadius: 22,
            padding: '22px 24px',
            height: (u.h ?? 790) - 190,
            boxSizing: 'border-box',
            fontFamily: 'Consolas, monospace',
            fontWeight: 500,
            fontSize: u.co ?? 35,
            lineHeight: 1.62,
          }}
        >
          {(u.dong as string[]).map((s, i) => {
            const n = clamp(left, 0, s.length);
            left -= s.length;
            const part = s.slice(0, n).split(/("[^"]*"?)/);
            return (
              <div key={i} style={{ whiteSpace: 'pre', display: 'flex' }}>
                <span style={{ width: 54, color: '#5c6c93' }}>{i + 1}</span>
                <span>
                  {part.map((q, j) => (
                    <span key={j} style={{ color: j % 2 ? (part[j + 1]?.trimStart().startsWith(':') ? '#8fd0ff' : '#a6e58f') : '#e8eefc' }}>
                      {q}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
  dong_thoi_gian: ({ u, t, dur }) => {
    const L = u.luc_hang ?? [0, 1.4, 2.6, 3.8],
      q = clamp(t / (u.trong ?? dur)),
      row = ['Video', 'Nhạc', 'Tiếng', 'Phụ đề'],
      ch: string[] = u.chu ?? ['Hôm nay', 'mình kể', 'chuyện', 'này nhé'];
    return (
      <div style={{ ...card(), left: X0, width: W0, top: u.y ?? 892, height: 546, padding: 26, opacity: clamp(t * 6) }}>
        {row.map((r, i) => {
          const on = t > L[i];
          return (
            <div key={i} style={{ display: 'flex', gap: 16, height: 112, marginBottom: 12 }}>
              <div
                style={{
                  ...(on && i ? blue : dim),
                  width: 178,
                  borderRadius: 22,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 41,
                  letterSpacing: '-.02em',
                  color: on ? '#fff' : '#8b9bc0',
                }}
              >
                {r}
              </div>
              <div
                style={{
                  ...dim,
                  flex: 1,
                  borderRadius: 22,
                  display: 'flex',
                  gap: 5,
                  alignItems: 'center',
                  padding: '0 10px',
                  overflow: 'hidden',
                  background: i === 1 && on ? '#103a62' : 'rgba(6,14,38,.85)',
                }}
              >
                {i === 0 &&
                  (u.anh ?? []).map((a: string, j: number) => (
                    <Img key={j} src={staticFile(a)} style={{ height: 96, flex: 1, width: 10, objectFit: 'cover', borderRadius: 8 }} />
                  ))}
                {i === 1 &&
                  on &&
                  Array.from({ length: 70 }, (_, j) => (
                    <div
                      key={j}
                      style={{
                        flex: 1,
                        borderRadius: 3,
                        background: '#5fb8ea',
                        height: 6 + 74 * Math.abs(Math.sin(j * 0.55)) * rnd(j, 4) * clamp((t - L[1]) * 5 - j * 0.03),
                      }}
                    />
                  ))}
                {i === 2 &&
                  on &&
                  [0.1, 0.3, 0.53, 0.8].map((x, j) => (
                    <div
                      key={j}
                      style={{
                        position: 'absolute',
                        marginLeft: x * 630,
                        width: 92,
                        height: 88,
                        borderRadius: 18,
                        background: 'linear-gradient(#ffc25a,#f0962a)',
                        display: 'grid',
                        placeItems: 'center',
                        transform: `scale(${Math.max(0, pop((t - L[2] - j * 0.14) / 0.3))})`,
                      }}
                    >
                      <Icon n="am" s={56} c="#5a3206" />
                    </div>
                  ))}
                {i === 3 &&
                  on &&
                  ch.map((w, j) => (
                    <div
                      key={j}
                      style={{
                        flex: 1,
                        height: 88,
                        borderRadius: 16,
                        background: '#fff',
                        color: '#1a2036',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 34,
                        letterSpacing: '-.03em',
                        whiteSpace: 'nowrap',
                        opacity: clamp((t - L[3] - j * 0.2) * 7),
                      }}
                    >
                      {w}
                    </div>
                  ))}
              </div>
            </div>
          );
        })}
        <div
          style={{
            position: 'absolute',
            left: 222 + q * 648,
            top: 18,
            bottom: 18,
            width: 6,
            borderRadius: 4,
            background: '#ff3550',
            boxShadow: '0 0 16px #ff3550',
          }}
        />
      </div>
    );
  },
  the_nguoi: ({ u, t }) => (
    <>
      {(u.muc as any[]).map((m, i) => {
        const q = t - (m.luc ?? i * 0.6);
        return q < 0 ? null : (
          <div
            key={i}
            style={{ ...card(false, true), left: X0 + i * 466, top: u.y ?? 560, width: 450, height: 560, transform: `scale(${pop(q / 0.4)})` }}
          >
            <div style={{ position: 'absolute', left: 25, top: 26 }}>
              <Nguoi id={m.id} t={t} lam={m.lam} mat={m.mat} w={400} h={400} />
            </div>
            <div
              style={{ position: 'absolute', bottom: 36, width: '100%', textAlign: 'center', fontSize: fit(m.chu, 60, 410), letterSpacing: '-.02em' }}
            >
              {m.chu}
            </div>
          </div>
        );
      })}
    </>
  ),
  bo_suu_tap: ({ u, t, dur }) => {
    const c = u.cot ?? 3,
      w = (1080 - (c + 1) * 14) / c,
      h = w * (u.ti_le ?? 1.5),
      L = u.nhan as string[] | undefined,
      H = h + (L ? 96 : 14),
      list = u.anh as string[],
      rows = Math.ceil(2400 / H) + 1;
    const y = -(u.troi ?? 160) * (t / dur) * (u.nhanh ?? 1.6) - 60;
    return (
      <div style={{ position: 'absolute', inset: 0, background: u.nen ?? '#ffffff', overflow: 'hidden', fontFamily: FONT }}>
        {Array.from({ length: rows * c }, (_, i) => {
          const k = (i + Math.floor(i / c) * (list.length % c === 0 ? 1 : 0)) % list.length;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 14 + (i % c) * (w + 14),
                top: y + Math.floor(i / c) * H,
                width: w,
                opacity: clamp((t - (i % c) * 0.05 - Math.floor(i / c) * 0.05) * 8 + (u.giu ? 1 : 0)),
              }}
            >
              <Img src={staticFile(list[k])} style={{ width: w, height: h, objectFit: 'cover', borderRadius: 18, display: 'block' }} />
              {L && (
                <div style={{ fontSize: 30, fontWeight: 700, color: '#1c1c24', marginTop: 10, lineHeight: 1.2, letterSpacing: '-.02em' }}>
                  {L[k % L.length]}
                </div>
              )}
            </div>
          );
        })}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(2,6,20,0) 52%,rgba(2,6,20,.82) 82%)' }} />
        {u.toi && <div style={{ position: 'absolute', inset: 0, background: '#020614', opacity: 0.62 * ramp(t, u.toi, 0.35) }} />}
      </div>
    );
  },
  ba_khung: ({ u, t }) => (
    <>
      {(u.muc as any[]).map((m, i) => {
        const on = t > (m.luc ?? i),
          w = 294,
          a = clamp((t - i * 0.12) * 5);
        return (
          <div key={i} style={{ opacity: a }}>
            <div
              style={{
                position: 'absolute',
                left: X0 + i * 311,
                top: 286,
                width: w,
                height: 820,
                borderRadius: 34,
                overflow: 'hidden',
                border: `4px solid ${on ? '#59b6ff' : '#23447e'}`,
                boxShadow: on ? '0 0 44px rgba(70,160,255,.6)' : 'none',
                boxSizing: 'border-box',
              }}
            >
              <Img
                src={staticFile(m.anh)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${1.06 + t * 0.012})`,
                  filter: on ? 'none' : 'brightness(.42)',
                }}
              />
            </div>
            <div
              style={{
                ...(on ? blue : dim),
                position: 'absolute',
                boxSizing: 'border-box',
                left: X0 + i * 311,
                top: 1128,
                width: w,
                height: 108,
                borderRadius: 24,
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: 44,
                letterSpacing: '-.02em',
                color: on ? '#fff' : '#8b9bc0',
              }}
            >
              {m.chu}
            </div>
          </div>
        );
      })}
    </>
  ),
  anh: ({ u, t }) => {
    const w = u.w ?? 720,
      h = u.h ?? 960;
    return (
      <div
        style={{
          position: 'absolute',
          left: (1080 - w) / 2,
          top: u.y ?? 286,
          width: w,
          height: h,
          borderRadius: 38,
          overflow: 'hidden',
          border: `4px solid ${u.do ? '#e23a50' : '#59b6ff'}`,
          boxShadow: `0 0 60px ${u.do ? 'rgba(230,40,60,.45)' : 'rgba(60,150,255,.5)'}`,
          transform: `scale(${0.9 + 0.1 * pop(t / 0.4)})`,
          opacity: clamp(t * 7),
        }}
      >
        <Img src={staticFile(u.anh)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.02 * t})` }} />
        {u.do && (
          <>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(140,0,25,.34)' }} />
            <svg style={{ position: 'absolute', right: 26, top: 26 }} width={150} height={150} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={11} fill="rgba(60,0,12,.85)" />
              <path
                d="M8 8l8 8M16 8l-8 8"
                stroke="#ff4f62"
                strokeWidth={2}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - ramp(t, 0.3, 0.3)}
              />
            </svg>
          </>
        )}
      </div>
    );
  },
  o_sang: ({ u, t }) => {
    const a = easeOut(t / 0.35);
    return (
      <div
        style={{
          position: 'absolute',
          left: u.x,
          top: u.y,
          width: u.w * a,
          height: u.h,
          borderRadius: 26,
          border: '6px solid #57bdff',
          background: 'rgba(90,190,255,.2)',
          boxShadow: '0 0 34px rgba(70,175,255,.8), inset 0 0 26px rgba(130,210,255,.5)',
          boxSizing: 'border-box',
          opacity: 0.8 + 0.2 * Math.sin(t * 6),
        }}
      />
    );
  },
  chon: ({ u, t }) => {
    const l = u.chon_luc ?? 1;
    return (
      <div
        style={{
          position: 'absolute',
          left: X0,
          width: W0,
          top: u.y ?? 456,
          height: 790,
          boxSizing: 'border-box',
          borderRadius: 34,
          background: '#f7f6f1',
          border: '3px solid #59b6ff',
          boxShadow: '0 0 50px rgba(50,140,255,.4)',
          padding: '40px 56px',
          fontFamily: FONT,
          fontWeight: 600,
          color: '#26262e',
          opacity: clamp(t * 6),
          transform: `translateY(${(1 - easeOut(t / 0.35)) * 40}px)`,
        }}
      >
        <div style={{ textAlign: 'center', fontSize: 66, fontWeight: 900, marginBottom: 30 }}>{u.tieu_de}</div>
        {(u.muc as string[]).map((m, i) => {
          const on = i === (u.chon ?? 0) && t > l;
          return (
            <div
              key={i}
              style={{
                height: 116,
                borderRadius: 22,
                marginBottom: 16,
                padding: '0 30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 48,
                letterSpacing: '-.02em',
                background: on ? '#d6e8ff' : '#eceae1',
                border: `4px solid ${on ? '#2f7df0' : 'transparent'}`,
                transform: `scale(${on ? 1 + 0.03 * Math.sin(Math.PI * clamp((t - l) / 0.25)) : 1})`,
              }}
            >
              {m}
              {on && u.nhan && (
                <span
                  style={{
                    background: '#2f7df0',
                    color: '#fff',
                    borderRadius: 16,
                    padding: '8px 20px',
                    fontSize: 34,
                    transform: `scale(${pop((t - l - 0.4) / 0.35)})`,
                  }}
                >
                  {u.nhan}
                </span>
              )}
            </div>
          );
        })}
        <div style={{ display: 'flex', gap: 16, marginTop: 34 }}>
          {(u.tep ?? []).map((f: string) => (
            <span key={f} style={{ background: '#e4e1d5', borderRadius: 14, padding: '14px 22px', fontSize: 36 }}>
              {f}
            </span>
          ))}
        </div>
        <svg
          style={{ position: 'absolute', left: 660 - 330 * easeOut((t - l + 0.7) / 0.6), top: 640 - 390 * easeOut((t - l + 0.7) / 0.6) }}
          width={92}
          height={92}
          viewBox="0 0 24 24"
        >
          <path d="M5 2l14 10-6 1.2L16.5 20l-3 1.4L10 14.6 5.5 19z" fill="#fff" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    );
  },
  danh_sach: ({ u, t }) => (
    <div
      style={{
        ...card(),
        left: X0,
        width: W0,
        top: u.y ?? 286,
        height: 252 + u.muc.length * 162,
        padding: 40,
        opacity: clamp(t * 6),
        transform: `scale(${0.9 + 0.1 * pop(t / 0.4)})`,
      }}
    >
      <div style={{ display: 'flex', gap: 32, alignItems: 'center', height: 150 }}>
        <Tile n={u.icon ?? 'rang'} s={148} />
        <div>
          <div style={{ fontSize: fit(u.chu, 88, 660), fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1.1 }}>{u.chu}</div>
          <div style={{ fontSize: 42, color: '#bcd0f5' }}>{u.phu}</div>
        </div>
      </div>
      <div style={{ marginTop: 26 }}>
        {(u.muc as any[]).map((m, i) => {
          const q = t - (m.luc ?? 0.5 + i * 0.5);
          return (
            <div
              key={i}
              style={{
                ...dim,
                height: 140,
                marginBottom: 20,
                borderRadius: 26,
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                paddingLeft: 26,
                fontSize: fit(m.chu, 54, 640),
                letterSpacing: '-.02em',
                opacity: clamp(q * 6),
                transform: `translateX(${(1 - easeOut(q / 0.35)) * -50}px)`,
              }}
            >
              <Tile n={m.icon} s={92} />
              {m.chu}
            </div>
          );
        })}
      </div>
    </div>
  ),
  chu_lon: ({ u, t }) => (
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        top: u.y ?? 330,
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: u.co ?? 118,
        lineHeight: 1.12,
        letterSpacing: '-.03em',
        color: u.mau ?? '#fff',
        whiteSpace: 'pre-line',
        WebkitTextStroke: '18px #14100f',
        paintOrder: 'stroke fill',
        transform: `scale(${pop(t / 0.4)})`,
      }}
    >
      {u.chu}
    </div>
  ),
  nhan_vat: ({ u, t }) => (
    <div
      style={{
        position: 'absolute',
        left: X0,
        width: W0,
        top: u.y ?? 456,
        height: 800,
        borderRadius: 34,
        background: 'linear-gradient(#eef1f8,#d9dfee)',
        border: '3px solid #59b6ff',
        boxSizing: 'border-box',
        boxShadow: '0 0 50px rgba(50,140,255,.4)',
        opacity: clamp(t * 6),
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', left: 58, top: 10 }}>
        <Nguoi
          id={u.id}
          t={t}
          lam={t > (u.song ?? 99) ? 'vay_tay' : 'dung'}
          mat={t > (u.song ?? 99) ? 'vui' : 'cuoi'}
          w={800}
          h={770}
          k={0.92}
          dy={-14}
          tach={u.tach !== undefined ? ramp(t, u.tach, 0.5) * (1 - ramp(t, u.song ?? 99, 0.4)) : 0}
        />
      </div>
      {(u.nhan ?? []).map(
        (m: any, i: number) =>
          t > m.luc &&
          t < (u.song ?? 99) + 0.1 && (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: m.x,
                top: m.y,
                background: '#2468f2',
                color: '#fff',
                borderRadius: 18,
                padding: '10px 26px',
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: 42,
                transform: `scale(${pop((t - m.luc) / 0.35)})`,
              }}
            >
              {m.chu}
            </div>
          ),
      )}
    </div>
  ),
};
/** Nền xanh đen có vệt sáng trôi. */
export const Nen = ({ t }: { t: number }) => (
  <div style={{ position: 'absolute', inset: 0, background: '#010208', overflow: 'hidden' }}>
    <div
      style={{
        position: 'absolute',
        width: 1100,
        height: 1100,
        left: -520 + 130 * Math.sin(t * 0.35),
        top: 1180 + 90 * Math.cos(t * 0.3),
        background: 'radial-gradient(circle, rgba(22,74,190,.62), rgba(10,34,110,.2) 45%, transparent 68%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        width: 1000,
        height: 1000,
        left: 560 + 110 * Math.cos(t * 0.4),
        top: -470 + 100 * Math.sin(t * 0.33),
        background: 'radial-gradient(circle, rgba(18,62,170,.5), rgba(8,28,95,.16) 45%, transparent 68%)',
      }}
    />
  </div>
);
export const PhuDe = ({ words, t, y = 1406 }: { words: Word[]; t: number; y?: number }) => {
  const g: Word[][] = [];
  for (const w of words) {
    const l = g[g.length - 1];
    if (l && l.length < 2 && !/[,.!?…:;]$/.test(l[0].w)) l.push(w);
    else g.push([w]);
  }
  const i = g.findIndex((q, j) => t >= q[0].t - 0.03 && t < (g[j + 1]?.[0].t ?? 1e9) - 0.03);
  if (i < 0) return null;
  const q = g[i],
    e = q[q.length - 1];
  if (t > e.t + e.d + 0.5) return null;
  const k = pop((t - q[0].t + 0.06) / 0.2),
    s = q.map((w) => w.w.replace(/[,.!?…:;"]+$/g, '')).join(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y - 60,
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 80,
        lineHeight: 1.4,
        letterSpacing: '-.02em',
        color: '#fff',
        WebkitTextStroke: '17px #120e0d',
        paintOrder: 'stroke fill',
        textShadow: '0 6px 16px rgba(0,0,0,.4)',
        transform: `scale(${0.86 + 0.14 * k})`,
      }}
    >
      {s}
    </div>
  );
};
export const uiTypes = Object.keys(PARTS);
void TAU;
