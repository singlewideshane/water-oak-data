import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { buildHomepage, addMarketCharts, MARK } from '../website/homepage-redesign.mjs';
import { applyEditorial } from '../website/editorial.mjs';

const live = fs.readFileSync(new URL('./fixtures/live-index-2026-11-28.html', import.meta.url), 'utf8');
const market = fs.readFileSync(new URL('./fixtures/market-index.html', import.meta.url), 'utf8');
const page = buildHomepage(live);

test('new homepage keeps the Google tag, verification, canonical, title, description and social tags', () => {
  assert.match(page, /gtag\('config', 'G-D3LJPYPN20'\)/);
  assert.match(page, /google-site-verification/);
  assert.match(page, /<link rel="canonical" href="https:\/\/singlewideshane\.com\/" \/>/);
  assert.match(page, /<title>SingleWideShane \| Water Oak Country Club Estates Homes for Sale, Lady Lake FL<\/title>/);
  assert.equal((page.match(/<meta property="og:/g) || []).length, 6);
  assert.ok(page.includes(MARK));
  assert.doesNotMatch(page, /noindex|Preview only|consulting|consultant/i);
});

test('new homepage: approved wording', () => {
  for (const t of ['Shane Fuller · Mobile home broker', 'What if selling your home in Water Oak didn’t cost you thousands?', 'This is the only neighborhood I work in.',
    '$900 flat fee', 'My dad’s place on Sutton Street.',
    '<dt>63 days</dt><dd>Listed to pending</dd>', '<dt>$0</dt><dd>Spent on ads</dd>', 'What I do for the $900.', 'What else is for sale in Water Oak?',
    'What could your Water Oak home sell for?', 'Ask Shane for a price range', 'Seller resources', 'Send photos to Shane', 'Request my packet',
    'My fee is $900.', 'I only work here.', 'Tell me which street you’re on.', 'Water Oak Country Club Estates · Lady Lake, Florida', 'Broker information',
    'is independent and is not affiliated with, endorsed by, or acting on behalf of Sun Communities']) assert.ok(page.includes(t), t);
  for (const gone of ['I sell homes here.', 'Thinking about selling your home in Water Oak?', 'sell it like a pro', 'Your home could be next', 'considerably longer', 'I usually avoid FSBOs']) assert.ok(!page.includes(gone), gone);
});

test('forms keep their real names, hidden fields and field names', () => {
  const form = name => page.slice(page.indexOf(`name='${name}'`), page.indexOf('</form>', page.indexOf(`name='${name}'`)));
  const names = f => [...f.matchAll(/ name="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(names(form('home-worth')), ['form-name', 'name', 'phone', 'address']);
  assert.deepEqual(names(form('photo-intake')), ['form-name', 'community_or_park', 'city', 'name', 'email', 'phone', 'home_notes', 'photos']);
  assert.match(page, /<form class='form' enctype='multipart\/form-data' method='POST' name='photo-intake'>/);
  assert.match(form('photo-intake'), /name="community_or_park" value="Water Oak Country Club Estates"/);
  assert.match(form('photo-intake'), /name="city" value="Lady Lake"/);
  assert.deepEqual(names(form('seller-packet-request')), ['form-name', 'first_name', 'mailing_address', 'phone', 'email']);
});

test('links: phone, text, email, PDF, admin office, market report, old anchors', () => {
  for (const h of ['tel:+18086319258', 'sms:+18086319258', 'mailto:shane@singlewideshane.com', 'assets/singlewideshane-seller-checklist.pdf',
    'tel:+13527533300', '/water-oak-market/', '/living-in-water-oak/', '/water-oak-updates']) assert.ok(page.includes(`href="${h}"`), h);
  for (const id of ['pricing', 'case-study', 'market', 'home-worth', 'resources', 'about', 'shorts', 'photo-intake', 'checklist', 'seller-packet-request', 'faq'])
    assert.ok(page.includes(`id="${id}"`), id);
  assert.equal((page.match(/data-video-src=/g) || []).length, 5);
  { const body = page.slice(page.indexOf('<body')); assert.ok(body.indexOf('data-video-src="assets/videos/hawaii-to-water-oak.mp4"') < body.indexOf('data-video-src="assets/selling-your-water-oak-home.mp4"')); }
});

test('safe to re-run: rebuilding from the new homepage gives the same page; older steps leave it alone', () => {
  assert.equal(buildHomepage(page), page);
  assert.equal(applyEditorial(page).changed, false);
});

test('market report page gets the for sale vs. under contract and price range charts, once', () => {
  const { html, changed } = addMarketCharts(market);
  assert.equal(changed, true);
  assert.match(html, /<h2>For sale vs\. under contract<\/h2><div class="split" id="split">/);
  assert.match(html, /'Available '\+fs_\+' · Under contract '\+uc_/);
  assert.match(html, /Median asking price '\+m\(d\.median_ask\)/);
  assert.equal(addMarketCharts(html).changed, false);
});

test('porch photo grows with wide screens so the chair is not cut off', () => {
  const css = fs.readFileSync(new URL('../website/redesign/redesign.css', import.meta.url), 'utf8');
  assert.match(css, /\.porch\{[^}]*height:clamp\(540px,56\.28vw,86vh\)/);
  assert.match(css, /\.porch-img img\{object-fit:cover;object-position:left 80%\}/);
});

test('fee strip: just the $900 and two glass buttons; every button on the page has the emerald glass look', () => {
  assert.ok(!page.includes('My fee covers photos'));
  assert.match(page, /<div class="fee-act">\s*<a class="b b-solid" href="sms:\+18086319258">Text Shane<\/a>\s*<a class="b b-solid" href="tel:\+18086319258">Call Shane<\/a>/);
  assert.ok(!page.includes('b-line') && !page.includes('class="tl"'));
  const css = fs.readFileSync(new URL('../website/redesign/redesign.css', import.meta.url), 'utf8');
  assert.match(css, /\.b\{[^}]*border:1px solid #C9A869[^}]*#1B4A3A;[^}]*box-shadow:inset 0 1px 0 rgba\(255,255,255,\.75\)/);
});
