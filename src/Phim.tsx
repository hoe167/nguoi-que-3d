import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Audio, Sequence, cancelRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { world, type Shot3D } from './engine/world';
import { clamp, easeOut, smooth } from './engine/util';
import type { Props, Shot } from './types';
import { Nen, PARTS, PhuDe, useFonts } from './ui/parts';
/** Vẽ một cảnh 3D vào canvas. Dùng chung một thế giới cho cả tab nên chuyển cảnh không phải dựng lại. */
const Canh3D = ({ sh, k, t, loud }: { sh: Shot; k: string; t: number; loud: number }) => {
  const r = useRef<HTMLCanvasElement>(null),
    { width } = useVideoConfig(),
    q = sh.khung ?? { x: 0, y: 0, w: 1080, h: 1920, r: 0 },
    s = width / 1080,
    w = Math.round(q.w * s),
    h = Math.round(q.h * s);
  useLayoutEffect(() => {
    try {
      r.current!.getContext('2d')!.drawImage(world().render(k, sh as Shot3D, { t, dur: sh.frames / 30, loud }, w, h), 0, 0);
    } catch (e) {
      cancelRender(e);
    }
  });
  return (
    <canvas
      ref={r}
      width={w}
      height={h}
      style={{
        position: 'absolute',
        left: q.x,
        top: q.y,
        width: q.w,
        height: q.h,
        borderRadius: q.r ?? 0,
        ...(sh.khung ? { boxShadow: '0 0 0 4px #4ba6f0, 0 0 60px rgba(50,140,255,.5)' } : {}),
      }}
    />
  );
};
const Canh = ({ sh, i, f }: { sh: Shot; i: number; f: number }) => {
  const t = f / 30,
    dur = sh.frames / 30,
    loud = sh.loud[clamp(f, 0, sh.loud.length - 1)] ?? 0;
  return (
    <>
      {(!sh.canh || sh.khung) && <Nen t={t + i * 3} />}
      {sh.canh && <Canh3D sh={sh} k={`${i}`} t={t} loud={loud} />}
      {(sh.ui ?? []).map((u, j) => {
        const a = u.luc ?? 0,
          P = PARTS[u.loai];
        if (!P) cancelRender(new Error(`Không có thẻ "${u.loai}". Đang có: ${Object.keys(PARTS).join(', ')}`));
        if (t < a || (u.het !== undefined && t >= u.het)) return null;
        return (
          <div key={j}>
            <P u={u} t={t - a} dur={(u.het ?? dur) - a} />
          </div>
        );
      })}
      {sh.phu_de && <PhuDe words={sh.words} t={t} />}
    </>
  );
};
export const Phim: React.FC<Props> = ({ tl, tieng }) => {
  const ok = useFonts(),
    F = useCurrentFrame(),
    { width } = useVideoConfig();
  if (!ok || !tl) return <AbsoluteFill style={{ background: '#000' }} />;
  let i = tl.shots.length - 1;
  while (i > 0 && tl.shots[i].from > F) i--;
  const sh = tl.shots[i],
    f = F - sh.from,
    N = sh.chuyen === 'mo' ? 9 : sh.chuyen === 'zoom' ? 8 : 0,
    prev = i && f < N ? tl.shots[i - 1] : null,
    k = N ? smooth((f + 1) / (N + 1)) : 1,
    z = sh.chuyen === 'zoom' && f < N ? easeOut((f + 1) / N) : 1;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <div
        style={{ position: 'absolute', width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${width / 1080})`, overflow: 'hidden' }}
      >
        {prev && (
          <div
            key={`c${i - 1}`}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `scale(${1 + (sh.chuyen === 'zoom' ? 0.22 * k : 0.03 * k)})`,
              filter: `blur(${10 * k}px)`,
            }}
          >
            <Canh sh={prev} i={i - 1} f={prev.frames + f} />
          </div>
        )}
        <div
          key={`c${i}`}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: prev ? k : 1,
            transform: `scale(${sh.chuyen === 'zoom' ? 0.86 + 0.14 * z : 1})`,
            filter: prev ? `blur(${10 * (1 - k)}px)` : undefined,
          }}
        >
          <Canh sh={sh} i={i} f={f} />
        </div>
      </div>
      {tieng && tl.audio && (
        <Sequence from={0}>
          <Audio src={staticFile(tl.audio)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
