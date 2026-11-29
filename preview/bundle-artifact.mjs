// Packs the redesign preview into a private Claude artifact bundle (preview/artifact).
// Rewrites site-root paths to relative ones, points pages that aren't part of the preview at the
// live site, swaps the PDF for its live link, stops every form from sending (preview only),
// and gives the market report this week's data inline (the artifact can't reach GitHub).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, 'redesign-site');
const OUT = path.join(HERE, 'artifact');
const LIVE = 'https://singlewideshane.com';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const data = fs.readFileSync(path.join(SRC, 'data', 'water-oak-market.json'), 'utf8');
const SHIM = `<script>/* preview only: no form is sent; market data is this week's copy */
(function(){var D=${data.trim()};var f=window.fetch;window.fetch=function(u,o){u=String(u);if(u.indexOf('water-oak-market.json')>-1)return Promise.resolve({ok:true,json:function(){return Promise.resolve(D)}});if(u.indexOf('/api/')>-1)return Promise.reject(new Error('preview'));return f.apply(this,arguments)};
document.addEventListener('submit',function(e){e.preventDefault();var f=e.target,n=f.querySelector('.pv-note');if(!n){n=document.createElement('p');n.className='pv-note';n.setAttribute('role','status');n.style.cssText='margin:10px 0 0;font-size:15px;font-weight:600;color:#866936';f.appendChild(n)}n.textContent='Preview only. Nothing was sent.'},true)})();</script>`;

const files = [];
function put(rel, content) { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); files.push(rel); }
function copy(rel) { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(SRC, rel), p); files.push(rel); }

// homepage
let h = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
h = h.replace(/(src|href)="\/assets\//g, '$1="assets/')
  .replace(/href="\/water-oak-market\/"/g, 'href="water-oak-market/index.html"')
  .replace(/href="\/living-in-water-oak\/"/g, `href="${LIVE}/living-in-water-oak/"`)
  .replace(/href="\/water-oak-updates"/g, `href="${LIVE}/water-oak-updates"`)
  .replace(/href="assets\/singlewideshane-seller-checklist\.pdf"/, `href="${LIVE}/assets/singlewideshane-seller-checklist.pdf"`)
  .replace('<title>', '<title>SingleWideShane homepage preview · ')
  .replace('</head>', SHIM + '\n</head>');
put('index.html', h);
copy('redesign.css');

// market report page (with the two charts moved over from the homepage)
let m = fs.readFileSync(path.join(SRC, 'water-oak-market', 'index.html'), 'utf8');
m = m.replace(/(src|href)="\/assets\//g, '$1="../assets/')
  .replace(/href="\/home\.css"/, 'href="../home.css"')
  .replace(/href="\/glass-buttons\.css[^"]*"/, 'href="../glass-buttons.css"')
  .replace(/href="\/#/g, 'href="../index.html#')
  .replace(/href="\/water-oak-market\/"/g, 'href="index.html"')
  .replace(/href="\/living-in-water-oak\/"/g, `href="${LIVE}/living-in-water-oak/"`)
  .replace(/href="\/"/g, 'href="../index.html"')
  .replace('</head>', SHIM + '\n</head>');
put('water-oak-market/index.html', m);
copy('home.css'); copy('glass-buttons.css');

for (const a of ['hero-porch.webp','hero-porch.jpg','hero-porch-mobile.webp','hero-porch-mobile.jpg','725-sutton-case.jpg','water-oak-aerial.jpg',
  'interior-before.jpg','interior-after.jpg','logo-wordmark-dark.png','logo-wordmark.png','sws-mark.svg','palm-corner.svg','selling-your-water-oak-home.mp4',
  'videos/hawaii-to-water-oak.mp4','videos/hawaii-to-water-oak.jpg','videos/dont-pay-6-percent.jpg','videos/fsbo-back-to-life.mp4','videos/fsbo-back-to-life.jpg',
  'videos/inherited-now-what.mp4','posters/inherited-now-what.jpg','videos/listed-not-sold.mp4','posters/listed-not-sold.jpg']) copy('assets/' + a);

fs.writeFileSync(path.join(HERE, 'artifact-files.json'), JSON.stringify(files.map(f => ({ as: f, path: path.join(OUT, f) })), null, 1));
console.log(files.length, 'files in', OUT);
