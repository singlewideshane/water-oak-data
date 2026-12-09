// "When Life Changes" (approved by Shane Dec 9, 2026).
// Runs on the freshly copied LIVE site (after site-updates.mjs):
//  1) adds three pages: inherited homes, estate sales & cleanouts, moving into your next chapter
//  2) adds the "When Life Changes" feature to the homepage, just above the closing "Call me." section
//  3) adds the photos, and lists the new pages in sitemap.xml / robots.txt for Google
// Every word on the new pages is Shane's approved wording (see test/life-changes.test.mjs).
// Stops (no deploy) if the homepage isn't as expected. Safe to re-run.
// Undo: Netlify > Deploys > pick the previous deploy > "Publish deploy".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ORIGIN = 'https://singlewideshane.com';
const PHONE = '(808) 631-9258';
const TEL = 'tel:+18086319258';
const LIC = 'Lic. #BH/1155083/1';
export const PHOTOS = ['water-oak-home.jpg', 'water-oak-sunset-swing.jpg'];
const LIVE_PHOTOS = ['water-oak-oak-path.jpg', 'logo-wordmark-dark.png', 'logo-wordmark.png'];
export const HOME_MARK = 'id="life-changes"';

export const PAGES = [
  {
    slug: 'inherited-home-water-oak',
    card: 'Inherited a Home?',
    cardLine: 'I help families navigate the process of selling an inherited home.',
    title: 'Sell an Inherited Mobile Home in Water Oak, Lady Lake FL | SingleWideShane',
    description: 'Inherited a manufactured home in Water Oak Country Club Estates, Lady Lake FL? Licensed mobile home broker who lives in Water Oak. Sell from out of state.',
    h1: 'Inherited a Home in Water Oak?',
    hook: 'You don’t need to fly down to sell it.',
    body: [
      'If you’ve inherited a home here and live out of state, you don’t need to fly down to sell it. I live in Water Oak, and I can be your person on the ground.',
      'I’ll help you figure out who can sign and what paperwork the title transfer needs. Some inherited homes can move to the family without probate court. When an estate does need an attorney, I work alongside yours.',
      'From there, I handle the keys, photos, listing, showings and buyers. You sign from wherever you are.',
      'Lot rent keeps coming due every month the home sits. Let’s get it moving.',
    ],
    reassure: 'No obligation. Just a conversation.',
    hero: 'water-oak-home.jpg', heroAlt: 'A manufactured home on a shaded street',
    small: [['water-oak-sunset-swing.jpg', 'Swing by the lake at sunset in Water Oak'], ['water-oak-oak-path.jpg', 'Oak-lined path in Water Oak']],
  },
  {
    slug: 'estate-sales-cleanouts-water-oak',
    card: 'Estate Sales & Cleanouts',
    cardLine: 'Coordinating the sale of belongings and preparing the home for market.',
    title: 'Estate Sales & Cleanouts in Water Oak, Lady Lake FL | SingleWideShane',
    description: 'Estate sale and cleanout coordination for Water Oak Country Club Estates homes in Lady Lake FL, from a licensed mobile home broker who lives in Water Oak.',
    h1: 'Estate Sales & Cleanouts',
    body: [
      'A home full of a lifetime of belongings is a lot to sort out, especially from far away. I’ll coordinate the sale of the furniture and belongings, the cleanout, and getting the home ready for photos, so the family doesn’t have to do it alone.',
    ],
    hero: 'water-oak-oak-path.jpg', heroAlt: 'Oak-lined path in Water Oak',
    small: [['water-oak-home.jpg', 'A manufactured home on a shaded street'], ['water-oak-sunset-swing.jpg', 'Swing by the lake at sunset in Water Oak']],
  },
  {
    slug: 'moving-next-chapter-water-oak',
    card: 'Moving Into Your Next Chapter',
    cardLine: 'Helping residents transition into assisted living or move closer to family.',
    title: 'Selling Your Water Oak Home Before a Move | SingleWideShane',
    description: 'Moving to assisted living or closer to family? Sell your Water Oak Country Club Estates home in Lady Lake FL with a licensed mobile home broker who lives here.',
    h1: 'Moving Into Your Next Chapter',
    body: [
      'Moving to assisted living or closer to family is a big step. I’ll handle selling your Water Oak home so you can focus on the move. I work on your timeline, and I come to you.',
    ],
    hero: 'water-oak-sunset-swing.jpg', heroAlt: 'Swing by the lake at sunset in Water Oak',
    small: [['water-oak-oak-path.jpg', 'Oak-lined path in Water Oak'], ['water-oak-home.jpg', 'A manufactured home on a shaded street']],
  },
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CSS = `
:root{--ivory:#F6F1E7;--paper:#FBF8F2;--ink:#2A2A28;--soft:#55524B;--gold:#C9A869;--emerald:#183F32;
--glass:linear-gradient(180deg,rgba(255,255,255,.62) 0%,rgba(255,255,255,.22) 44%,rgba(255,255,255,0) 50%),radial-gradient(120% 70% at 50% 118%,rgba(130,235,190,.55),rgba(130,235,190,0) 60%),linear-gradient(180deg,#3d9a78 0%,#1f5a48 50%,#0f3328 100%)}
*{box-sizing:border-box}
html,body{margin:0;background:var(--paper);color:var(--ink)}
body{font-family:"Libre Caslon Text",Georgia,serif;font-size:20px;line-height:1.7;-webkit-font-smoothing:antialiased}
img{max-width:100%;height:auto;display:block}
.lc-header{background:var(--paper);border-bottom:1px solid rgba(201,168,105,.45)}
.lc-header .in{max-width:1180px;margin:0 auto;padding:14px 22px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.lc-brand{display:flex;flex-direction:column;align-items:flex-start;text-decoration:none;color:var(--ink)}
.lc-brand img{width:190px}
.lc-brand .lic-line{font-family:"Lexend",Arial,sans-serif;font-size:12px;letter-spacing:.08em;color:var(--soft);margin-top:2px}
.lc-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:15px 28px;background:var(--glass),var(--emerald);color:#fff;border:1px solid var(--gold);border-radius:3px;font-family:"Lexend",Arial,sans-serif;font-weight:500;font-size:17px;letter-spacing:.06em;text-decoration:none;text-shadow:0 1px 0 rgba(0,0,0,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -3px 6px rgba(0,0,0,.35),0 2px 3px rgba(10,30,22,.3),0 14px 30px -8px rgba(10,30,22,.65);transition:transform .2s,filter .2s}
.lc-btn:hover,.lc-btn:focus-visible{transform:translateY(-1px);filter:brightness(1.07)}
.lc-header .lc-btn{min-height:46px;padding:11px 18px;font-size:15px}
.lc-article{max-width:1180px;margin:0 auto;padding:48px 22px 24px}
.lc-hero img{width:100%;aspect-ratio:16/9;object-fit:cover}
.lc-copy{max-width:720px;margin:56px auto 0}
.lc-kicker{font-family:"Lexend",Arial,sans-serif;font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#8B7340;margin:0 0 14px}
.lc-copy h1{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(44px,7vw,76px);line-height:1.04;margin:0 0 18px;color:var(--emerald)}
.lc-hook{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:clamp(30px,4.4vw,42px);line-height:1.2;margin:0 0 34px;color:var(--ink);border-bottom:1px solid var(--gold);padding-bottom:28px}
.lc-copy p{margin:0 0 24px}
.lc-small{display:grid;grid-template-columns:1fr 1fr;gap:28px;max-width:1000px;margin:64px auto 0}
.lc-small img{width:100%;aspect-ratio:4/3;object-fit:cover}
.lc-cta{text-align:center;max-width:720px;margin:64px auto 0;padding:44px 0 8px;border-top:1px solid var(--gold)}
.lc-reassure{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:28px;margin:0 0 20px}
.lc-sign{margin:22px 0 0;font-size:18px;color:var(--soft)}
.lc-back{text-align:center;margin:40px 0 0}
.lc-back a{color:var(--emerald);font-family:"Lexend",Arial,sans-serif;font-size:15px;letter-spacing:.12em;text-transform:uppercase}
.lc-footer{border-top:1px solid rgba(201,168,105,.45);margin-top:64px;padding:28px 22px 40px;text-align:center;font-size:15px;line-height:1.6;color:var(--soft)}
.lc-footer p{max-width:820px;margin:0 auto 10px}
@media (max-width:640px){body{font-size:19px}.lc-header .in{padding:10px 16px}.lc-brand img{width:150px}.lc-header .lc-btn{padding:10px 12px;font-size:14px;letter-spacing:.02em}.lc-article{padding:20px 16px 16px}.lc-copy{margin-top:36px}.lc-small{grid-template-columns:1fr;gap:18px;margin-top:44px}}
`;

function schema(p) {
  const url = `${ORIGIN}/${p.slug}/`;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent', '@id': `${ORIGIN}/#broker`, name: 'SingleWideShane', url: `${ORIGIN}/`,
        telephone: '+1-808-631-9258', email: 'shane@singlewideshane.com', logo: `${ORIGIN}/assets/singlewideshane-logo.png`,
        description: `Licensed Florida mobile home broker (${LIC}) who lives in Water Oak Country Club Estates, Lady Lake, Florida.`,
        founder: { '@type': 'Person', name: 'Shane Fuller', jobTitle: 'Licensed Mobile Home Broker' },
        areaServed: [{ '@type': 'Place', name: 'Water Oak Country Club Estates' }, { '@type': 'City', name: 'Lady Lake, Florida' }],
      },
      { '@type': 'Service', name: p.h1, serviceType: p.card, description: p.description, url, provider: { '@id': `${ORIGIN}/#broker` }, areaServed: { '@type': 'Place', name: 'Water Oak Country Club Estates, Lady Lake, FL' } },
      { '@type': 'WebPage', '@id': url, url, name: p.title, description: p.description },
    ],
  }, null, 1);
}

export function renderPage(p) {
  const url = `${ORIGIN}/${p.slug}/`;
  const ogImg = `${ORIGIN}/assets/${p.hero}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-D3LJPYPN20"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-D3LJPYPN20');
</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}">
<link href="/assets/sws-mark.svg" rel="icon" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Lexend:wght@400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">
${schema(p)}
</script>
<style>${CSS}</style>
</head>
<body>
<header class="lc-header"><div class="in">
<a class="lc-brand" href="/" aria-label="SingleWideShane home"><img src="/assets/logo-wordmark-dark.png" alt="SingleWideShane" width="1229" height="368"><span class="lic-line">${LIC}</span></a>
<a class="lc-btn" href="${TEL}">Call or text Shane</a>
</div></header>
<main class="lc-article">
<figure class="lc-hero" style="margin:0"><img src="/assets/${p.hero}" alt="${esc(p.heroAlt)}" width="1600" height="900" fetchpriority="high"></figure>
<article class="lc-copy">
<h1>${esc(p.h1)}</h1>
${p.hook ? `<p class="lc-hook">${esc(p.hook)}</p>\n` : ''}${p.body.map(t => `<p>${esc(t)}</p>`).join('\n')}
</article>
<div class="lc-small">
${p.small.map(([f, a]) => `<img src="/assets/${f}" alt="${esc(a)}" loading="lazy" width="1600" height="1200">`).join('\n')}
</div>
<div class="lc-cta">
${p.reassure ? `<p class="lc-reassure">${esc(p.reassure)}</p>\n` : ''}<a class="lc-btn" href="${TEL}">Call or text ${PHONE}</a>
<p class="lc-sign">Shane · I live in Water Oak</p>
</div>
<p class="lc-back"><a href="/">&larr; Back to Home</a></p>
</main>
<footer class="lc-footer">
<p>© 2026 SingleWideShane.com</p>
<p>SingleWideShane is independent and is not affiliated with, endorsed by, or acting on behalf of Sun Communities, Water Oak Country Club Estates, or its sales office. Information on this site is general guidance only.</p>
</footer>
</body>
</html>
`;
}

export function homeSection() {
  const cards = PAGES.map(p => `<a class="lcx-card" href="/${p.slug}/"><h3>${esc(p.card)}</h3><p>${esc(p.cardLine)}</p><span class="lcx-arrow" aria-hidden="true">&rarr;</span></a>`).join('\n');
  return `<section ${HOME_MARK} class="lcx" aria-labelledby="lcx-title">
<style>
.lcx{background:#FBF8F2;padding:88px 22px;border-top:1px solid rgba(201,168,105,.45)}
.lcx-in{max-width:1180px;margin:0 auto}
.lcx-photo{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;object-position:50% 80%;display:block}
.lcx-head{max-width:760px;margin:48px auto 0;text-align:center}
.lcx-head h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(44px,6.5vw,72px);line-height:1.05;color:#183F32;margin:0 0 16px}
.lcx-head p{font-family:"Libre Caslon Text",Georgia,serif;font-size:21px;line-height:1.6;color:#2A2A28;margin:0}
.lcx-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:56px}
.lcx-card{display:block;position:relative;text-decoration:none;color:#2A2A28;background:#fff;border-top:2px solid #C9A869;padding:30px 28px 56px;transition:transform .2s,box-shadow .2s}
.lcx-card:hover,.lcx-card:focus-visible{transform:translateY(-2px);box-shadow:0 14px 30px -18px rgba(24,63,50,.45)}
.lcx-card h3{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;font-size:32px;line-height:1.12;color:#183F32;margin:0 0 12px}
.lcx-card p{font-family:"Libre Caslon Text",Georgia,serif;font-size:19px;line-height:1.6;margin:0}
.lcx-arrow{position:absolute;left:28px;bottom:18px;font-size:26px;color:#8B7340}
@media (max-width:860px){.lcx{padding:56px 16px}.lcx-photo{aspect-ratio:4/3}.lcx-cards{grid-template-columns:1fr;gap:18px;margin-top:40px}}
</style>
<div class="lcx-in">
<img class="lcx-photo" src="/assets/water-oak-sunset-swing.jpg" alt="Swing by the lake at sunset in Water Oak" loading="lazy" width="1448" height="990">
<div class="lcx-head">
<h2 id="lcx-title">When Life Changes.</h2>
<p>Whatever brings you to the decision to sell, I’m right here in Water Oak.</p>
</div>
<div class="lcx-cards">
${cards}
</div>
</div>
</section>
`;
}

// Dec 9, 2026: the section sits right before "Shane's Water Oak Weekly", higher up the homepage.
const WEEKLY = '<section class="section extras" aria-label="Realtors welcome">';

export function addHomeSection(html) {
  let out = html;
  const start = out.indexOf(`<section ${HOME_MARK}`);
  if (start !== -1) {
    const end = out.indexOf('</section>', start) + '</section>\n'.length;
    let cut = end;
    if (out.slice(cut, cut + 2) === '  ') cut += 2;
    out = out.slice(0, start) + out.slice(cut);
  }
  const n = out.split(WEEKLY).length - 1;
  if (n !== 1) throw new Error(`homepage: expected the Water Oak Weekly section once, found ${n}`);
  out = out.replace(WEEKLY, homeSection() + '  ' + WEEKLY);
  return { html: out, changed: out !== html };
}

export function updateSitemap(xml, urls) {
  let out = xml;
  const add = urls.filter(u => !out.includes(`<loc>${u}</loc>`));
  if (!add.length) return out;
  if (!out.includes('</urlset>')) throw new Error('sitemap.xml has no </urlset>');
  return out.replace('</urlset>', add.map(u => `  <url><loc>${u}</loc></url>\n`).join('') + '</urlset>');
}

function listPages(dir) {
  const urls = [];
  const walk = (d, rel) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    if (e.isDirectory()) return walk(path.join(d, e.name), rel + e.name + '/');
    if (e.name === 'index.html') urls.push(`${ORIGIN}/${rel}`);
  });
  walk(dir, '');
  return urls.filter(u => !/\/(previous|assets|data)\//.test(u));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  for (const f of LIVE_PHOTOS) if (!fs.existsSync(path.join(dir, 'assets', f))) throw new Error(`live site is missing assets/${f}`);
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  for (const f of PHOTOS) fs.copyFileSync(path.join(HERE, 'life-changes', f), path.join(dir, 'assets', f));
  for (const p of PAGES) {
    fs.mkdirSync(path.join(dir, p.slug), { recursive: true });
    fs.writeFileSync(path.join(dir, p.slug, 'index.html'), renderPage(p));
  }
  const home = path.join(dir, 'index.html');
  const r = addHomeSection(fs.readFileSync(home, 'utf8'));
  fs.writeFileSync(home, r.html);
  const newUrls = PAGES.map(p => `${ORIGIN}/${p.slug}/`);
  const sm = path.join(dir, 'sitemap.xml');
  if (fs.existsSync(sm)) fs.writeFileSync(sm, updateSitemap(fs.readFileSync(sm, 'utf8'), newUrls));
  else fs.writeFileSync(sm, updateSitemap('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n', [...new Set([...listPages(dir), ...newUrls])]));
  const rb = path.join(dir, 'robots.txt');
  const line = `Sitemap: ${ORIGIN}/sitemap.xml`;
  if (!fs.existsSync(rb)) fs.writeFileSync(rb, `User-agent: *\nAllow: /\n\n${line}\n`);
  else if (!fs.readFileSync(rb, 'utf8').includes(line)) fs.appendFileSync(rb, `\n${line}\n`);
  console.log('When Life Changes: 3 pages, homepage feature' + (r.changed ? ' added' : ' already there') + ', sitemap + robots updated.');
}
