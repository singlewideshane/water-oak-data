import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { updateCostsPage, useDarkHeaderLogo, updateHomeCostStrip, addGlassButtons, addNextStepButtons, addCaseStudyHeadline, removeLotRentStrip, removeOrientSection, cleanWeeklyStats, NEXT_STEPS, FEE_TOTAL } from '../website/site-updates.mjs';
import { visibleText } from '../website/editorial.mjs';

const page = fs.readFileSync(new URL('./fixtures/costs-index.html', import.meta.url), 'utf8');

test('fee items add up to $91.46', () => assert.equal(FEE_TOTAL, 91.46));

test('costs page: every number agrees with $91.46', () => {
  const { html, changed } = updateCostsPage(page);
  assert.equal(changed, true);
  assert.doesNotMatch(html, /90\.46/);
  for (const [rent, total] of [['811.00', '902.46'], ['845.00', '936.46'], ['895.00', '986.46'], ['939.00', '1,030.46'],
    ['860.00', '951.46'], ['882.00', '973.46'], ['946.00', '1,037.46']]) {
    assert.match(html, new RegExp(`<td>\\$${rent}</td><td>\\$91\\.46</td><td class="t">\\$${total.replace(',', ',')}</td>`));
  }
  assert.match(html, /about \$902 with fees/);
});

test('costs page: new wording in the right places', () => {
  const { html } = updateCostsPage(page);
  assert.match(html, /<h2>Monthly cost by lot type<\/h2>\s*<p class="plain fee-note">In addition to your monthly lot rent, Water Oak charges separate fees for property taxes, fire and rescue services, trash collection, and mailbox rental\. These charges are shown separately below so you can see your estimated monthly total\.<\/p>\s*<table>/);
  assert.match(html, /<th>Additional fees<\/th>/);
  assert.match(html, /<h2>Additional Monthly Fees: What You’re Paying For<\/h2>/);
  assert.match(html, /<div class="src">[\s\S]*?<\/div>\n<div class="back-home-wrap"><a class="back-home" href="\/">&larr; Back to Home<\/a><\/div>/);
});

test('costs page: nothing else changes', () => {
  const { html } = updateCostsPage(page);
  const strip = s => visibleText(s).join('\n')
    .replace(/In addition to your monthly lot rent[^\n]*\n/, '')
    .replace('Additional fees', '+ Fees')
    .replace('Additional Monthly Fees: What You’re Paying For', 'What the $90.46 covers')
    .replace('about $902 with fees', 'about $901 with fees')
    .replace(/\$91\.46/g, '$90.46')
    .replace('\n&larr; Back to Home', '')
    .replace(/\$(902|936|986|951|973)\.46/g, (m, n) => `$${n - 1}.46`)
    .replace('$1,030.46', '$1,029.46').replace('$1,037.46', '$1,036.46');
  assert.equal(strip(html), visibleText(page).join('\n'));
  const links = s => (s.match(/href="[^"]*"/g) || []).filter(h => h !== 'href="/"');
  assert.deepEqual(links(html), links(page));
});

test('costs page: safe to run twice, stops on unexpected page', () => {
  const once = updateCostsPage(page).html;
  assert.equal(updateCostsPage(once).changed, false);
  assert.throws(() => updateCostsPage(page.replace('$16.07', '$16.08')), /fee item/);
  assert.throws(() => updateCostsPage(page.replace('<td>$90.46</td><td class="t">$901.46</td>', '<td>$90.46</td><td class="t">$905.46</td>')), /does not match/);
});

test('header logo swaps to the dark copy; footer logo stays', () => {
  const h = '<img class="brand-a-logo" src="/assets/logo-wordmark.png" alt="SingleWideShane" width="1229" height="368" />' +
    '<img class="footer-a-logo" src="/assets/logo-wordmark.png" alt="" />';
  const { html } = useDarkHeaderLogo(h);
  assert.match(html, /class="brand-a-logo" src="\/assets\/logo-wordmark-dark\.png"/);
  assert.match(html, /class="footer-a-logo" src="\/assets\/logo-wordmark\.png"/);
  assert.equal(useDarkHeaderLogo(html).changed, false);
});

test('homepage cost strip matches the costs page', () => {
  assert.equal(updateHomeCostStrip('for a standard lot, about $901 with fees.').html, 'for a standard lot, about $902 with fees.');
});

test('glass button stylesheet goes in last, once', () => {
  const h = '<head><link rel="stylesheet" href="editorial.css" />\n</head><body></body>';
  const { html, changed } = addGlassButtons(h);
  assert.equal(changed, true);
  assert.match(html, /editorial\.css" \/>\n<link rel="stylesheet" href="\/glass-buttons\.css\?v=10" \/>\n<\/head>/);
  assert.equal(addGlassButtons(html).changed, false);
});

test('glass stylesheet link is bumped so browsers load the new look', () => {
  const { html, changed } = addGlassButtons('<head><link rel="stylesheet" href="/glass-buttons.css" />\n</head>');
  assert.equal(changed, true);
  assert.match(html, /href="\/glass-buttons\.css\?v=10"/);
});

const home = fs.readFileSync(new URL('./fixtures/site-index.html', import.meta.url), 'utf8');

test('next-step buttons: one at the end of each of the five sections, right words and links', () => {
  const { html, changed } = addNextStepButtons(home);
  assert.equal(changed, true);
  assert.equal((html.match(/class="next-step-wrap"/g) || []).length, 5);
  for (const s of NEXT_STEPS) {
    const start = html.search(new RegExp(`<section\\b[^>]*\\bid="${s.id}"`));
    const end = html.indexOf('</section>', start);
    const part = html.slice(start, end);
    assert.ok(part.includes(`next-step${s.gold ? ' next-step-gold' : ''}" href="${s.href}">${s.text}</a>`), s.id);
  }
  assert.match(html, /<span class="cs-pending">Sold<\/span><\/p>\n\s*<div class="next-step-wrap" data-step="case-study"><a class="btn btn-solid next-step next-step-gold" href="tel:\+18086319258">Call or text \(808\) 631-9258<\/a><\/div>/);
  assert.doesNotMatch(html, /next-step-note/);
  assert.match(html, /<a class="btn btn-solid next-step" href="\/water-oak-market\/">See this week’s market<\/a>/);
  assert.match(html, /<a class="btn btn-solid next-step" href="#photo-intake">Send me a few photos<\/a>/);
  assert.match(html, /<div class="next-step-wrap" data-step="pricing"><p class="next-step-head">Let’s sell your home\.<\/p><a class="btn btn-solid next-step" href="tel:\+18086319258">Call or text \(808\) 631-9258<\/a><\/div>/);
  assert.match(html, /<a class="btn btn-solid next-step" href="tel:\+18086319258">Give your neighbor a call<\/a>/);
});

test('next-step buttons: nothing else on the page changes', () => {
  const { html } = addNextStepButtons(home);
  const added = [...NEXT_STEPS.map(s => s.text), ...NEXT_STEPS.filter(s => s.head).map(s => s.head)];
  const before = visibleText(home);
  const after = visibleText(html);
  // only the button words and the one small line are new
  assert.equal(after.length, before.length + added.length);
  for (const t of after.filter(t => !before.includes(t))) assert.ok(added.some(a => t.includes(a) || a.includes(t)), t);
  const strip = html.replace(/\n?\s*<div class="next-step-wrap"[^>]*>.*?<\/div>\n?\s*/g, '').replace(/<style>\nhtml body \.next-step-wrap[\s\S]*?<\/style>\n/, '');
  assert.equal(strip.replace(/\s+/g, ''), home.replace(/\s+/g, ''));
});

test('next-step buttons: safe to run twice, stops if a section is missing', () => {
  const once = addNextStepButtons(home).html;
  assert.equal(addNextStepButtons(once).changed, false);
  assert.equal(addNextStepButtons(once).html, once);
  assert.throws(() => addNextStepButtons(home.replace('id="why"', 'id="story"')), /section "why" not found/);
  assert.throws(() => addNextStepButtons(home.replace('class="cs-prop"', 'class="cs-x"')), /case-study/);
});

test('glass look covers the new buttons and both Ask Shane buttons', () => {
  const css = fs.readFileSync(new URL('../website/editorial/glass-buttons.css', import.meta.url), 'utf8');
  assert.match(css, /a\.btn\.next-step\.next-step,\s*html body #main \.gx-stage \.gx-ask a\.gx-btn\.gx-btn\{\s*background:var\(--gb-face\),var\(--gb-emerald\)!important/);
  assert.match(css, /border:1px solid var\(--gb-gold\)!important/);
});

test('next-step buttons: the live page with the first version gets the gold button + note, still five buttons', () => {
  // live: logo sits inside the "725 Sutton St. | Water Oak | Sold" line; first-version green button below it
  const live = home.replace('<span class="cs-pending">Sold</span></p>', '<span class="cs-pending">Sold</span><img src="assets/logo-wordmark.png" alt="" /></p>');
  const v1 = live.replace(/(<p class="cs-prop">[\s\S]*?<\/p>)/, '$1\n            <div class="next-step-wrap" data-step="case-study"><a class="btn btn-solid next-step next-step-gold" href="tel:+18086319258">Your home could be next</a><p class="next-step-note">Call or text Shane · <a href="tel:+18086319258">(808) 631-9258</a></p></div>')
    .replace('</head>', '<style>\nhtml body .next-step-wrap{text-align:center}\n</style>\n</head>');
  const { html, changed } = addNextStepButtons(v1);
  assert.equal(changed, true);
  assert.equal((html.match(/class="next-step-wrap"/g) || []).length, 5);
  assert.equal((html.match(/<style>\nhtml body \.next-step-wrap/g) || []).length, 1);
  assert.match(html, /logo-wordmark\.png" alt="" \/><\/p>\n\s*<div class="next-step-wrap" data-step="case-study"><a class="btn btn-solid next-step next-step-gold" href="tel:\+18086319258">Call or text \(808\) 631-9258<\/a><\/div>/);
  assert.doesNotMatch(html, /Your home could be next<\/a>|next-step-note/);
  assert.equal(html, addNextStepButtons(live).html);
});

test('gold glass for the case-study button', () => {
  const css = fs.readFileSync(new URL('../website/editorial/glass-buttons.css', import.meta.url), 'utf8');
  assert.match(css, /a\.btn\.next-step\.next-step\.next-step-gold\{\s*background:linear-gradient[^;]*#C9A35E!important/);
});

test('case study: "Your home could be next" headline sits between the Sold line and the logo', () => {
  const live = home.replace('<span class="cs-pending">Sold</span></p>', '<span class="cs-pending">Sold</span><img src="assets/logo-wordmark.png" alt="" /></p>');
  const { html, changed } = addCaseStudyHeadline(live);
  assert.equal(changed, true);
  assert.match(html, /<span class="cs-pending">Sold<\/span><span class="cs-next">Your home could be next<\/span><img src="assets\/logo-wordmark\.png"/);
  assert.match(html, /span\.cs-next\{[^}]*text-transform:uppercase/);
  assert.equal(addCaseStudyHeadline(html).changed, false);
  assert.throws(() => addCaseStudyHeadline(home.replace('class="cs-prop"', 'class="x"')), /Sold" line not found/);
});

test('lot rent strip and its living-in-Water-Oak link come off; nothing else does', () => {
  const { html, changed } = removeLotRentStrip(home);
  assert.equal(changed, true);
  assert.doesNotMatch(html, /cost-strip"|Lot rent starts at|Want to know more about living in Water Oak/);
  const gone = visibleText(home).filter(t => !visibleText(html).includes(t));
  for (const t of gone) assert.match(t, /Lot rent starts|\$811|a month for a standard lot|See the 2027 costs|living in Water Oak/, t);
  assert.match(html, /href="\/living-in-water-oak\/"|href="\/water-oak-2027-costs\/"/); // menu links stay
  assert.equal(removeLotRentStrip(html).changed, false);
});

test('gold glass on the market chart bars', () => {
  const css = fs.readFileSync(new URL('../website/editorial/glass-buttons.css', import.meta.url), 'utf8');
  assert.match(css, /\.gd-bar i,\s*html body #main \.gx-stage \.gd-chart \.gd-split i,\s*html body #main \.gx-stage \.gd-chart \.gd-rng\{\s*background:\s*linear-gradient\(180deg,rgba\(255,255,255,\.62\)/);
});

test('"Selling? Start here" section comes off, nothing else does', () => {
  const { html, changed } = removeOrientSection(home);
  assert.equal(changed, true);
  assert.doesNotMatch(html, /class="orient"|Selling\? Start here|I’m selling/);
  const gone = visibleText(home).filter(t => !visibleText(html).includes(t));
  for (const t of gone) assert.match(t, /Selling\? Start here|I’m selling|Living in Water Oak/, t);
  assert.match(html, /id="pricing"/);
  assert.equal(removeOrientSection(html).changed, false);
});

test('weekly card number boxes: no "Updates weekly." and no logo', () => {
  const { html, changed } = cleanWeeklyStats(home);
  assert.equal(changed, true);
  assert.doesNotMatch(html, /Updates weekly\./);
  assert.match(html, /\.gx-stats \.gd-tr, html body \.gx-stats img[^{]*\{display:none!important\}/);
  assert.match(html, /<span>Homes for sale<\/span>/);
  assert.equal(cleanWeeklyStats(html).changed, false);
});

test('for sale vs. under contract bar: rounded outside, straight split inside', () => {
  const css = fs.readFileSync(new URL('../website/editorial/glass-buttons.css', import.meta.url), 'utf8');
  const last = css.slice(css.lastIndexOf('Nov 28 d'));
  assert.match(last, /\.gd-split\{border-radius:999px!important;overflow:hidden!important/);
  assert.match(last, /\.gd-split i,\s*html body #main \.gx-stage \.gd-chart \.gd-split em\{border-radius:0!important\}/);
});

test('broker wording on other pages: disclosure out, license line in, Sun paragraph kept, safe to re-run', async () => {
  const { brokerWording, LICENSE_LINE } = await import('../website/site-updates.mjs');
  for (const f of [new URL('./fixtures/costs-index.html', import.meta.url), new URL('../website/previous/water-oak-market.html', import.meta.url)]) {
    const before = fs.readFileSync(f, 'utf8');
    const r = brokerWording(before);
    assert.equal(r.changed, true);
    assert.doesNotMatch(r.html, /consulting|Not Florida brokerage representation/);
    assert.match(r.html, /is not affiliated with, endorsed by, or acting on behalf of Sun Communities/);
    assert.ok(r.html.includes(LICENSE_LINE));
    const again = brokerWording(r.html);
    assert.equal(again.changed, false);
    assert.equal(again.html, r.html);
  }
});

test('broker wording: an older license line on a live page is brought up to date', async () => {
  const { brokerWording, LICENSE_LINE } = await import('../website/site-updates.mjs');
  const live = '<head></head><footer><span class="lic-line">Licensed Mobile Home Broker #BH/1155083/1</span></footer><a class="brand"><span class="lic-line">Licensed Mobile Home Broker #BH/1155083/1</span></a>';
  const r = brokerWording(live);
  assert.equal(r.changed, true);
  assert.equal((r.html.match(new RegExp(LICENSE_LINE.replace(/[#/]/g, '\\$&'), 'g')) || []).length, 2);
  assert.doesNotMatch(r.html, /Licensed Mobile Home Broker/);
});

test('park rules line goes in the footer once, under the Sun paragraph', async () => {
  const { addParkNote, PARK_NOTE } = await import('../website/site-updates.mjs');
  const r = addParkNote(page);
  assert.equal(r.changed, true);
  assert.ok(r.html.indexOf(PARK_NOTE) > r.html.indexOf('general guidance only.'));
  assert.equal(addParkNote(r.html).changed, false);
});

test('footer: the older "Please confirm rules, fees, and lease terms" sentence is gone, park line stays', async () => {
  const { addParkNote, PARK_NOTE } = await import('../website/site-updates.mjs');
  const once = addParkNote(page).html;
  assert.doesNotMatch(once, /guidance only\. Please confirm/);
  assert.equal(once.split(PARK_NOTE).length, 2);
  assert.equal(addParkNote(once).changed, false);
});

test('footer: an older park line on a live page is brought up to date', async () => {
  const { addParkNote, PARK_NOTE } = await import('../website/site-updates.mjs');
  const live = '<p>Information on this site is general guidance only.</p>\n      <p class="park-note">Lot rent, fees, and park rules can change. Always confirm current details with Water Oak management.</p>';
  const r = addParkNote(live);
  assert.ok(r.html.endsWith(`<p class="park-note">${PARK_NOTE}</p>`));
  assert.ok(PARK_NOTE.endsWith('Please confirm rules, fees, and lease terms directly with the Water Oak management office.'));
});
