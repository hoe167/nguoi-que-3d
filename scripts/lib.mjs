import { spawn, spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);
const cfg = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {});
/** cau-hinh.json là tuỳ chọn riêng của từng máy, thiếu mục nào thì lấy từ cau-hinh.mau.json */
export const CFG = { ...cfg('cau-hinh.mau.json'), ...cfg('cau-hinh.json') },
  kho = (p) => (path.isAbsolute(p) ? p : path.join(CFG.khoTaiNguyen || ROOT, p));
CFG.gl ||= process.platform === 'linux' ? 'angle-egl' : 'angle';
const or = (p, ...d) => [p && kho(p), ...d].find((f) => f && existsSync(f));
// winget đặt ffmpeg ở đây, cửa sổ lệnh đang mở chưa thấy trong PATH
const winget = (n) => path.join(process.env.LOCALAPPDATA ?? '', 'Microsoft', 'WinGet', 'Links', n + '.exe');
export const FF = or(CFG.ffmpeg, winget('ffmpeg')) ?? 'ffmpeg',
  FP = or(CFG.ffprobe, winget('ffprobe')) ?? 'ffprobe',
  PY = or(CFG.python, path.resolve('.venv/Scripts/python.exe'), path.resolve('.venv/bin/python')) ?? null,
  CHROME = or(CFG.chrome) ?? null;
/** chương trình có chạy được không */
export const coLenh = (exe, a = ['-version']) => spawnSync(exe, a).status === 0;
export const die = (m) => {
  console.error('\n[LỖI] ' + m);
  process.exit(1);
};
export const json = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    die(`Không đọc được ${f}: ${e.message}`);
  }
};
export const save = (f, o) => {
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o));
};
export const args = process.argv.slice(2),
  flag = (n) => args.includes('--' + n),
  opt = (n, d) => {
    const i = args.indexOf('--' + n);
    return i < 0 ? d : args[i + 1];
  };
export const slugArg = () => {
  const s = args.find((a) => !a.startsWith('--'));
  const all = existsSync('tap') ? readdirSync('tap').filter((d) => existsSync(`tap/${d}/kich-ban.json`)) : [];
  if (!s || !all.includes(s)) die(`Cần tên tập. Đang có: ${all.join(', ')}`);
  return s;
};
export const hash = (...x) => createHash('sha1').update(x.join('\u0001')).digest('hex').slice(0, 14);
export const run = (exe, a, o = {}) => {
  const r = spawnSync(exe, a, { maxBuffer: 1 << 30, ...o });
  if (r.error) die(`${exe}: ${r.error.message}`);
  if (r.status && !o.ok) die(`${path.basename(exe)} lỗi:\n${(r.stderr ?? '').toString().slice(-1500)}`);
  return r;
};
export const runA = (exe, a, o = {}) =>
  new Promise((ok, no) => {
    const p = spawn(exe, a, { stdio: 'inherit', ...o });
    p.on('error', no);
    p.on('close', (c) => (c ? no(new Error(`${path.basename(exe)} thoát mã ${c}`)) : ok()));
  });
export const pcm = (f, ch = 1, sr = 48000, af) => {
  const r = run(FF, ['-v', 'error', '-i', f, ...(af ? ['-af', af] : []), '-f', 'f32le', '-ac', String(ch), '-ar', String(sr), '-']);
  const b = r.stdout;
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
};
export const walk = (d) =>
  readdirSync(d).flatMap((n) => {
    const f = path.join(d, n);
    return statSync(f).isDirectory() ? walk(f) : [f];
  });
export const srcHash = () =>
  hash(
    ...walk('src')
      .filter((f) => !/BangNhanVat/.test(f))
      .sort()
      .map((f) => readFileSync(f)),
  );
export const open = async (id, inputProps) => {
  const { bundle } = await import('@remotion/bundler'),
    { openBrowser, selectComposition } = await import('@remotion/renderer');
  const chromiumOptions = { gl: CFG.gl },
    browserExecutable = CHROME;
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
  const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions });
  return {
    composition,
    serveUrl,
    puppeteerInstance: browser,
    browserExecutable,
    chromiumOptions,
    inputProps,
    timeoutInMilliseconds: 120000,
    logLevel: 'error',
  };
};
export const pool = async (list, n, f) => {
  const q = [...list.entries()],
    out = [];
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (q.length) {
        const [i, x] = q.shift();
        out[i] = await f(x, i);
      }
    }),
  );
  return out;
};
/** đọc các danh mục (cảnh, đạo cụ, động tác...) thẳng từ engine để kiểm tra kịch bản */
export const catalog = async () => {
  const { build } = await import('esbuild');
  mkdirSync('.tmp', { recursive: true });
  const f = path.resolve('.tmp', `cat${process.pid}.mjs`);
  await build({
    stdin: {
      contents: `export {CAST} from './src/engine/cast'; export {ACTIONS} from './src/engine/character'; export {PROPS} from './src/engine/props'; export {SETS} from './src/engine/sets'; export {TROI} from './src/engine/world'; export {uiTypes, iconNames} from './src/ui/parts';`,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: f,
    logLevel: 'error',
    jsx: 'automatic',
    external: ['react', 'react-dom', 'remotion', 'react/jsx-runtime'],
  });
  return import('file:///' + f.replace(/\\/g, '/'));
};
