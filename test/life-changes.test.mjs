import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { PAGES, renderPage, homeSection, addHomeSection, updateSitemap, HOME_MARK, PHOTOS } from '../website/life-changes.mjs';
import { NEW_HOME } from '../website/new-home.mjs';

// Shane's approved wording, Dec 9, 2026. Pages must say exactly this.
const APPROVED = {
  'inherited-home-water-oak': ['Inherited a Home in Water Oak?', 'You don’t need to fly down to sell it.',
    'If you’ve inherited a home here and live out of state, you don’t need to fly down to sell it. I live in Water Oak, and I can be your person on the ground.',
    'I’ll help you figure out who can sign and what paperwork the title transfer needs. Some inherited homes can move to the family without probate court. When an estate does need an attorney, I work alongside yours.',
    'From there, I handle the keys, photos, listing, showings and buyers. You sign from wherever you are.',
    'Lot rent keeps coming due every month the home sits. Let’s get it moving.',
    'No obligation. Just a conversation.'],
  'estate-sales-cleanouts-water-oak': ['Estate Sales &amp; Cleanouts',
    'A home full of a lifetime of belongings is a lot to sort out, especially from far away. I’ll coordinate the sale of the furniture and belongings, the cleanout, and getting the home ready for photos, so the family doesn’t have to do it alone.'],
  'moving-next-chapter-water-oak': ['Moving Into Your Next Chapter',
    'Moving to assisted living or closer to family is a big step. I’ll handle selling your Water Oak home so you can focus on the move. I work on your timeline, and I come to you.'],
};

test('each page has the approved wording, logo, license, phone and Google tag', () => {
  assert.equal(PAGES.length, 3);
  for (const p of PAGES) {
    const html = renderPage(p);
    for (const t of APPROVED[p.slug]) assert.ok(html.includes(t), `${p.slug}: missing "${t}"`);
    assert.ok(html.includes('G-D3LJPYPN20'), 'Google Analytics tag');
    assert.ok(html.includes(`<link rel="canonical" href="https://singlewideshane.com/${p.slug}/">`));
    assert.ok(html.includes('logo-wordmark-dark.png'));
    assert.equal(html.split('Lic. #BH/1155083/1').length - 1 >= 1, true);
    assert.equal(html.split('class="lic-line"').length - 1, 1, 'license shown once on the page');
    assert.ok(html.includes('Call or text (808) 631-9258'));
    assert.ok(html.includes('Shane · I live in Water Oak'));
    assert.ok(html.includes('"@type": "RealEstateAgent"'));
    assert.ok(!/\$\d/.test(html), 'no prices on these pages');
  }
  assert.ok(!renderPage(PAGES[1]).includes('No obligation'), 'reassurance line only on the inherited page');
});

test('homepage feature goes right before Water Oak Weekly once, and re-running changes nothing', () => {
  const home = fs.readFileSync(NEW_HOME, 'utf8');
  const a = addHomeSection(home);
  assert.ok(a.changed);
  assert.ok(a.html.includes(homeSection() + '  <section class="section extras" aria-label="Realtors welcome">'), 'sits right before Water Oak Weekly');
  const moved = addHomeSection(home.replace('<section aria-labelledby="closing-title" class="closing">', homeSection() + '  <section aria-labelledby="closing-title" class="closing">'));
  assert.equal(moved.html, a.html, 'an old copy above "Call me." is moved, not duplicated');
  for (const t of ['When Life Changes.', 'Whatever brings you to the decision to sell, I’m right here in Water Oak.', 'Inherited a Home?', 'Estate Sales &amp; Cleanouts', 'Moving Into Your Next Chapter',
    'I help families navigate the process of selling an inherited home.',
    'Coordinating the sale of belongings and preparing the home for market.',
    'Helping residents transition into assisted living or move closer to family.']) assert.ok(homeSection().includes(t), t);
  const b = addHomeSection(a.html);
  assert.equal(b.changed, false);
  assert.equal(b.html, a.html);
  assert.equal(a.html.length - home.length, homeSection().length + 2, 'nothing else on the homepage changes');
});

test('sitemap gets the new pages once', () => {
  const xml = '<?xml version="1.0"?>\n<urlset>\n  <url><loc>https://singlewideshane.com/</loc></url>\n</urlset>\n';
  const urls = PAGES.map(p => `https://singlewideshane.com/${p.slug}/`);
  const once = updateSitemap(xml, urls);
  for (const u of urls) assert.equal(once.split(`<loc>${u}</loc>`).length - 1, 1);
  assert.equal(updateSitemap(once, urls), once);
});

test('photos are in the repo', () => {
  for (const f of PHOTOS) assert.ok(fs.statSync(new URL(`../website/life-changes/${f}`, import.meta.url)).size > 50000, f);
});
