import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { visibleText, applyEditorial } from '../website/editorial.mjs';
import { isNewHome, NEW_HOME } from '../website/new-home.mjs';

const home = fs.readFileSync(NEW_HOME, 'utf8');
const live = fs.readFileSync(new URL('./fixtures/live-home-2026-11-29.html', import.meta.url), 'utf8');
const NAMED = { amp: '&', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c', middot: '\u00b7', rarr: '\u2192', larr: '\u2190', nbsp: ' ', mdash: '\u2014', ndash: '\u2013', hellip: '\u2026' };
const decode = t => t.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/g, (m, n) => NAMED[n] ?? m);
const words = html => visibleText(html).map(decode);
const count = arr => arr.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map());
const body = html => html.slice(html.indexOf('<body'));
// Wording Shane asked to change after the snapshot was taken.
const APPROVED = [['flat fee · No commission · You stay the seller', 'flat fee · No commission']];
const REMOVED = ['SEE HOW WE DID IT', 'No contracts', 'Thinking about selling your home in Water Oak?']; // No contracts: Shane removed it from the price card, Nov 29. Thinking about...: Shane cut it so the hero says Water Oak once, Nov 29
const approve = arr => arr.filter(t => !REMOVED.includes(t)).map(t => APPROVED.reduce((x, [from, to]) => (x === from ? to : x), t));

test('new homepage has its marker; the old one does not', () => {
  assert.ok(isNewHome(home));
  assert.ok(!isNewHome(live));
});

test('every word on the live homepage is still on the new one', () => {
  const have = count(words(body(home)));
  const missing = [];
  for (const [t, n] of count(approve(words(body(live))))) if ((have.get(t) || 0) < n) missing.push(t);
  assert.deepEqual(missing, []);
});

test('no new wording on the homepage', () => {
  const was = count(approve(words(body(live))));
  const added = [...count(words(body(home))).keys()].filter(t => !was.has(t));
  assert.deepEqual(added, []);
});

test('keeps Google Analytics, search verification and the business info', () => {
  assert.match(home, /googletagmanager\.com\/gtag\/js\?id=G-D3LJPYPN20/);
  assert.match(home, /google-site-verification/);
  assert.match(home, /application\/ld\+json/);
  assert.match(home, /<title>SingleWideShane \| Water Oak Country Club Estates Homes for Sale, Lady Lake FL<\/title>/);
});

test('forms are real (Netlify), not preview stubs', () => {
  for (const name of ['home-worth', 'photo-intake', 'seller-packet-request']) {
    assert.match(home, new RegExp(`<form data-netlify="true"[^>]*name="${name}"`));
    assert.match(home, new RegExp(`<input[^>]*name="form-name"[^>]*value="${name}"`));
  }
  assert.doesNotMatch(home, /Preview only|noindex|preview-flag/);
});

test('uses the live site files: photos, logo, videos, market data', () => {
  assert.match(home, /assets\/window-sign\.jpg/);
  assert.match(home, /assets\/hero-porch\.jpg/);
  assert.match(home, /logo-wordmark\.png/);
  assert.match(home, /\/api\/video-views/);
  assert.match(home, /raw\.githubusercontent\.com\/SinglewideSHANE\/water-oak-data\/main\/data\/water-oak-market\.json/);
  assert.match(home, /<!-- hero-no-streak -->/);
});

test('the old editorial step leaves the new homepage alone', () => {
  const r = applyEditorial(home);
  assert.equal(r.changed, false);
  assert.equal(r.html, home);
});
