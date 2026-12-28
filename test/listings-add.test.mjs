// Listings app: a log entry with "add" creates the listing once.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const html = fs.readFileSync(new URL('../app/src/index.html', import.meta.url), 'utf8');
const log = JSON.parse(fs.readFileSync(new URL('../data/log.json', import.meta.url), 'utf8'));
const fn = name => html.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}\\n`))[0];
const normAddr = html.match(/const normAddr = [\s\S]*?filter\(Boolean\);/)[0];

const load = state => new Function('state', `
  const cleanDate = v => v || '', uid = () => 'x';
  ${normAddr}
  ${fn('addFromLog')}
  return addFromLog;`)(state);
const entry = log.entries.find(e => e.id === '2026-12-27-add-118-e-pine');

test('adds 118 E Pine when it is not on the phone', () => {
  const state = { listings: [{ address: '219 Littler Ln' }] };
  const rec = load(state)(entry);
  assert.equal(state.listings.length, 2);
  assert.equal(rec.listPrice, 87900);
  assert.equal(rec.status, 'active');
});

test('does not add a second copy if he already typed it in', () => {
  const state = { listings: [{ address: '118 East Pine Drive' }] };
  assert.equal(load(state)(entry), null);
  assert.equal(state.listings.length, 1);
});
