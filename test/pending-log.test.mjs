import assert from 'node:assert/strict';
import { test } from 'node:test';
import { update, reportLines } from '../website/pending-log.mjs';

const home = (key, pending) => ({ key, address: key, price: 50000, source: 'Sun', pending });

test('logs each home once, on the first day it is seen pending', () => {
  let log = { started: '2026-11-15', pendings: {} };
  log = update(log, [home('1 a', true), home('2 b', false)], '2026-12-02');
  log = update(log, [home('1 a', true), home('2 b', true)], '2026-12-05');
  assert.equal(log.pendings['1 a'].date, '2026-12-02');
  assert.equal(log.pendings['2 b'].date, '2026-12-05');
  // a pending that falls through and comes back keeps its first date; nothing is ever removed
  log = update(log, [home('1 a', false)], '2026-12-06');
  log = update(log, [home('1 a', true)], '2026-12-09');
  assert.equal(log.pendings['1 a'].date, '2026-12-02');
  assert.equal(Object.keys(log.pendings).length, 2);
});

const log = { started: '2026-11-15', pendings: {
  'old 1': { date: '2026-11-15', baseline: true },          // already pending at start: not counted
  'nov a': { date: '2026-11-20' }, 'nov b': { date: '2026-11-28' },
  'dec a': { date: '2026-12-03' }, 'dec b': { date: '2026-12-21' }, 'dec c': { date: '2026-12-22' } } };
const market = { homes: {
  g1: { address: '9 Gone Rd', gone: true, goneDate: '2026-11-24' },
  g2: { address: '8 Gone Rd', gone: true, goneDate: '2026-12-10' },
  g3: { address: 'Dec A', gone: true, goneDate: '2026-12-15' },  // went pending first: not double counted
  g4: { address: '7 Old Rd', gone: true, goneDate: '2026-11-01' }, // before tracking began
  live: { address: '6 Here Rd', gone: false } } };

test('early in the month: last month not tracked by this date, so no up/down', () => {
  assert.deepEqual(reportLines(log, market, '2026-12-01'), [
    'New pendings in December so far: 0',
    'November total: 2 new pendings (counted from Nov 15)',
    'Left the list without showing pending: December so far 0, November 1']);
});

test('compares to the same date last month', () => {
  const lines = reportLines(log, market, '2026-12-21');
  assert.equal(lines[0], 'New pendings in December so far: 2 (November by this date: 1, up 1)');
  assert.equal(lines[2], 'Left the list without showing pending: December so far 1, November 1');
  assert.equal(reportLines(log, market, '2026-12-20')[0], 'New pendings in December so far: 1 (November by this date: 1, same)');
});

test('year rollover, full previous month, and short months', () => {
  const l = { started: '2026-11-15', pendings: { a: { date: '2026-12-05' }, b: { date: '2026-12-30' }, c: { date: '2027-01-02' } } };
  assert.deepEqual(reportLines(l, {}, '2027-01-03').slice(0, 2), [
    'New pendings in January so far: 1 (December by this date: 0, up 1)',
    'December total: 2 new pendings']);
  const f = { started: '2026-11-15', pendings: { a: { date: '2027-01-31' } } };
  assert.equal(reportLines(f, {}, '2027-03-31')[1], 'February total: 0 new pendings');
});

test('no log yet: report unchanged', () => {
  assert.deepEqual(reportLines(null, {}, '2026-12-01'), []);
});
