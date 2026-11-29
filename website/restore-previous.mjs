// Puts back Shane's previous homepage and market report page (Nov 28, 2026) if the live copy still
// has the homepage redesign he rejected. Runs right after mirror.mjs. Does nothing once the
// previous pages are live, so later site updates keep working. Safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const isRedesign = html => html.includes('href="redesign.css"');
export const hasMovedCharts = html => html.includes('id="split"');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  const home = path.join(dir, 'index.html');
  const market = path.join(dir, 'water-oak-market', 'index.html');
  let n = 0;
  if (isRedesign(fs.readFileSync(home, 'utf8'))) { fs.copyFileSync(path.join(HERE, 'previous', 'index.html'), home); n++; }
  if (hasMovedCharts(fs.readFileSync(market, 'utf8'))) { fs.copyFileSync(path.join(HERE, 'previous', 'water-oak-market.html'), market); n++; }
  fs.rmSync(path.join(dir, 'redesign.css'), { force: true });
  console.log(n ? `Previous homepage/market page restored (${n} page(s)).` : 'Previous pages already live.');
}
