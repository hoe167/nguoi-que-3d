// Sinh tai-lieu/DANH-MUC.md từ chính engine, nên luôn khớp với code
import { catalog, json, save } from './lib.mjs';
const C = await catalog(),
  A = json('public/am-thanh/nguon.json'),
  t = (h, r) => `| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|\n${r.map((x) => `| ${x.join(' | ')} |`).join('\n')}\n`;
save(
  'tai-lieu/DANH-MUC.md',
  `# Danh mục dùng trong kịch bản

File này sinh tự động bằng \`npm run danh-muc\`. Hình minh hoạ nhân vật, cảm xúc và động tác: \`tai-lieu/bang-nhan-vat.png\`.

## Bối cảnh (\`canh\`)
${t(
  ['Mã', 'Là gì', 'Trời mặc định'],
  Object.entries(C.SETS).map(([k, v]) => [`\`${k}\``, v.mo, `\`${v.troi}\``]),
)}
## Kiểu trời (\`troi\`)
${Object.keys(C.TROI)
  .map((k) => `\`${k}\``)
  .join(', ')}

## Nhân vật (\`id\`)
${t(
  ['Mã', 'Tên', 'Cao (m)'],
  Object.entries(C.CAST).map(([k, v]) => [`\`${k}\``, v.ten, v.cao]),
)}
## Động tác (\`lam\`)
${t(
  ['Mã', 'Là gì'],
  Object.entries(C.ACTIONS).map(([k, v]) => [`\`${k}\``, v.mo]),
)}
## Cảm xúc (\`mat\`)
\`vui\` cười tít, \`cuoi\` mỉm cười, \`thuong\` bình thường, \`buon\`, \`so\` sợ, \`gian\` giận, \`nghi\` nghi ngờ, \`ngac\` ngạc nhiên, \`met\` mệt, \`ngu\` ngủ, \`thich\` thích thú

## Đạo cụ (\`loai\`)
${t(
  ['Mã', 'Là gì'],
  Object.entries(C.PROPS).map(([k, v]) => [`\`${k}\``, v.mo]),
)}
## Thẻ giao diện (\`ui\`)
${C.uiTypes.map((k) => `\`${k}\``).join(', ')}

Biểu tượng cho \`icon\`: ${C.iconNames.map((k) => `\`${k}\``).join(', ')}

## Âm thanh có sẵn
${t(
  ['Mã', 'Loại', 'Giây', 'Tác giả', 'Giấy phép'],
  A.map((a) => [`\`${a.ten}\``, a.loai, (+a.giay).toFixed(1), a.tac_gia, a.giay_phep]),
)}`,
);
console.log('tai-lieu/DANH-MUC.md');
process.exit(0);
