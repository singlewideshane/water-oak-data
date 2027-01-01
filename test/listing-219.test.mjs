import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { addToSitemap, URL_219 } from '../website/listing-219.mjs';

const page = fs.readFileSync(new URL('../website/listing-219/index.html', import.meta.url), 'utf8');

test('page says what Shane approved', () => {
  for (const t of ['Two-car garage manufactured home in Water Oak Country Club Estates on leased land', '$165,000', 'Lic.&nbsp;#BH/1155083/1',
    "Some homes feel cramped and tight. This one doesn't.", 'Land lease fee $790/month', 'Woodmanor Custom 8804-CTB',
    'My State MLS #12111193', 'tel:+18086319258', 'AXFMVGYKVIM&amp;mp', 'href="/"', 'G-D3LJPYPN20'])
    assert.ok(page.includes(t), `missing "${t}"`);
  assert.ok(!/lot rent/i.test(page));
  assert.ok(!page.includes('9T620134'));
});

test('8 photos exist', () => {
  for (let i = 1; i <= 8; i++) {
    assert.ok(page.includes(`/assets/219-littler/${i}.jpg`));
    assert.ok(fs.existsSync(new URL(`../website/listing-219/photos/${i}.jpg`, import.meta.url)));
  }
});

test('sitemap lists the page once', () => {
  const once = addToSitemap('<urlset>\n</urlset>\n');
  assert.ok(once.includes(URL_219));
  assert.equal(addToSitemap(once), once);
});
