import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { isRedesign, hasMovedCharts } from '../website/restore-previous.mjs';
import { applyEditorial } from '../website/editorial.mjs';

const prev = fs.readFileSync(new URL('../website/previous/index.html', import.meta.url), 'utf8');
const prevMarket = fs.readFileSync(new URL('../website/previous/water-oak-market.html', import.meta.url), 'utf8');

test('saved previous homepage is the one Shane had: original headline, price card, glass buttons', () => {
  assert.ok(!isRedesign(prev));
  for (const t of ['What if selling your home in Water Oak <span class="uline">didn’t cost you thousands?</span>', '<p class="fee-amount">$900</p>',
    'Let’s sell your home.', '/glass-buttons.css?v=10', 'href="editorial.css"', "name='home-worth'", "name='photo-intake'", "name='seller-packet-request'",
    'raw.githubusercontent.com/SinglewideSHANE/water-oak-data']) assert.ok(prev.includes(t), t);
});

test('saved market page has no moved charts; older steps leave the restored homepage as it is', () => {
  assert.ok(!hasMovedCharts(prevMarket));
  assert.equal(applyEditorial(prev).changed, false);
  assert.ok(isRedesign('<link rel="stylesheet" href="redesign.css" />'));
});
