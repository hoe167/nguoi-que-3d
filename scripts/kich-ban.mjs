import { catalog, json } from './lib.mjs';
/** Kiểm tra kịch bản trước khi làm việc nặng. Trả về danh sách lỗi dễ hiểu. */
export const kiemKichBan = async (slug) => {
  const E = json(`tap/${slug}/kich-ban.json`),
    C = await catalog(),
    bad = [],
    has = (o, k, what, at) => {
      if (k !== undefined && !(k in o)) bad.push(`${at}: không có ${what} "${k}". Đang có: ${Object.keys(o).join(', ')}`);
    };
  const moods = Object.fromEntries('vui cuoi thuong buon so gian nghi ngac met ngu thich'.split(' ').map((m) => [m, 1])),
    modes = Object.fromEntries('trong luoi khoi mau sang khong_bong'.split(' ').map((m) => [m, 1])),
    ui = Object.fromEntries(C.uiTypes.map((u) => [u, 1]));
  const vals = (k) => (k === undefined ? [] : Array.isArray(k) ? k.map((q) => q[1]) : [k]);
  if (E.slug !== slug) bad.push(`"slug" phải trùng tên thư mục: ${slug}`);
  if (!Array.isArray(E.canh_quay) || !E.canh_quay.length) bad.push('Thiếu danh sách "canh_quay"');
  (E.canh_quay ?? []).forEach((s, i) => {
    const at = `Cảnh ${i + 1}`;
    if (!s.loi && !s.dai) bad.push(`${at}: cần "loi" (lời đọc) hoặc "dai" (số giây)`);
    if (s.loi && doc(s.loi).length > 240) bad.push(`${at}: lời đọc dài quá 240 ký tự, hãy tách thành hai cảnh`);
    has(C.SETS, s.canh, 'bối cảnh', at);
    vals(s.troi).forEach((v) => has(C.TROI, v, 'kiểu trời', at));
    (s.dung ?? []).forEach((d) => has(modes, d[1], 'chế độ dựng', at));
    (s.nguoi ?? []).forEach((a) => {
      has(C.CAST, a.id, 'nhân vật', at);
      vals(a.lam).forEach((v) => has(C.ACTIONS, v, 'động tác', at));
      vals(a.mat).forEach((v) => has(moods, v, 'cảm xúc', at));
    });
    (s.do_vat ?? []).forEach((o) => has(C.PROPS, o.loai, 'đạo cụ', at));
    (s.ui ?? []).forEach((u) => has(ui, u.loai, 'thẻ giao diện', at));
    if ((s.nguoi || s.do_vat) && !s.canh) bad.push(`${at}: có nhân vật hoặc đạo cụ nhưng thiếu "canh"`);
    const w = tu(s.loi ?? '').map((x) => x.key);
    JSON.stringify(s, (k, v) => {
      if (typeof v === 'string' && v.startsWith('@') && k !== 'loi') {
        if (moc(v, s.loi ?? '') === null) bad.push(`${at}: mốc "${v}" không có trong lời đọc`);
      }
      return v;
    });
    void w;
  });
  return { E, bad };
};
/** {hiện|đọc}: phụ đề hiện phần trước, giọng đọc phần sau */
export const doc = (s) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, '$2');
export const hien = (s) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, '$1');
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}°%₂-]/gu, '');
export const tu = (s) => {
  const out = [];
  for (const m of s.matchAll(/\{([^|}]*)\|([^}]*)\}([,.!?…:;"]*)|\S+/g)) {
    if (m[1] !== undefined) {
      const ws = m[1].split(/\s+/),
        n = m[2].split(/\s+/).length;
      ws.forEach((w, i) => out.push({ w: w + (i === ws.length - 1 ? m[3] : ''), n: n / ws.length, key: norm(w) }));
    } else {
      const num = m[0].match(/\d+/);
      out.push({ w: m[0], n: num ? Math.max(1, num[0].length * 1.4) : 1, key: norm(m[0]) });
    }
  }
  return out;
};
/** "@trái đất+0.3" -> [chỉ số từ, 0.3] */
export const moc = (v, loi) => {
  const m = v.match(/^@(.+?)(?:#(\d+))?([+-][\d.]+)?$/);
  if (!m) return null;
  const ws = tu(loi),
    q = m[1].split(/\s+/).map(norm).filter(Boolean);
  let k = +(m[2] ?? 1);
  if (m[1] === 'het') return [-1, +(m[3] ?? 0)];
  for (let i = 0; i + q.length <= ws.length; i++) if (q.every((x, j) => ws[i + j].key === x) && --k === 0) return [i, +(m[3] ?? 0)];
  return null;
};
