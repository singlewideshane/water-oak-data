// Morning report: a listing Shane marked off market in stats.json is not counted, even if the live check lists it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collect } from '../website/build-market.mjs';

const today = new Date().toISOString().slice(0, 10);
const live = { date: today, pending: [], owner_active: [
  { address: '219 Littler Ln', price: 159000, source: 'Zillow FSBO' },
  { address: '916 E Norman St', price: 84000, source: 'Zillow FSBO' },
] };

test('off-market listing in stats.json is dropped from the live check', () => {
  const stats = { listings: [
    { address: '219 Littler Ln', status: 'off', listPrice: 159000, offDate: '2026-11-29' },
    { address: '916 E Norman St', status: 'active', listPrice: 84000 },
  ] };
  const addrs = collect({ stats, live }).map(h => h.address);
  assert.ok(!addrs.includes('219 Littler Ln'));
  assert.ok(addrs.includes('916 E Norman St'));
});

test('active listing is still counted from the live check', () => {
  const stats = { listings: [{ address: '219 Littler Ln', status: 'active', listPrice: 159000 }] };
  assert.ok(collect({ stats, live }).some(h => h.address === '219 Littler Ln'));
});

test('manual FSBO sighting with only a street name and no price is counted', () => {
  const manual = [{ address: 'Holly Cir (house number unknown)', price: '', status: 'active', source: 'FSBO sign (seen by Shane)', date_seen: today }];
  const h = collect({ stats: { listings: [] }, manual }).find(x => x.address.startsWith('Holly Cir'));
  assert.ok(h);
  assert.equal(h.price, null);
});

test('street-only names from other sources are still ignored', () => {
  const live2 = { date: today, pending: [], owner_active: [{ address: 'Holly Cir', price: 90000 }] };
  assert.ok(!collect({ stats: { listings: [] }, live: live2 }).some(x => x.address === 'Holly Cir'));
});
