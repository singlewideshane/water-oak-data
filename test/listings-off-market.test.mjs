// Listings app: "Take off market" status. Pulls the real functions out of app/src/index.html.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'app/src/index.html'), 'utf8');

function grab(name) {
  const start = html.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} not found`);
  let i = html.indexOf('{', start), depth = 0;
  for (; i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}' && --depth === 0) break;
  }
  return html.slice(start, i + 1);
}

const load = new Function(`
  const today = () => '2026-11-30';
  const cleanDate = v => /^\\d{4}-\\d{2}-\\d{2}$/.test(v) ? v : '';
  const CHANGE_TYPES = ['Incentive','Description','Photos','Other'];
  ${grab('daysBetween')}
  ${grab('dom')}
  ${grab('dayCountSet')}
  ${grab('applyLogEntry')}
  return { dom, applyLogEntry };
`);
const { dom, applyLogEntry } = load();

test('off-market listing stops the day count at the off-market date', () => {
  const l = { status: 'off', listDate: '2026-09-01', offDate: '2026-11-29' };
  assert.equal(dom(l), 89);
});

test('active listing still counts to today', () => {
  assert.equal(dom({ status: 'active', listDate: '2026-11-20' }), 10);
});

test('log entry with status "off" takes a listing off market on that date', () => {
  const l = { status: 'pending', listDate: '2026-09-01', listPrice: 50000, contractDate: '2026-11-01', contractPrice: 48000 };
  applyLogEntry({ id: 'x', date: '2026-11-29', listing: '219 Littler', status: 'off' }, l);
  assert.equal(l.status, 'off');
  assert.equal(l.offDate, '2026-11-29');
  assert.equal(l.contractDate, '');
  assert.equal(l.listPrice, 50000);
});

test('log entry never pulls a sold home back to off market', () => {
  const l = { status: 'sold', listDate: '2026-09-01', soldDate: '2026-10-01' };
  applyLogEntry({ id: 'y', date: '2026-11-29', status: 'off' }, l);
  assert.equal(l.status, 'sold');
});

test('the app has the button and keeps off-market homes out of the active lists', () => {
  assert.match(html, /id="offmkt">Take off market</);
  assert.equal((html.match(/l\.status !== 'sold' && l\.status !== 'off'/g) || []).length, 3);
});
