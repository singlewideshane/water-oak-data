// Builds the private homepage redesign preview from the copy of the live site.
// Input: preview/live-site (copy of the live site). Output: preview/redesign-site.
// Never deploys. Usage: node preview/build-redesign.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LIVE = path.join(HERE, 'live-site');
const OUT = path.join(HERE, 'redesign-site');
const R = path.join(HERE, 'redesign');
const read = f => fs.readFileSync(f, 'utf8');

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(LIVE, OUT, { recursive: true });

const live = read(path.join(LIVE, 'index.html'));
const between = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`not found: ${a}`); return s.slice(i, j + b.length); };
const gi = live.indexOf('<!-- Google tag (gtag.js) -->');
const gj = live.indexOf('</script>', live.indexOf('<script>', gi)) + '</script>'.length;
if (gi < 0 || gj < gi) throw new Error('Google tag not found');
const gtag = live.slice(gi, gj);
const verify = between(live, '<meta name="google-site-verification"', '/>');
const metaLine = re => { const m = live.match(re); if (!m) throw new Error('missing ' + re); return m[0]; };
const jsonld = read(path.join(R, 'jsonld.part'));

const head = `<!doctype html>
<html lang="en">
<head>
${verify}
${gtag}
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" /><!-- preview only -->
  ${metaLine(/<link rel="canonical"[^>]*>/)}
  ${metaLine(/<title>[^<]*<\/title>/)}
  ${metaLine(/<meta name="description"[^>]*>/)}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet">
  <link rel="icon" href="assets/sws-mark.svg" type="image/svg+xml" />
  ${[...live.matchAll(/<meta property="og:[^>]*>/g)].map(m => m[0]).join('\n  ')}
  <link rel="preload" as="image" href="assets/hero-porch.webp" media="(min-width:761px)" />
  <link rel="preload" as="image" href="assets/hero-porch-mobile.webp" media="(max-width:760px)" />
  <link rel="stylesheet" href="redesign.css" />
${jsonld}
</head>
`;
const html = head + read(path.join(R, 'body.html')) + read(path.join(R, 'scripts.html')) + '</body>\n</html>\n';
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.copyFileSync(path.join(R, 'redesign.css'), path.join(OUT, 'redesign.css'));

// Market report page: add the two homepage-only charts (for sale vs. under contract, price range)
// before they leave the homepage. Same live data file, same update date.
const mp = path.join(OUT, 'water-oak-market', 'index.html');
let m = read(mp);
const ANCHOR = '<div class="glass panel"><h2>Homes for sale by price</h2><ul class="bars" id="bars"></ul></div>';
if (!m.includes(ANCHOR)) throw new Error('market page: price chart not found');
m = m.replace(ANCHOR, ANCHOR + `
<div class="glass panel"><h2>For sale vs. under contract</h2><div class="split" id="split"></div><p class="split-leg" id="split-leg"></p></div>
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
const DRAW = "$('take').textContent=d.takeaway;";
if (!m.includes(DRAW)) throw new Error('market page: renderer not found');
m = m.replace(DRAW, DRAW + `
var fs_=d.total_for_sale,uc_=d.pending_or_under_contract,av_=fs_;
$('split').innerHTML='<i style="flex:'+av_+'"></i><em style="flex:'+uc_+'"></em>';
$('split-leg').textContent='Available '+av_+' · Under contract '+uc_;
var lo_=d.price_range[0],hi_=d.price_range[1];
$('rng-title').textContent='Asking prices run from '+m(lo_)+' to '+m(hi_);
$('rng-dot').style.left=Math.round((d.median_ask-lo_)/((hi_-lo_)||1)*100)+'%';
$('rng-lo').textContent=m(lo_);$('rng-hi').textContent=m(hi_);
$('rng-med').textContent='Median asking price '+m(d.median_ask);`);
fs.writeFileSync(mp, m);
console.log('Preview built in', OUT);
