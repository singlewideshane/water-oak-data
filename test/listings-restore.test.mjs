// Listings app: the Dec 29 restore fills in missing listings and leaves existing ones alone.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const html = fs.readFileSync(new URL('../app/src/index.html', import.meta.url), 'utf8');
const snap = JSON.parse(fs.readFileSync(new URL('../data/restore-2026-12-29.json', import.meta.url), 'utf8'));
const fn = name => html.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}\\n`))[0];
const normAddr = html.match(/const normAddr = [\s\S]*?filter\(Boolean\);/)[0];
const load = state => new Function('state', `
  let i = 0; const uid = () => 'r' + i++, RESTORE_ID = 'restore-2026-12-29';
  const ymd = d => d.toLocaleDateString('en-CA');
  ${normAddr}
  ${fn('dayCountSet')}
  ${fn('restoreListings')}
  return restoreListings;`)(state);

test('rebuilds everything around the one listing left, once', () => {
  const state = { listings: [{ address: '118 E Pine Dr', status: 'active', mine: true }] };
  assert.equal(load(state)(snap), 5);
  assert.equal(state.listings.length, 6);
  assert.equal(state.listings.filter(l => l.status === 'active').length, 3);
  assert.equal(state.listings.find(l => l.status === 'sold').soldPrice, 85000);
  const norman = state.listings.find(l => l.address === '916 E. Norman St' && l.status === 'active');
  assert.equal(norman.calls.length, 4);
  assert.equal(load(state)(snap), 0);
  assert.equal(state.listings[0].mine, true);
});
