// Morning email price-cut line. Reads data/market.json; never writes it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { cutsInLast7, priceCutLine } from '../website/price-cuts.mjs';

const home = prices => ({ prices: prices.map(([date, price]) => ({ date, price })) });

test('counts only step-downs inside the last 7 days', () => {
  const market = { homes: {
    a: home([['2026-11-20', 100], ['2026-11-26', 95], ['2026-11-30', 90]]), // both cuts in window
    b: home([['2026-11-01', 50], ['2026-12-01', 55]]),                       // raise, not a cut
    c: home([['2026-11-01', 80], ['2026-11-24', 70]]),                       // 8 days back, outside
    d: home([['2026-11-01', 60], ['2026-11-25', 58]]),                       // exactly 7th day, inside
    e: { gone: true, ...home([['2026-11-01', 40], ['2026-12-01', 35]]) }    // cut before leaving counts
  } };
  assert.equal(cutsInLast7(market, '2026-12-01'), 4);
  assert.equal(priceCutLine(market, '2026-12-01'), 'Price cuts in the last 7 days: 4');
});

test('cuts dated after today are not counted', () => {
  assert.equal(cutsInLast7({ homes: { a: home([['2026-11-30', 10], ['2026-12-02', 9]]) } }, '2026-12-01'), 0);
});

test('empty or missing data gives 0, never a crash', () => {
  assert.equal(cutsInLast7(null, '2026-12-01'), 0);
  assert.equal(cutsInLast7({ homes: { a: {}, b: null } }, '2026-12-01'), 0);
});

// Proof from stored data: Nov 25 - Dec 1 cuts were 209 Sanders Ln, 224 Bradley Ln,
// 309 Juniper Cir, 138 Evergreen Ln (Dec 1), 678 Cedar La, 735 Sutton St (Nov 27).
// 138 Evergreen was found by the Dec 1 evening scan, after this test was first written.
test('real data: 6 cuts in the week ending Dec 1, 2026', () => {
  const market = JSON.parse(fs.readFileSync('data/market.json', 'utf8'));
  assert.equal(cutsInLast7(market, '2026-12-01'), 6);
});
