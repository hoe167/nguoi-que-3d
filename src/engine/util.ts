/** Mọi chuyển động là hàm của thời gian: không Math.random, không Date. */
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** bật quá đà rồi về 1 */
export const pop = (x: number) => {
  x = clamp(x);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
export const ramp = (t: number, a: number, d = 0.4) => smooth((t - a) / d);
export const rnd = (i: number, seed = 1) => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const rr = (i: number, seed: number, a: number, b: number) => a + (b - a) * rnd(i, seed);
export const pick = <T>(arr: T[], i: number, seed = 1) => arr[Math.floor(rnd(i, seed) * arr.length) % arr.length];
export const TAU = Math.PI * 2;
