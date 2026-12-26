import type { Shot3D } from './engine/world';
export type UI = { loai: string; luc?: number; het?: number; [k: string]: any };
export type Word = { w: string; t: number; d: number };
export type Khung = { x: number; y: number; w: number; h: number; r?: number };
export type Shot = Partial<Shot3D> & {
  from: number;
  frames: number;
  loi?: string;
  words: Word[];
  loud: number[];
  phu_de?: boolean;
  ui?: UI[];
  khung?: Khung;
  chuyen?: 'cat' | 'mo' | 'zoom';
};
export type Timeline = { slug: string; ten: string; fps: number; w: number; h: number; frames: number; audio: string | null; shots: Shot[] };
export type Props = { slug: string; tieng: boolean; tl?: Timeline };
