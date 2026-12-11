// "Homes for Sale" cards (approved by Shane Dec 11, 2026 from the mockup).
// Runs on the freshly copied LIVE site (after life-changes.mjs): adds the section right before
// "Why I built this" on the homepage, with three cards: 916 E. Norman ($84,000), 219 Littler
// ($159,000, two-car garage) and 725 Sutton (Sold, red pill). Photos are shown whole, not cropped.
// Stops (no deploy) if the homepage isn't as expected. Safe to re-run.
// Undo: Netlify > Deploys > pick the previous deploy > "Publish deploy".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const HOME_MARK = 'id="homes-listed"';
export const PHOTOS = ['916-e-norman.jpg', '219-littler.jpg', '725-sutton-sold.jpg'];
export const WHY = '<section aria-labelledby="story-title" class="neighbor story why" id="why">';

export const CARDS = [
  { photo: '916-e-norman.jpg', w: 1200, h: 900, alt: '916 E. Norman St. in Water Oak', price: '$84,000', addr: '916 E. Norman St.', facts: ['3 bed · 2.5 bath · 1,568 sq ft'] },
  { photo: '219-littler.jpg', w: 1200, h: 900, alt: '219 Littler Ln. in Water Oak', price: '$159,000', addr: '219 Littler Ln.', facts: ['2 bed · 2 bath · 1,456 sq ft'], tag: 'Two-car garage' },
  { photo: '725-sutton-sold.jpg', w: 900, h: 1200, alt: 'Living room at 725 Sutton St. in Water Oak', sold: true, price: 'SOLD', addr: '725 Sutton Street',
    facts: ['From listed to pending in just <b>63 days</b>.', '<b>$0</b> spent on advertising.'] },
];

export function homeSection() {
  const cards = CARDS.map(c => `<div class="hl-card"><div class="hl-photo"><img src="/assets/${c.photo}" alt="${c.alt}" loading="lazy" width="${c.w}" height="${c.h}">${c.sold ? '<span class="hl-sold">Sold</span>' : ''}</div><div class="hl-body">
<p class="hl-price${c.sold ? ' hl-price-sold' : ''}">${c.price}</p><p class="hl-addr">${c.addr}</p>${c.facts.map(f => `<p class="hl-facts">${f}</p>`).join('')}${c.tag ? `<span class="hl-tag">${c.tag}</span>` : ''}</div></div>`).join('\n');
  return `<section ${HOME_MARK} class="hl" aria-labelledby="hl-title">
<style>
.hl{position:relative;z-index:2;background:#F6F1E7;color:#23211D;padding:84px 22px 96px;text-align:center}
.hl h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(44px,5vw,58px);line-height:1.1;color:#1C1B18;margin:0 0 48px;text-shadow:none}
.hl-grid{display:flex;gap:40px;justify-content:center;align-items:flex-start;flex-wrap:wrap;max-width:1240px;margin:0 auto}
.hl-card{width:360px;max-width:100%;background:#FBF8F2;border:2px solid rgba(122,92,34,.28);border-radius:6px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.08)}
.hl-photo{position:relative}
.hl-photo img{display:block;width:100%;height:auto}
.hl-sold{position:absolute;top:18px;left:18px;background:#C62828;color:#fff;font:600 20px/1 Lexend,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;padding:9px 22px;border-radius:999px;box-shadow:0 3px 10px rgba(0,0,0,.25)}
.hl-body{padding:30px 24px 36px}
.hl p{margin:0;text-shadow:none}
.hl .hl-price{font-family:"Cormorant Garamond",Georgia,serif;font-size:50px;line-height:1.15;color:#1C1B18}
.hl .hl-price-sold{letter-spacing:.12em}
.hl .hl-addr{font-family:"Libre Caslon Text",Georgia,serif;font-size:26px;line-height:1.3;margin:6px 0 14px;color:#23211D}
.hl .hl-facts{font-family:"Libre Caslon Text",Georgia,serif;font-size:20px;line-height:1.5;color:#57514A}
.hl-tag{display:inline-block;margin-top:14px;font:600 16px/1.2 Lexend,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#7A5C22;border-top:1px solid #C2A06A;border-bottom:1px solid #C2A06A;padding:6px 12px}
@media (max-width:700px){.hl{padding:60px 16px 72px}.hl-grid{gap:56px}}
</style>
<h2 id="hl-title">Homes for Sale</h2>
<div class="hl-grid">
${cards}
</div>
</section>
`;
}

export function addHomeSection(html) {
  let out = html;
  const start = out.indexOf(`<section ${HOME_MARK}`);
  if (start !== -1) {
    const end = out.indexOf('</section>', start) + '</section>\n'.length;
    out = out.slice(0, start) + out.slice(end);
  }
  const n = out.split(WHY).length - 1;
  if (n !== 1) throw new Error(`homepage: expected "Why I built this" once, found ${n}`);
  out = out.replace(WHY, homeSection() + WHY);
  return { html: out, changed: out !== html };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  for (const f of PHOTOS) fs.copyFileSync(path.join(HERE, 'home-listings', f), path.join(dir, 'assets', f));
  const home = path.join(dir, 'index.html');
  const r = addHomeSection(fs.readFileSync(home, 'utf8'));
  fs.writeFileSync(home, r.html);
  console.log('Homes for Sale cards' + (r.changed ? ' added' : ' already there') + ' before "Why I built this".');
}
