// Month-over-month pending tracker. Writes only data/pending_log.json.
// Each home is logged once, on the first day the robot sees it pending
// (from any source: Sun's site, MHVillage, the live check, Shane's own listings).
// The morning report reads the log and compares this month to last month.
import fs from 'node:fs';
import { collect, csvRows } from './build-market.mjs';
import { matchKey } from '../others.mjs';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

// Add every home that is pending now and not logged yet. Never removes anything.
export function update(log, homes, date) {
  const out = { ...log, pendings: { ...(log?.pendings || {}) } };
  for (const h of homes) {
    if (!h.pending || out.pendings[h.key]) continue;
    out.pendings[h.key] = { address: h.address, price: h.price || null, source: h.source, date };
  }
  return out;
}

const ym = d => d.slice(0, 7);
const prevMonth = m => { let [y, mo] = m.split('-').map(Number); mo--; if (!mo) { mo = 12; y--; } return `${y}-${String(mo).padStart(2, '0')}`; };
const lastDay = m => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo, 0)).getUTCDate(); };
const name = m => MONTHS[Number(m.slice(5, 7)) - 1];
const change = (now, then) => now === then ? 'same' : now > then ? `up ${now - then}` : `down ${then - now}`;

// Same day of last month (clamped: Mar 31 -> Feb 28).
function sameDayLastMonth(today) {
  const pm = prevMonth(ym(today));
  const day = Math.min(Number(today.slice(8, 10)), lastDay(pm));
  return `${pm}-${String(day).padStart(2, '0')}`;
}

// Lines for the morning email. `market` gives homes that left the list (Sun / RE/MAX,
// confirmed gone by the robot) so homes that vanish without ever showing pending are counted too.
export function reportLines(log, market, today) {
  const start = log?.started;
  if (!start) return [];
  const pend = Object.entries(log.pendings || {}).filter(([, p]) => !p.baseline);
  const pendKeys = new Set(Object.keys(log.pendings || {}));
  const left = Object.values(market?.homes || {})
    .filter(h => h.gone && h.goneDate && h.goneDate >= start && !pendKeys.has(matchKey(h.address || '')));
  const count = (rows, from, to) => rows.filter(d => d >= from && d <= to).length;
  const pDates = pend.map(([, p]) => p.date), lDates = left.map(h => h.goneDate);

  const m = ym(today), pm = prevMonth(m), same = sameDayLastMonth(today);
  const nowP = count(pDates, `${m}-01`, today);
  const nowL = count(lDates, `${m}-01`, today);
  const lines = [];
  if (same >= start) {
    const thenP = count(pDates, `${pm}-01`, same);
    lines.push(`New pendings in ${name(m)} so far: ${nowP} (${name(pm)} by this date: ${thenP}, ${change(nowP, thenP)})`);
  } else {
    lines.push(`New pendings in ${name(m)} so far: ${nowP}`);
  }
  if (`${pm}-${lastDay(pm)}` >= start) {
    const partial = start > `${pm}-01` ? ` (counted from ${name(pm).slice(0, 3)} ${Number(start.slice(8, 10))})` : '';
    lines.push(`${name(pm)} total: ${count(pDates, `${pm}-01`, `${pm}-31`)} new pendings${partial}`);
    lines.push(`Left the list without showing pending: ${name(m)} so far ${nowL}, ${name(pm)} ${count(lDates, `${pm}-01`, `${pm}-31`)}`);
  }
  return lines;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const read = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
  const today = new Date().toISOString().slice(0, 10);
  const market = read('data/market.json', null);
  if (!market || !Object.keys(market.homes || {}).length) { console.log('market.json missing or empty — pending log left unchanged.'); process.exit(0); }
  const homes = collect({ market, others: read('data/other_sellers.json', { homes: {} }),
    stats: read('data/stats.json', { listings: [] }),
    manual: fs.existsSync('data/fsbo_manual.csv') ? csvRows(fs.readFileSync('data/fsbo_manual.csv', 'utf8')) : [],
    live: read('data/live_check.json', null) });
  const log = read('data/pending_log.json', { started: today, pendings: {} });
  const out = update(log, homes, today);
  const added = Object.keys(out.pendings).length - Object.keys(log.pendings || {}).length;
  fs.writeFileSync('data/pending_log.json', JSON.stringify(out, null, 1) + '\n');
  console.log(`Pending log: ${added} new today, ${Object.keys(out.pendings).length} logged since ${out.started}`);
}
