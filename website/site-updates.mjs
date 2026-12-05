// Site updates (Nov 18, 2026; next-step buttons Nov 28), run on the freshly copied LIVE site after mirror.mjs.
// 1) 2027 costs page: fee explanation, column + heading renames, mailbox-inclusive fee
//    total ($91.46), Back to Home button.
// 2) Header logo on every page uses the dark-lettered copy of the original logo
//    (made by dark_logo.py from the original file; only the white letters change).
// 3) Homepage cost strip "about $901 with fees" -> "about $902 with fees".
// Each change checks the page first and stops (no deploy) if the page is not as expected.
// Safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Sun Communities, "Water Oak Country Club Estates, Estimated Community Expenses 2027".
// Sun's flyer total of $90.46 covers the first three only; its footnote says the $1 mailbox
// rental is not included. All four are listed on the page, so the monthly total is $91.46.
export const FEES = [
  ['Real estate tax pass-on', 48.90],
  ['Fire &amp; rescue', 25.49],
  ['Curbside trash pickup', 16.07],
  ['Mailbox rental', 1.00],
];
export const FEE_TOTAL = Math.round(FEES.reduce((s, [, v]) => s + v, 0) * 100) / 100; // 91.46

const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const DONE = 'class="back-home"';
const NOTE = 'In addition to your monthly lot rent, Water Oak charges separate fees for property taxes, fire and rescue services, trash collection, and mailbox rental. These charges are shown separately below so you can see your estimated monthly total.';

function must(cond, msg) { if (!cond) throw new Error(`costs page: ${msg}`); }

export function updateCostsPage(html) {
  if (html.includes(DONE)) return { html, changed: false };
  must(FEE_TOTAL === 91.46, 'fee items do not add up to 91.46');
  let out = html;

  // Fee items must still be the four Sun amounts.
  for (const [name, v] of FEES) must(out.includes(`<li>${name}: ${money(v)}</li>`), `fee item "${name}" not found`);

  // 1. Explanation above the table.
  const h2 = /(<h2>Monthly cost by lot type<\/h2>\s*)(<table>)/;
  must(h2.test(out), 'table heading not found');
  out = out.replace(h2, `$1<p class="plain fee-note">${NOTE}</p>\n$2`);

  // 2. Column heading.
  must(out.includes('<th>+ Fees</th>'), '"+ Fees" heading not found');
  out = out.replace('<th>+ Fees</th>', '<th>Additional fees</th>');

  // 3. Each row: fee cell + total recomputed from that row's lot rent.
  const row = /<td>\$([\d,]+\.\d\d)<\/td><td>\$90\.46<\/td><td class="t">\$([\d,]+\.\d\d)<\/td>/g;
  let rows = 0;
  out = out.replace(row, (m, rent, total) => {
    const r = Number(rent.replace(/,/g, '')), t = Number(total.replace(/,/g, ''));
    must(Math.abs(r + 90.46 - t) < 0.001, `row total ${total} does not match rent ${rent}`);
    rows++;
    return `<td>${money(r)}</td><td>${money(FEE_TOTAL)}</td><td class="t">${money(Math.round((r + FEE_TOTAL) * 100) / 100)}</td>`;
  });
  must(rows === 7, `expected 7 lot rows, found ${rows}`);

  // 4. Fee breakdown heading.
  must(out.includes('<h2>What the $90.46 covers</h2>'), 'fee breakdown heading not found');
  out = out.replace('<h2>What the $90.46 covers</h2>', '<h2>Additional Monthly Fees: What You’re Paying For</h2>');

  // 5. Callout under $811 (standard lot 811 + 91.46 = 902.46).
  must(out.includes('about $901 with fees'), 'callout "about $901 with fees" not found');
  out = out.replace('about $901 with fees', 'about $902 with fees');

  // 6. Back to Home button after the source note.
  const src = /(<div class="src">[\s\S]*?<\/div>)/;
  must(src.test(out), 'source note not found');
  out = out.replace(src, `$1\n<div class="back-home-wrap"><a ${DONE} href="/">&larr; Back to Home</a></div>`);
  must(out.includes('</head>'), '</head> not found');
  out = out.replace('</head>', `<style>
.wc .panel p.fee-note{margin:0 0 16px}
.wc .back-home-wrap{text-align:center;margin:30px 0 8px}
.wc a.back-home{display:inline-block;min-height:48px;box-sizing:border-box;padding:15px 30px;background:#183F32;color:#F6F1E7;border:1px solid #183F32;font-family:"Lexend","Helvetica Neue",Arial,sans-serif;font-weight:500;font-size:16px;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;line-height:1.1}
.wc a.back-home:hover,.wc a.back-home:focus-visible{background:#F6F1E7;color:#183F32}
</style>
</head>`);

  must(!out.includes('90.46'), 'an old $90.46 is still on the page');
  return { html: out, changed: true };
}

export function useDarkHeaderLogo(html) {
  const re = /(<img\b[^>]*class="brand-a-logo"[^>]*src="[^"]*\/?assets\/)logo-wordmark\.png"/g;
  const out = html.replace(re, '$1logo-wordmark-dark.png"');
  return { html: out, changed: out !== html };
}

export function updateHomeCostStrip(html) {
  if (!html.includes('about $901 with fees')) return { html, changed: false };
  return { html: html.replace('about $901 with fees', 'about $902 with fees'), changed: true };
}

// 5) Next-step buttons at the end of homepage sections that ended with nothing (Nov 28, 2026).
//    Each one checks its spot first and stops (no deploy) if the page is not as expected.
const TEL = 'tel:+18086319258';
export const NEXT_STEPS = [
  { id: 'case-study', text: 'Call or text (808) 631-9258', href: TEL, after: /<p class="cs-prop">[\s\S]*?<\/p>/, gold: true },
  { id: 'market', text: 'See this week’s market', href: '/water-oak-market/' },
  { id: 'pricing', text: 'Call or text (808) 631-9258', href: TEL, head: 'Let’s sell your home.' },
  { id: 'presentation', text: 'Send me a few photos', href: '#photo-intake' },
  { id: 'why', text: 'Give your neighbor a call', href: TEL },
];
const NEXT_MARK = 'class="next-step-wrap"';

const NEXT_STYLE = /<style>\nhtml body \.next-step-wrap[\s\S]*?<\/style>\n/;
// exact inverse of the two ways a button is put in below
const NEXT_BLOCK_AFTER = /\n {12}<div class="next-step-wrap"[^>]*>(?:(?!<\/div>)[\s\S])*<\/div>(?!\n {4}<\/section>)/g;
const NEXT_BLOCK_END = /  <div class="next-step-wrap"[^>]*>(?:(?!<\/div>)[\s\S])*<\/div>\n {4}(?=<\/section>)/g;

// Takes out earlier next-step buttons (the live site already has them) and puts the current set in,
// so a change to a button reaches the live page. Same result every run.
export function addNextStepButtons(html) {
  let out = html.replace(NEXT_BLOCK_END, '').replace(NEXT_BLOCK_AFTER, '').replace(NEXT_STYLE, '');
  for (const s of NEXT_STEPS) {
    const cls = s.gold ? 'btn btn-solid next-step next-step-gold' : 'btn btn-solid next-step';
    const note = s.note ? `<p class="next-step-note">${s.note}</p>` : '';
    const head = s.head ? `<p class="next-step-head">${s.head}</p>` : '';
    const btn = `<div ${NEXT_MARK} data-step="${s.id}">${head}<a class="${cls}" href="${s.href}">${s.text}</a>${note}</div>`;
    const start = out.search(new RegExp(`<section\\b[^>]*\\bid="${s.id}"`));
    if (start < 0) throw new Error(`homepage: section "${s.id}" not found`);
    const end = out.indexOf('</section>', start);
    if (end < 0) throw new Error(`homepage: end of section "${s.id}" not found`);
    if (s.after) {
      const m = s.after.exec(out.slice(start, end));
      if (!m) throw new Error(`homepage: spot for the "${s.id}" button not found`);
      const at = start + m.index + m[0].length;
      out = out.slice(0, at) + '\n            ' + btn + out.slice(at);
    } else {
      out = out.slice(0, end) + '  ' + btn + '\n    ' + out.slice(end);
    }
  }
  if (!out.includes('</head>')) throw new Error('homepage: </head> not found');
  out = out.replace('</head>', `<style>
html body .next-step-wrap{text-align:center;margin:34px auto 6px;padding:0 20px}
html body #main .next-step-wrap p.next-step-head{margin:0 0 18px;font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:clamp(30px,3.6vw,42px);line-height:1.15;color:#1C1B18!important}
html body .cs .next-step-wrap{text-align:center;padding:0;margin:26px 0 14px}
html body a.btn.next-step{display:inline-block;min-height:52px;box-sizing:border-box;padding:16px 24px;font-size:15px;line-height:1.2;max-width:100%;text-decoration:none;text-transform:uppercase}
html body a.btn.next-step.next-step-gold{padding:19px 30px;font-size:17px;min-height:58px;letter-spacing:.08em!important}
</style>
</head>`);
  return { html: out, changed: out !== html };
}

// 6) Case study close (Nov 28, 2026): "Your home could be next" as a gold headline under the
//    "725 Sutton St. | Water Oak | Sold" line, above the logo (the button below it does the calling).
export function addCaseStudyHeadline(html) {
  if (html.includes('class="cs-next"')) return { html, changed: false };
  const m = /<p class="cs-prop">([\s\S]*?)<\/p>/.exec(html);
  if (!m) throw new Error('homepage: "725 Sutton St. | Water Oak | Sold" line not found');
  const head = '<span class="cs-next">Your home could be next</span>';
  const inner = m[1].includes('<img') ? m[1].replace('<img', head + '<img') : m[1] + head;
  let out = html.slice(0, m.index) + `<p class="cs-prop">${inner}</p>` + html.slice(m.index + m[0].length);
  out = out.replace('</head>', `<style>
html body #main .cs p.cs-prop span.cs-next{display:block;margin:26px 0 0;text-align:center;font-family:"Lexend","Helvetica Neue",Arial,sans-serif;font-weight:600;font-size:clamp(20px,2.4vw,26px);letter-spacing:.14em;text-transform:uppercase;line-height:1.3;color:#D9BF8E!important}
</style>
</head>`);
  return { html: out, changed: true };
}

// 7) Lot rent strip and the "living in Water Oak" link under it come off the homepage (Nov 28, 2026).
//    Buyers still find lot rent under Living Here and on the 2027 costs page.
export function removeLotRentStrip(html) {
  const strip = /\n?[ \t]*<a class="cost-strip"[^>]*>[\s\S]*?<\/a>/;
  const link = /\n?[ \t]*<p class="living-link"><a href="\/living-in-water-oak\/">[^<]*<\/a><\/p>/;
  if (!strip.test(html)) return { html, changed: false };
  return { html: html.replace(strip, '').replace(link, ''), changed: true };
}

// 8) Homepage cleanup (Nov 28, 2026): the "Selling? Start here. Just curious?..." section comes off
//    (its "Living in Water Oak" button went to the costs page; Living Here stays in the menu), and the
//    weekly market card's two number boxes lose "Updates weekly." and the stray logo in the second box
//    (the card title already says Weekly, with the date).
export function removeOrientSection(html) {
  const re = /\n?[ \t]*<section class="orient"[^>]*>[\s\S]*?<\/section>/;
  if (!re.test(html)) return { html, changed: false };
  const out = html.replace(re, '');
  if (out.includes('Selling? Start here.')) throw new Error('homepage: "Selling? Start here." still on the page');
  return { html: out, changed: true };
}

export function cleanWeeklyStats(html) {
  let out = html.split('<p class="gd-tr">Updates weekly.</p>').join('');
  if (!out.includes('id="gx-stats-clean"') && out.includes('</head>')) out = out.replace('</head>', `<style id="gx-stats-clean">
html body .gx-stats .gd-tr, html body .gx-stats img, html body .gx-stats svg, html body .gx-stats picture{display:none!important}
</style>
</head>`);
  return { html: out, changed: out !== html };
}

// 9) Broker wording on every other page (Dec 5, 2026, license BH/1155083/1): the footer loses
//    "Presentation and prep guidance. Not Florida brokerage representation." and the consulting
//    disclosure (the not-affiliated-with-Sun paragraph stays), and the license line goes under the
//    header logo and the footer logo. The homepage has these in website/new-home. Safe to re-run.
export const LICENSE_LINE = 'Lic. #BH/1155083/1';
const LIC = `<span class="lic-line">${LICENSE_LINE}</span>`;
const LIC_STYLE = `<style id="lic-line">
.lic-line{display:block;margin:6px 0 0;font-family:"Lexend","Helvetica Neue",Arial,sans-serif;font-size:13px;font-weight:500;letter-spacing:.08em;line-height:1.3;opacity:.7}
.brand{display:inline-flex!important;flex-direction:column;align-items:center}
.brand .lic-line{margin-top:3px;font-size:11px;letter-spacing:.06em;color:#183F32}
</style>`;
export function brokerWording(html) {
  if (!html.includes('<footer')) return { html, changed: false };
  // Already done: just bring the license line's wording up to date (Dec 5: shortened to "License #...").
  if (html.includes('class="lic-line"')) {
    const out = html.replace(/<span class="lic-line">[^<]*<\/span>/g, LIC).replace(/<style id="lic-line">[\s\S]*?<\/style>/, LIC_STYLE);
    return { html: out, changed: out !== html };
  }
  let out = html
    .replace(/\n?[ \t]*<span>Presentation and prep guidance\. Not Florida brokerage representation\.<\/span>/, '')
    .replace(/\n?[ \t]*<h2>Independent consulting disclosure<\/h2>\s*<p>SingleWideShane provides flat-fee consulting[\s\S]*?<\/p>/, '');
  // footer logo (or the plain © line on pages without one)
  if (/(<img\b[^>]*class="footer-a-logo"[^>]*>)/.test(out)) out = out.replace(/(<img\b[^>]*class="footer-a-logo"[^>]*>)/, `$1${LIC}`);
  else out = out.replace(/(<span>© 2026 SingleWideShane\.com<\/span>)/, `$1\n        ${LIC}`);
  // header logo
  out = out.replace(/(<img\b[^>]*class="brand-a-logo"[^>]*>)/, `$1${LIC}`);
  if (!out.includes(LIC)) return { html, changed: false };
  out = out.replace('</head>', LIC_STYLE + '\n</head>');
  return { html: out, changed: true };
}

// 10) Footer line on every other page (Dec 5, 2026), under the not-affiliated-with-Sun paragraph.
export const PARK_NOTE = 'Lot rent, fees, and park rules can change. Please confirm rules, fees, and lease terms directly with the Water Oak management office.';
export function addParkNote(html) {
  // Dec 5, 2026: the footer ends with the park line, which now carries the "Please confirm..." sentence,
  // so that sentence comes out of the Sun paragraph above it.
  const old = 'general guidance only. Please confirm rules, fees, and lease terms directly with the community.</p>';
  const trimmed = 'general guidance only.</p>';
  let out = html;
  if (out.includes(old)) out = out.replace(old, trimmed);
  if (/<p class="park-note">/.test(out)) out = out.replace(/<p class="park-note">[^<]*<\/p>/, `<p class="park-note">${PARK_NOTE}</p>`);
  else if (out.includes(trimmed)) out = out.replace(trimmed, trimmed + `\n      <p class="park-note">${PARK_NOTE}</p>`);
  return { html: out, changed: out !== html };
}

// 4) Emerald glass buttons on every page (stylesheet loaded last).
export function addGlassButtons(html) {
  const V = '/glass-buttons.css?v=10';
  if (html.includes(V) || !html.includes('</head>')) return { html, changed: false };
  if (html.includes('/glass-buttons.css')) return { html: html.replace(/\/glass-buttons\.css(\?v=\d+)?/, V), changed: true };
  const i = html.lastIndexOf('</head>');
  return { html: html.slice(0, i) + `<link rel="stylesheet" href="${V}" />\n` + html.slice(i), changed: true };
}

function htmlFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

// CLI: node website/site-updates.mjs site
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  must(fs.existsSync(path.join(dir, 'assets', 'logo-wordmark-dark.png')), 'dark logo file missing');
  const costs = path.join(dir, 'water-oak-2027-costs', 'index.html');
  const c = updateCostsPage(fs.readFileSync(costs, 'utf8'));
  if (c.changed) fs.writeFileSync(costs, c.html);
  console.log(c.changed ? 'Costs page updated.' : 'Costs page already updated.');
  const home = path.join(dir, 'index.html');
  const newHome = fs.readFileSync(home, 'utf8').includes('<meta name="sws-home"');
  if (newHome) console.log('New homepage is live: homepage edits skipped.');
  else {
  const h = updateHomeCostStrip(fs.readFileSync(home, 'utf8'));
  const ns = addNextStepButtons(h.html);
  const hd = addCaseStudyHeadline(ns.html);
  const lr = removeLotRentStrip(hd.html);
  const or = removeOrientSection(lr.html);
  const ws = cleanWeeklyStats(or.html);
  if (h.changed || ns.changed || hd.changed || lr.changed || or.changed || ws.changed) fs.writeFileSync(home, ws.html);
  console.log(or.changed ? '"Selling? Start here" section removed.' : '"Selling? Start here" section already gone.');
  console.log(lr.changed ? 'Lot rent strip removed from the homepage.' : 'Lot rent strip already gone.');
  console.log(ns.changed ? 'Next-step buttons updated on the homepage.' : 'Next-step buttons already current.');
  }
  fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'editorial', 'glass-buttons.css'), path.join(dir, 'glass-buttons.css'));
  let n = 0, g = 0, k = 0;
  for (const f of htmlFiles(dir)) {
    const before = fs.readFileSync(f, 'utf8');
    if (before.includes('<meta name="sws-home"')) continue;
    const a = useDarkHeaderLogo(before), b = addGlassButtons(a.html), c0 = brokerWording(b.html), c = { html: addParkNote(c0.html).html, changed: c0.changed || addParkNote(c0.html).changed };
    if (a.changed) n++;
    if (b.changed) g++;
    if (c.changed) k++;
    if (c.html !== before) fs.writeFileSync(f, c.html);
  }
  console.log(`Dark header logo on ${n} page(s); glass buttons on ${g} page(s); broker wording on ${k} page(s).`);
}
