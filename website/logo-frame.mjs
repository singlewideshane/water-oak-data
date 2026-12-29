// Brackets and "Licensed Florida Mobile Home Broker" on every logo except the $900 price card; the top bar gets brackets only (approved by Shane Dec 29, 2026).
// Style only: adds one <style> to each page. Safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LOGOS = ['sold-a-logo', 'contact-a-logo', 'footer-a-logo'];
const each = tail => LOGOS.map(c => `html body img.${c}${tail}`).join(',');
const bar = 'linear-gradient(#3F9C8A,#3F9C8A)';
// Placed like his flyer: room beside the letters, top arms level with "singlewide", bottom arms level with the license number.
const W = 'min(340px,86vw)';
const up = (x, y) => `${x} ${y}`;
export const STYLE = `<style id="logo-frame">
${each('')}{box-sizing:border-box!important;width:${W}!important;height:auto!important;max-width:100%!important;padding:0 36px 18px!important;margin-left:auto!important;margin-right:auto!important;background-repeat:no-repeat!important;background-image:${Array(6).fill(bar).join(',')}!important;background-size:3px 84%,3px 84%,34px 3px,34px 3px,34px 3px,34px 3px!important;background-position:${[up('left','bottom'), up('right','bottom'), up('left','16%'), up('right','16%'), up('left','bottom'), up('right','bottom')].join(',')}!important}
${each(' + .lic-line')}{display:block;position:relative;width:${W};max-width:100%;margin:-11px auto 0!important;text-align:center!important}
html body .site-header .brand img,html body img.brand-a-logo,html body .lc-brand img{box-sizing:border-box!important;width:210px!important;height:auto!important;padding:0 22px 11px!important;background-repeat:no-repeat!important;background-image:${Array(6).fill(bar).join(',')}!important;background-size:2px 84%,2px 84%,20px 2px,20px 2px,20px 2px,20px 2px!important;background-position:left bottom,right bottom,left 16%,right 16%,left bottom,right bottom!important}
html body .site-header .brand .lic-line,html body img.brand-a-logo + .lic-line,html body .lc-brand .lic-line{display:block;position:relative;width:210px;margin:-8px 0 0!important;text-align:center!important}
${each(' + .lic-line::after')}{content:"Licensed Florida Mobile Home Broker";display:block;margin-top:9px;font-size:14px;letter-spacing:.02em;text-transform:none}
</style>
`;

export function addLogoFrame(html) {
  const out = html.replace(/<style id="logo-frame">[\s\S]*?<\/style>\n?/, '');
  return out.includes('</head>') ? out.replace('</head>', () => STYLE + '</head>') : out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  let n = 0;
  for (const f of fs.readdirSync(dir, { recursive: true }).filter(f => String(f).endsWith('.html'))) {
    const p = path.join(dir, String(f));
    fs.writeFileSync(p, addLogoFrame(fs.readFileSync(p, 'utf8')));
    n++;
  }
  console.log(`Logo brackets and broker line styled on ${n} page(s).`);
}
