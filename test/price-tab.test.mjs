import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const html = fs.readFileSync(new URL('../app/src/index.html', import.meta.url), 'utf8');
const src = html.match(/function recentSales\([\s\S]*?\n\}/)[0];
const recentSales = new Function(`${src}; return recentSales;`)();

test('newest verified sales first, rows with no sold price skipped', () => {
  const csv = 'address,a,b,c,d,sold_price,sold_date\n1 A St,,,,,50000,2026-01-02\n2 B St,,,,,,2026-05-01\n3 C St,,,,,70000,2026-03-01\n';
  assert.deepEqual(recentSales(csv, 3).map(x => x.address), ['3 C St', '1 A St']);
});

test('tabs are Listings, Sold, Price a home', () => {
  assert.match(html, />Listings<\/button>[\s\S]{0,80}>Sold<\/button>[\s\S]{0,80}>Price a home<\/button>/);
});
