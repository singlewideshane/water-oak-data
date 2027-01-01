import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { addToSitemap, PAGES } from '../website/listing-pages.mjs';

const read = src => fs.readFileSync(new URL(`../website/listing-pages/${src}/index.html`, import.meta.url), 'utf8');
const approved = {
  '916-e-norman': ['Large floor plan in Water Oak Country Club Estates', '3 bed, 2.5 bath manufactured home on leased land.', '$84,000', 'Land lease fee $743/month', 'AXBIVC2KYIU&amp;mp'],
  '118-e-pine': ['Turnkey, fully furnished home in Water Oak Country Club Estates', 'Furnishings included with an acceptable offer.', 'buy it as a possible rental property', '$87,900', 'Land lease fee $813/month', 'Furnished, turnkey with an acceptable offer', '12113288/'],
};

test('pages say what Shane approved', () => {
  for (const { src, slug } of PAGES) {
    const page = read(src);
    for (const t of [...approved[src], 'Lic.&nbsp;#BH/1155083/1', 'tel:+18086319258', 'href="/"', 'G-D3LJPYPN20', `https://singlewideshane.com/${slug}/`])
      assert.ok(page.includes(t), `${src} missing "${t}"`);
    assert.ok(!/lot rent|lanai|florida room/i.test(page.replace(/src="[^"]*"/g, '')), src);
  }
});

test('8 photos exist per page', () => {
  for (const { src } of PAGES) for (let i = 1; i <= 8; i++) {
    assert.ok(read(src).includes(`/assets/${src}/${i}.jpg`));
    assert.ok(fs.existsSync(new URL(`../website/listing-pages/${src}/${i}.jpg`, import.meta.url)));
  }
});

test('sitemap lists each page once', () => {
  for (const { slug } of PAGES) {
    const once = addToSitemap('<urlset>\n</urlset>\n', slug);
    assert.ok(once.includes(slug));
    assert.equal(addToSitemap(once, slug), once);
  }
});
