// Homepage redesign (approved by Shane Nov 28, 2026). Runs LAST on the freshly copied live site.
// 1) Replaces index.html with the new homepage (website/redesign/*), keeping the live page's
//    Google tag, verification, canonical, title, description and social tags.
// 2) Adds the two charts that used to be on the homepage (for sale vs. under contract, price range)
//    to the market report page, fed by the same weekly data.
// Keeps the real form names and fields, video player, PDF and contact links. Safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.join(HERE, 'redesign');
const read = f => fs.readFileSync(f, 'utf8');
export const MARK = 'href="redesign.css"';

function must(v, msg) { if (!v) throw new Error(`homepage redesign: ${msg}`); return v; }

export function buildHomepage(live, parts = {
  body: read(path.join(R, 'body.html')), scripts: read(path.join(R, 'scripts.html')), jsonld: read(path.join(R, 'jsonld.part')),
}) {
  const gi = must(live.indexOf('<!-- Google tag (gtag.js) -->') + 1, 'Google tag not found') - 1;
  const gj = live.indexOf('</script>', live.indexOf('<script>', gi)) + '</script>'.length;
  const gtag = live.slice(gi, gj);
  must(gtag.includes("gtag('config', 'G-D3LJPYPN20')"), 'Google tag id not found');
  const one = re => must(live.match(re), `missing ${re}`)[0];
  const og = [...live.matchAll(/<meta property="og:[^>]*>/g)].map(m => m[0]);
  must(og.length >= 4, 'social tags not found');
  return `<!doctype html>
<html lang="en">
<head>
${one(/<meta name="google-site-verification"[^>]*>/)}
${gtag}
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${one(/<link rel="canonical"[^>]*>/)}
  ${one(/<title>[^<]*<\/title>/)}
  ${one(/<meta name="description"[^>]*>/)}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet">
  <link rel="icon" href="assets/sws-mark.svg" type="image/svg+xml" />
  ${og.join('\n  ')}
  <link rel="preload" as="image" href="assets/hero-porch.webp" media="(min-width:761px)" />
  <link rel="preload" as="image" href="assets/hero-porch-mobile.webp" media="(max-width:760px)" />
  <link rel="stylesheet" ${MARK} />
${parts.jsonld}
</head>
${parts.body}${parts.scripts}</body>
</html>
`;
}

const SPLIT_MARK = 'id="split"';
export function addMarketCharts(m) {
  if (m.includes(SPLIT_MARK)) return { html: m, changed: false };
  const ANCHOR = '<div class="glass panel"><h2>Homes for sale by price</h2><ul class="bars" id="bars"></ul></div>';
  must(m.includes(ANCHOR), 'market page: price chart not found');
  const DRAW = "$('take').textContent=d.takeaway;";
  must(m.includes(DRAW), 'market page: chart drawing code not found');
  let out = m.replace(ANCHOR, ANCHOR + `
<div class="glass panel"><h2>For sale vs. under contract</h2><div class="split" ${SPLIT_MARK}></div><p class="split-leg" id="split-leg"></p></div>
<div class="glass panel"><h2 id="rng-title">Asking prices</h2><div class="rng" id="rng"><span class="rng-dot" id="rng-dot"></span></div><p class="rng-ends"><span id="rng-lo"></span><span id="rng-hi"></span></p><p class="rng-med" id="rng-med"></p></div>
<style>
.split{display:flex;height:20px;gap:3px;border-radius:999px;overflow:hidden;margin:14px 0 10px}
.split i{background:#866936}.split em{background:#D9D2C1}
.split-leg{margin:0}
.rng{position:relative;height:10px;border-radius:999px;background:linear-gradient(90deg,#D9D2C1,#866936);margin:18px 8px 8px}
.rng-dot{position:absolute;top:50%;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #263C31;transform:translate(-50%,-50%)}
.rng-ends{display:flex;justify-content:space-between;margin:0}
.rng-med{margin:8px 0 0}
</style>`);
  // Same numbers the homepage chart used: homes for sale (pending not counted in it) vs. under contract.
  out = out.replace(DRAW, DRAW + `
var fs_=d.total_for_sale,uc_=d.pending_or_under_contract;
$('split').innerHTML='<i style="flex:'+fs_+'"></i><em style="flex:'+uc_+'"></em>';
$('split-leg').textContent='Available '+fs_+' · Under contract '+uc_;
var lo_=d.price_range[0],hi_=d.price_range[1];
$('rng-title').textContent='Asking prices run from '+m(lo_)+' to '+m(hi_);
$('rng-dot').style.left=Math.round((d.median_ask-lo_)/((hi_-lo_)||1)*100)+'%';
$('rng-lo').textContent=m(lo_);$('rng-hi').textContent=m(hi_);
$('rng-med').textContent='Median asking price '+m(d.median_ask);`);
  return { html: out, changed: true };
}

// CLI: node website/homepage-redesign.mjs site
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  const home = path.join(dir, 'index.html');
  fs.writeFileSync(home, buildHomepage(read(home)));
  fs.copyFileSync(path.join(R, 'redesign.css'), path.join(dir, 'redesign.css'));
  for (const f of ['725-sutton-case.jpg', 'water-oak-aerial.jpg', 'interior-before.jpg', 'interior-after.jpg', 'logo-wordmark-dark.png',
    'singlewideshane-seller-checklist.pdf', 'selling-your-water-oak-home.mp4', 'videos/hawaii-to-water-oak.mp4', 'videos/fsbo-back-to-life.mp4',
    'videos/inherited-now-what.mp4', 'videos/listed-not-sold.mp4']) must(fs.existsSync(path.join(dir, 'assets', f)), `missing assets/${f}`);
  const mp = path.join(dir, 'water-oak-market', 'index.html');
  const mk = addMarketCharts(read(mp));
  if (mk.changed) fs.writeFileSync(mp, mk.html);
  console.log('New homepage in place.', mk.changed ? 'Market report charts added.' : 'Market report charts already there.');
}
