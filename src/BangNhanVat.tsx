import { AbsoluteFill } from 'remotion';
import { CAST } from './engine/cast';
import { ACTIONS } from './engine/character';
import { FONT, Nguoi, useFonts } from './ui/parts';
/** Bảng tra nhân vật, cảm xúc và động tác. */
export const BangNhanVat: React.FC = () => {
  const ok = useFonts();
  if (!ok) return null;
  const ids = Object.keys(CAST),
    ac = Object.keys(ACTIONS),
    md = ['vui', 'cuoi', 'thuong', 'buon', 'so', 'gian', 'nghi', 'ngac', 'met', 'ngu', 'thich'] as const;
  const cell = (k: string, a: string, b: string, el: React.ReactNode) => (
    <div key={k} style={{ width: 230, textAlign: 'center', fontFamily: FONT, color: '#22242e' }}>
      {el}
      <div style={{ fontSize: 24, fontWeight: 700 }}>{a}</div>
      <div style={{ fontSize: 19, color: '#5c6275', minHeight: 24 }}>{b}</div>
    </div>
  );
  const H = (s: string) => (
    <div style={{ width: '100%', fontFamily: FONT, fontWeight: 900, fontSize: 44, margin: '24px 20px 4px', color: '#1d3f94' }}>{s}</div>
  );
  return (
    <AbsoluteFill
      style={{ background: 'linear-gradient(#f4f6fb,#e4e9f4)', display: 'flex', flexFlow: 'row wrap', alignContent: 'flex-start', padding: 20 }}
    >
      {H('Nhân vật (id)')}
      {ids.map((i) => cell(i, i, CAST[i].ten, <Nguoi id={i} t={1} w={230} h={250} mat="cuoi" />))}
      {H('Cảm xúc (mat)')}
      {md.map((m) => cell(m, m, '', <Nguoi id="minh" t={1} w={230} h={210} mat={m} k={1.9} dy={185} />))}
      {H('Động tác (lam)')}
      {ac.map((a, i) =>
        cell(
          a,
          a,
          ACTIONS[a].mo ?? '',
          <Nguoi
            id={ids[i % ids.length]}
            t={a === 'cuoc' ? 0.75 : 1.35}
            lam={a}
            w={230}
            h={240}
            mat={({ gian: 'gian', so: 'so', lanh: 'so', buon: 'buon', nong: 'met', nghi: 'nghi' } as any)[a] ?? 'vui'}
            k={0.86}
          />,
        ),
      )}
    </AbsoluteFill>
  );
};
