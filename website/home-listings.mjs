// "Homes for Sale" cards (approved by Shane Dec 11, 2026 from the mockup).
// Runs on the freshly copied LIVE site (after life-changes.mjs): adds the section right before
// "Why I built this" on the homepage, with four cards (118 E. Pine, $87,900, added Dec 26): 916 E. Norman ($84,000), 219 Littler
// ($165,000, two-car garage) and 725 Sutton (Sold, red pill). Photos are shown whole, not cropped.
// Stops (no deploy) if the homepage isn't as expected. Safe to re-run.
// Dec 13, 2026: specialist line above the heading and buyer lines added under the cards (Shane's wording), in the card fonts.
// Undo: Netlify > Deploys > pick the previous deploy > "Publish deploy".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const HOME_MARK = 'id="homes-listed"';
export const PHOTOS = ['916-e-norman-rooms.jpg', '219-littler.jpg', '118-e-pine.jpg', '725-sutton-sold.jpg'];
export const WHY = '<section aria-labelledby="story-title" class="neighbor story why" id="why">';

export const CARDS = [
  { photo: '916-e-norman-rooms.jpg', w: 1200, h: 900, alt: 'Kitchen, living room and Florida room at 916 E. Norman St.', price: '$84,000', addr: '916 E. Norman St.', facts: ['3 bed · 2.5 bath · 1,568 sq ft'], tag: 'Large floor plan',
    link: 'https://www.mystatemls.com/?tchreq=5MEA6PAF4M73KT5AXBIVC2KYIU&amp;mp' },
  { photo: '219-littler.jpg', w: 1200, h: 900, alt: '219 Littler Ln. in Water Oak', price: '$165,000', addr: '219 Littler Ln.', facts: ['2 bed · 2 bath · 1,456 sq ft'], tag: 'Two-car garage',
    link: 'https://www.mystatemls.com/?tchreq=5MEA6PAF4M73KT5AXFMVGYKVIM&amp;mp' },
  { photo: '118-e-pine.jpg', w: 1200, h: 900, alt: 'Lanai at 118 E. Pine Dr. in Water Oak', price: '$87,900', isNew: true, addr: '118 E. Pine Dr.', facts: ['2 bed · 2 bath · 1,092 sq ft'], tag: 'Open split floor plan',
    link: 'https://www.mystatemls.com/property/118-e-pine-dr-lady-lake-fl-32159/12113288/' },
  { photo: '725-sutton-sold.jpg', w: 900, h: 1200, alt: 'Living room at 725 Sutton St. in Water Oak', sold: true, price: 'SOLD', addr: '725 Sutton Street',
    facts: ['From listed to pending in just <b>63 days</b>.'] },
];

export function homeSection() {
  const cards = CARDS.map(c => `${c.link ? `<a class="hl-card hl-link" href="${c.link}" target="_blank" rel="noopener">` : '<div class="hl-card">'}<div class="hl-photo"><img src="/assets/${c.photo}" alt="${c.alt}" loading="lazy" width="${c.w}" height="${c.h}">${c.sold ? '<span class="hl-sold">Sold</span>' : ''}${c.isNew ? '<span class="hl-new">New Listing</span>' : ''}</div><div class="hl-body">
<p class="hl-price${c.sold ? ' hl-price-sold' : ''}">${c.price}</p><p class="hl-addr">${c.addr}</p>${c.facts.map(f => `<p class="hl-facts">${f}</p>`).join('')}${c.tag ? `<span class="hl-tag">${c.tag}</span>` : ''}</div>${c.link ? '</a>' : '</div>'}`).join('\n');
  return `<section ${HOME_MARK} class="hl" aria-labelledby="hl-title">
<style>
.hl{position:relative;z-index:2;background:#F6F1E7;color:#23211D;padding:84px 22px 96px;text-align:center}
.hl h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(44px,5vw,58px);line-height:1.1;color:#1C1B18;margin:0 0 48px;text-shadow:none}
.hl-grid{display:flex;gap:40px;justify-content:center;align-items:flex-start;flex-wrap:wrap;max-width:1240px;margin:0 auto}
.hl-card{width:360px;max-width:100%;background:#FBF8F2;border:2px solid rgba(122,92,34,.28);border-radius:6px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.08)}
.hl a.hl-link{display:block;color:inherit;text-decoration:none}
.hl .hl-card{border:0;border-radius:16px;position:relative;background:linear-gradient(180deg,#fffdf9,#f7f2e9);box-shadow:0 0 0 1px rgba(127,203,181,.7),0 0 22px 6px rgba(127,203,181,.6),0 24px 34px -12px rgba(20,40,32,.4)}
.hl .hl-card::after{content:"";position:absolute;inset:0;border-radius:16px;pointer-events:none;border:7px solid rgba(190,232,218,.45);box-shadow:inset 0 3px 3px rgba(255,255,255,.95),inset 0 -4px 7px rgba(20,70,55,.35),inset 0 0 0 1px rgba(255,255,255,.8),0 0 0 1px rgba(31,90,72,.35)}
.hl-photo{position:relative}
.hl-photo img{display:block;width:100%;height:auto}
.hl-sold,.hl-new{position:absolute;top:18px;left:18px;background:#C62828;color:#fff;font:600 20px/1 Lexend,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;padding:9px 22px;border-radius:999px;box-shadow:0 3px 10px rgba(0,0,0,.25)}
.hl .hl-new{transform:rotate(-10deg);background:rgba(31,90,72,.72);top:14px;left:14px;font-size:16px;padding:8px 16px;letter-spacing:.1em}
.hl-body{padding:30px 24px 36px}
.hl p{margin:0;text-shadow:none}
.hl .hl-price{font-family:"Cormorant Garamond",Georgia,serif;font-size:50px;line-height:1.15;color:#1C1B18}
.hl .hl-price-sold{letter-spacing:.12em}
.hl .hl-addr{font-family:"Libre Caslon Text",Georgia,serif;font-size:26px;line-height:1.3;margin:6px 0 14px;color:#23211D}
.hl .hl-facts{font-family:"Libre Caslon Text",Georgia,serif;font-size:20px;line-height:1.5;color:#57514A}
.hl-tag{display:inline-block;margin-top:14px;font:600 16px/1.2 Lexend,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#1F5A48;border-top:1px solid #1F5A48;border-bottom:1px solid #1F5A48;padding:6px 12px}
.hl-me{max-width:900px;margin:0 auto 64px;padding-bottom:52px;border-bottom:2px solid #C2A06A}
.hl .hl-me-q{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(40px,4.6vw,56px);line-height:1.12;color:#1C1B18;margin:0 0 10px}
.hl .hl-me-line{font-family:"Libre Caslon Text",Georgia,serif;font-size:26px;line-height:1.4;color:#23211D}
.hl-buy{max-width:900px;margin:72px auto 0;padding-top:52px;border-top:2px solid #C2A06A}
.hl .hl-buy-q{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(40px,4.6vw,56px);line-height:1.12;color:#1C1B18;margin:0 0 14px}
.hl .hl-buy-line{font-family:"Libre Caslon Text",Georgia,serif;font-size:24px;line-height:1.45;color:#23211D}
.hl .hl-buy-sub{font-family:"Libre Caslon Text",Georgia,serif;font-size:28px;line-height:1.35;color:#1C1B18;margin-top:6px}
.hl .hl-buy-small{font-family:"Libre Caslon Text",Georgia,serif;font-size:22px;line-height:1.5;color:#57514A;margin-top:10px}
.hl .hl-buy-cta{margin-top:26px}
.hl a.hl-call{display:inline-flex;align-items:center;gap:12px;min-height:60px;padding:16px 34px;color:#fff;text-decoration:none;border:1px solid #C9A869;border-radius:3px;font-family:"Lexend",Arial,sans-serif;font-weight:500;font-size:20px;letter-spacing:.04em;text-shadow:0 1px 0 rgba(0,0,0,.28);background:linear-gradient(180deg,rgba(255,255,255,.62) 0%,rgba(255,255,255,.22) 44%,rgba(255,255,255,0) 50%),radial-gradient(120% 70% at 50% 118%,rgba(130,235,190,.55),rgba(130,235,190,0) 60%),linear-gradient(180deg,#3d9a78 0%,#1f5a48 50%,#0f3328 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -3px 6px rgba(0,0,0,.35),0 2px 3px rgba(10,30,22,.3),0 14px 30px -8px rgba(10,30,22,.65)}
.hl a.hl-call .hl-call-num{padding-left:12px;border-left:1px solid rgba(255,255,255,.45);font-weight:600}
@media (hover:hover) and (pointer:fine){.hl a.hl-call{pointer-events:none;cursor:default}}
@media (max-width:700px){.hl{padding:60px 16px 72px}.hl-grid{gap:56px}.hl-buy{margin-top:60px;padding-top:40px}.hl-me{margin-bottom:48px;padding-bottom:40px}.hl .hl-me-line{font-size:22px}.hl .hl-buy-line{font-size:21px}.hl .hl-buy-sub{font-size:24px}.hl .hl-buy-small{font-size:19px}.hl a.hl-call{font-size:18px;padding:14px 22px;gap:10px}}
</style>
<div class="hl-me">
<p class="hl-me-q">I’m Shane Fuller, and Water Oak is the only neighborhood I work in.</p>
<p class="hl-me-line">It’s the neighborhood I call home.</p>
</div>
<h2 id="hl-title">Homes for Sale</h2>
<div class="hl-grid">
${cards}
</div>
<div class="hl-buy">
<p class="hl-buy-q">Haven’t found the right Water Oak home yet?</p>
<p class="hl-buy-cta"><a class="hl-call" href="tel:+18086319258" aria-label="Call Shane at (808) 631-9258"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg><span>Call Shane</span><span class="hl-call-num">(808) 631-9258</span></a></p>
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
