import { Composition, staticFile } from 'remotion';
import { BangNhanVat } from './BangNhanVat';
import { Phim } from './Phim';
import type { Props, Timeline } from './types';
export const Root: React.FC = () => (
  <>
    <Composition
      id="Phim"
      component={Phim}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{ slug: 'cach-lam-clip', tieng: true } as Props}
      calculateMetadata={async ({ props }) => {
        const r = await fetch(`${staticFile(`tap/${props.slug}/timeline.json`)}?v=${Date.now()}`);
        if (!r.ok) throw new Error(`Chưa có timeline của tập "${props.slug}". Chạy: npm run giong -- ${props.slug}`);
        const tl = (await r.json()) as Timeline;
        return { props: { ...props, tl }, durationInFrames: tl.frames, fps: tl.fps, width: tl.w, height: tl.h };
      }}
    />
    <Composition id="BangNhanVat" component={BangNhanVat} width={1880} height={2720} fps={30} durationInFrames={1} />
  </>
);
