// Design-only homepage rework (preview): moves whole sections into a stronger order.
// Moves elements only; never edits text. Usage: node reorder.mjs <in.html> <out.html>
import fs from 'node:fs';
import { elementEnd, visibleText } from '../editorial.mjs';

function take(html, openRe, tag) {
  const m = openRe.exec(html); if (!m) throw new Error('not found: ' + openRe);
  const end = elementEnd(html, m.index, tag);
  return { html: html.slice(0, m.index) + html.slice(end), el: html.slice(m.index, end) };
}
export function reorder(src) {
  let h = src, t;
  const pull = (re, tag = 'section') => { t = take(h, re, tag); h = t.html; return t.el; };
  // case study lives inside the homes section: lift it out first
  const cs = pull(/<section class="cs" id="case-study"/);
  const intro = pull(/<section class="ed-intro"/);
  const roles = pull(/<section class="roles" id="about"/);
  const pricing = pull(/<section class="section pricing gp" id="pricing"/);
  const pres = pull(/<section class="section presentation pz" id="presentation"/);
  const homes = pull(/<section class="section homes" id="homes-for-sale"/);
  const market = pull(/<section class="section data" id="market"/);
  const worth = pull(/<section class="section worth" id="home-worth"/);
  const why = pull(/<section class="section story why" id="why"/);
  const shorts = pull(/<section class="section shorts" id="shorts"/);
  const intake = pull(/<section class="section intake" id="photo-intake"/);
  const basics = pull(/<section class="section basics" id="checklist"/);
  const faq = pull(/<section class="section faq" id="faq"/);
  const closing = pull(/<section class="closing"/);
  const band = /<section class="ed-band"[\s\S]*?<\/section>/.exec(h); if (!band) throw new Error('fee band not found');
  const at = band.index + band[0].length;
  const csBand = cs.replace('<section class="cs" id="case-study"', '<section class="cs pv-band" id="case-study"');
  const order = [csBand, intro, pricing, roles, pres, homes, market, worth, why, shorts, intake, basics, faq, closing];
  h = h.slice(0, at) + '\n' + order.join('\n') + h.slice(at);
  const a = visibleText(src).slice().sort(), b = visibleText(h).slice().sort();
  if (a.length !== b.length || a.some((x, i) => x !== b[i])) throw new Error('words changed: stopping');
  return h;
}
if (process.argv[2]) fs.writeFileSync(process.argv[3], reorder(fs.readFileSync(process.argv[2], 'utf8')));
