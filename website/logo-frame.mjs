// Brackets are part of the logo picture, so they look the same at every size (Dec 29, 2026).
// Broker line under every logo except the top bar and the $900 price card. Style only; safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FILES = ['logo-bracket-dark.png', 'logo-bracket-light.png'];
const TOP = ['.site-header .brand img', 'img.brand-a-logo', '.lc-brand img'];
const CARD = ['img.flatfee-a-logo'];
const FULL = ['img.sold-a-logo', 'img.contact-a-logo', 'img.footer-a-logo'];
const sel = (list, tail = '') => list.map(s => `html body ${s}${tail}`).join(',');
const size = (list, w) => `${sel(list)}{width:${w}px!important;max-width:86vw!important;height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:1591/442!important;object-fit:contain!important;padding:0!important;margin-left:auto!important;margin-right:auto!important}
${sel(list, ' + .lic-line')}{display:block;position:relative;width:${w}px;max-width:86vw;margin:-4px auto 0!important;padding:0!important;font-size:13px!important;line-height:1.3!important;text-align:center!important}`;
const all = [...TOP, ...CARD, ...FULL];

export const STYLE = `<style id="logo-frame">
${all.map(s => `html body ${s}[src$="logo-wordmark.png"]`).join(',')}{content:url(/assets/logo-bracket-light.png)}
${all.map(s => `html body ${s}[src$="logo-wordmark-dark.png"]`).join(',')}{content:url(/assets/logo-bracket-dark.png)}
${size(TOP, 210)}
${size(CARD, 250)}
${size(FULL, 290)}
html body .site-header .brand{padding:8px 0 6px!important;height:auto!important}
html body img.sold-a-logo + span.lic-line.lic-line{margin-top:-10px!important}
html body img.footer-a-logo + span.lic-line.lic-line{margin:-4px auto 0!important;opacity:.8}
html body .site-footer .footer-brand{display:block!important;width:100%!important;text-align:center!important}
${sel(FULL, ' + .lic-line::after')}{content:"Licensed Florida Mobile Home Broker";display:block;margin-top:8px;font-size:14px;letter-spacing:.02em;text-transform:none}
/* Dec 29: deep green instead of gold on the light sections */
html body #main .cs p.cs-prop span.cs-next.cs-next{color:#183F32!important}
html body #main img.sold-a-logo + span.lic-line.lic-line,html body #main img.contact-a-logo + span.lic-line.lic-line{color:#183F32!important;opacity:1!important;font-size:15px!important}
html body #main img.sold-a-logo + span.lic-line.lic-line::after,html body #main img.contact-a-logo + span.lic-line.lic-line::after{color:#183F32!important;font-size:16px}
</style>
`;

export function addLogoFrame(html) {
  const out = html.replace(/<style id="logo-frame">[\s\S]*?<\/style>\n?/, '');
  return out.includes('</head>') ? out.replace('</head>', () => STYLE + '</head>') : out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  for (const f of FILES) fs.copyFileSync(path.join(HERE, 'logo-frame', f), path.join(dir, 'assets', f));
  let n = 0;
  for (const f of fs.readdirSync(dir, { recursive: true }).filter(f => String(f).endsWith('.html'))) {
    const p = path.join(dir, String(f));
    fs.writeFileSync(p, addLogoFrame(fs.readFileSync(p, 'utf8')));
    n++;
  }
  console.log(`Bracket logo on ${n} page(s).`);
}
