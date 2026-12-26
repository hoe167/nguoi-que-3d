import { mkdirSync } from 'fs';
import { renderStill } from '@remotion/renderer';
import { open } from './lib.mjs';
mkdirSync('tai-lieu', { recursive: true });
const o = await open('BangNhanVat', {});
await renderStill({ ...o, output: 'tai-lieu/bang-nhan-vat.png', imageFormat: 'png' });
await o.puppeteerInstance.close({ silent: true });
console.log('tai-lieu/bang-nhan-vat.png');
process.exit(0);
