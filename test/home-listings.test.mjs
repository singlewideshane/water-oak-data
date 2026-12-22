import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { CARDS, PHOTOS, homeSection, addHomeSection, HOME_MARK, WHY } from '../website/home-listings.mjs';
import { NEW_HOME } from '../website/new-home.mjs';

const home = fs.readFileSync(NEW_HOME, 'utf8');

test('cards say exactly what Shane approved (Dec 11, 2026)', () => {
  const s = homeSection();
  for (const t of ['Homes for Sale', '$84,000', '916 E. Norman St.', '3 bed · 2.5 bath · 1,568 sq ft',
    '$165,000', '219 Littler Ln.', '2 bed · 2 bath · 1,456 sq ft', 'Two-car garage',
    '725 Sutton Street', 'From listed to pending in just <b>63 days</b>.', '<span class="hl-sold">Sold</span>'])
    assert.ok(s.includes(t), `missing "${t}"`);
  assert.equal(CARDS.length, 3);
  assert.equal(s.split('hl-sold"').length - 1, 1, 'one red Sold pill, on 725 Sutton only');
});

test('each photo is on its own card and exists, shown whole (no cropping)', () => {
  const s = homeSection();
  for (const f of PHOTOS) assert.ok(fs.existsSync(new URL(`../website/home-listings/${f}`, import.meta.url)), f);
  const order = ['916-e-norman.jpg', '$84,000', '219-littler.jpg', '$165,000', '725-sutton-sold.jpg', '725 Sutton Street'].map(t => s.indexOf(t));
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

test('only the 219 Littler card opens its MLS public view', () => {
  const s = homeSection();
  assert.equal(s.split('class="hl-card hl-link"').length - 1, 1);
  const a = s.slice(s.indexOf('<a class="hl-card hl-link"'), s.indexOf('</a>', s.indexOf('<a class="hl-card hl-link"')));
  assert.ok(a.includes('tchreq=5MEA6PAF4M73KT5AXFMVGYKVIM&amp;mp'));
  assert.ok(a.includes('219 Littler Ln.') && !a.includes('916 E. Norman') && !a.includes('725 Sutton'));
});
