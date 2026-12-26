// npm run cai-dat   cài thư viện Node, tạo .venv và cài giọng đọc VieNeu-TTS, rồi kiểm tra máy. Chạy lại được, phần đã có sẽ bỏ qua.
// File này chỉ dùng thư viện có sẵn của Node, vì chạy trước khi có node_modules.
import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { die, PY, ROOT } from './lib.mjs';
const win = process.platform === 'win32',
  chay = (exe, a, o = {}) => spawnSync(exe, a, { stdio: 'inherit', cwd: ROOT, ...o }).status === 0;
if (!existsSync('node_modules/remotion')) {
  console.log('\n=== Thư viện Node ===');
  if (!chay('npm ci', [], { shell: true })) die('npm ci không chạy được, xem lỗi phía trên');
}
let py = PY;
if (!py) {
  console.log('\n=== Python ===');
  // các phiên bản ghim trong giong-requirements.txt cần Python 3.12 hoặc 3.13
  const thu = [...(win ? [['py', '-3.12'], ['py', '-3.13']] : [['python3.12'], ['python3.13']]), ['python3'], ['python']];
  const c = thu.find(([e, ...a]) => {
    const r = spawnSync(e, [...a, '-c', 'import sys; print(sys.version_info[1] if sys.version_info[0] == 3 else 0)']);
    const v = +(r.stdout ?? '').toString();
    return r.status === 0 && v >= 12 && v <= 13;
  });
  if (!c) die('Chưa có Python 3.12 hoặc 3.13. Cài ở https://www.python.org/downloads (Windows: winget install Python.Python.3.12), rồi chạy lại lệnh này');
  if (!chay(c[0], [...c.slice(1), '-m', 'venv', '.venv'])) die('Không tạo được .venv');
  py = win ? '.venv\\Scripts\\python.exe' : '.venv/bin/python';
}
if (py.includes('.venv') && !PY?.includes('VieNeu-TTS') && spawnSync(py, ['-c', 'import vieneu'], { cwd: ROOT }).status !== 0) {
  console.log('\n=== Giọng đọc VieNeu-TTS ===');
  if (!chay(py, ['-m', 'pip', 'install', '--disable-pip-version-check', '-r', 'scripts/giong-requirements.txt'])) die('Không cài được VieNeu-TTS, xem lỗi phía trên');
}
console.log('\n=== Kiểm tra máy ===');
const ok = chay(process.execPath, ['scripts/kiem-tra.mjs']);
console.log(ok ? '\nXong. Làm thử: npm run lam -- hieu-ung-nha-kinh --nhap\n(lần đầu sẽ tải mô hình giọng khoảng 1 GB)' : '\nSửa các dòng LỖI ở trên rồi chạy lại.');
process.exit(ok ? 0 : 1);
