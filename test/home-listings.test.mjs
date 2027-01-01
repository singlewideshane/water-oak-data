import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { CARDS, PHOTOS, homeSection, addHomeSection, HOME_MARK, WHY } from '../website/home-listings.mjs';
import { NEW_HOME } from '../website/new-home.mjs';

const home = fs.readFileSync(NEW_HOME, 'utf8');

test('cards say exactly what Shane approved (Dec 11, 2026)', () => {
  const s = homeSection();
  for (const t of ['Homes for Sale', '$84,000', '916 E. Norman St.', '3 bed · 2.5 bath · 1,568 sq ft',
    '$165,000', '219 Littler Ln.', '2 bed · 2 bath · 1,456 sq ft', 'Two-car garage', 'Large floor plan', 'Open split floor plan',
    '$87,900', '118 E. Pine Dr.', '2 bed · 2 bath · 1,092 sq ft',
    '725 Sutton Street', 'From listed to pending in just <b>63 days</b>.', '<span class="hl-sold">Sold</span>'])
    assert.ok(s.includes(t), `missing "${t}"`);
  assert.equal(CARDS.length, 4);
  assert.equal(s.split('hl-sold"').length - 1, 1, 'one red Sold pill, on 725 Sutton only');
});

test('each photo is on its own card and exists, shown whole (no cropping)', () => {
  const s = homeSection();
  for (const f of PHOTOS) assert.ok(fs.existsSync(new URL(`../website/home-listings/${f}`, import.meta.url)), f);
  const order = ['916-e-norman-rooms.jpg', '$84,000', '219-littler.jpg', '$165,000', '118-e-pine.jpg', '$87,900', '725-sutton-sold.jpg', '725 Sutton Street'].map(t => s.indexOf(t));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(!/object-fit:\s*cover/.test(s));
});

test('section goes right before "Why I built this"; nothing else changes; safe to re-run', () => {
  const r = addHomeSection(home);
  assert.ok(r.changed);
  const at = r.html.indexOf(HOME_MARK), why = r.html.indexOf(WHY);
  assert.ok(at > 0 && at < why);
  assert.equal(r.html.slice(r.html.indexOf('</section>', at) + '</section>\n'.length, why), '');
  assert.equal(r.html.replace(homeSection(), ''), home);
  assert.equal(addHomeSection(r.html).html, r.html);
});

test('each for-sale card opens its own page (219 on this site, others on MLS); Sold card is not a link', () => {
  const links = homeSection().split('<a class="hl-card hl-link"').slice(1).map(x => x.slice(0, x.indexOf('</a>')));
  assert.equal(links.length, 3);
  assert.ok(links[0].includes('AXBIVC2KYIU&amp;mp') && links[0].includes('916 E. Norman St.'));
  assert.ok(links[1].includes('href="/219-littler-ln/">') && links[1].includes('219 Littler Ln.'));
  assert.ok(links[2].includes('/118-e-pine-dr-lady-lake-fl-32159/12113288/') && links[2].includes('118 E. Pine Dr.'));
  assert.ok(links.every(a => !a.includes('725 Sutton')));
});
