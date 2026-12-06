// Read-only check of the LIVE singlewideshane.com in a real Chrome (phone + desktop):
// every link and button on every page goes somewhere real, the menu and packet buttons open,
// and every video loads, plays, keeps its box size, and only one plays at a time.
// Writes check/report.json and screenshots. Changes nothing on the site.
import fs from 'node:fs';
import { chromium, devices } from 'playwright';

const ORIGIN = process.env.SITE || 'https://singlewideshane.com';
const PAGES = ['/', '/water-oak-market/', '/living-in-water-oak/', '/water-oak-updates', '/water-oak-2027-costs/'];
const VIEWS = ['market-report', 'living-in-water-oak', 'water-oak-updates', 'water-oak-2027-costs'];
fs.mkdirSync('check', { recursive: true });
const report = { problems: [], videos: [], links: {}, notes: [] };
const bad = (m) => { report.problems.push(m); console.log('PROBLEM:', m); };
const statusCache = new Map();
async function status(url) {
  if (statusCache.has(url)) return statusCache.get(url);
  let s;
  try { const r = await fetch(url, { method: 'GET', redirect: 'follow' }); s = r.status; await r.body?.cancel(); } catch (e) { s = 'error ' + e.message; }
  statusCache.set(url, s); return s;
}

const browser = await chromium.launch({ channel: 'chrome' });
for (const [label, ctxOpts] of [['phone', devices['iPhone 13']], ['desktop', { viewport: { width: 1280, height: 900 } }]]) {
  const ctx = await browser.newContext({ ...ctxOpts, ...(label === 'phone' ? { defaultBrowserType: undefined } : {}) });
  for (const p of PAGES) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    const resp = await page.goto(ORIGIN + p + '?check=' + Date.now(), { waitUntil: 'networkidle' }).catch((e) => ({ status: () => e.message }));
    if (resp.status() !== 200) { bad(`${label} ${p}: page status ${resp.status()}`); await page.close(); continue; }
    await page.waitForTimeout(2500);
    const links = await page.$$eval('a[href]', (as) => as.map((a) => ({ href: a.getAttribute('href'), text: (a.textContent || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60) })));
    const ids = new Set(await page.$$eval('[id]', (els) => els.map((e) => e.id)));
    const names = new Set(await page.$$eval('a[name]', (els) => els.map((e) => e.name)));
    report.links[label + ' ' + p] = links.length;
    for (const l of links) {
      const h = l.href;
      if (h.startsWith('tel:') || h.startsWith('sms:')) { if (/631|808/.test(h) && !/^(tel|sms):\+18086319258$/.test(h)) bad(`${label} ${p}: "${l.text}" uses ${h}`); continue; }
      if (h.startsWith('mailto:')) continue;
      if (h.startsWith('#')) {
        const t = h.slice(1);
        if (t && !ids.has(t) && !names.has(t) && !VIEWS.includes(t) && t !== 'top') bad(`${label} ${p}: "${l.text}" points to ${h}, which isn't on the page`);
        continue;
      }
      const u = new URL(h, ORIGIN + p);
      if (u.hash && u.origin === ORIGIN && u.pathname === '/' && !['', '#'].includes(u.hash)) {
        const t = u.hash.slice(1);
        if (!VIEWS.includes(t)) report.notes.push(`${p} link to /${u.hash}`);
      }
      const s = await status(u.href.split('#')[0]);
      if (s !== 200) bad(`${label} ${p}: "${l.text}" -> ${u.href} gives ${s}`);
    }
    // images and video files referenced on the page
    const media = await page.$$eval('img[src],[data-video-src],[data-video-poster],source[src],video[src]', (els) => els.flatMap((e) => [e.getAttribute('src'), e.getAttribute('data-video-src'), e.getAttribute('data-video-poster')].filter(Boolean)));
    for (const m of new Set(media)) { if (m.startsWith('data:')) continue; const s = await status(new URL(m, ORIGIN + p).href); if (s !== 200) bad(`${label} ${p}: file ${m} gives ${s}`); }
    if (errs.length) bad(`${label} ${p}: page errors: ${[...new Set(errs)].join(' | ').slice(0, 400)}`);

    if (p === '/') {
      // menu button (phone bottom bar / header)
      const mb = page.locator('#menuBtn');
      if (await mb.isVisible()) {
        await mb.click(); await page.waitForTimeout(500);
        if (await page.locator('#navSheet').isHidden()) bad(`${label}: menu button doesn't open the menu`);
        await page.screenshot({ path: `check/${label}-menu.png` });
        // each menu link closes the menu and lands somewhere
        const n = await page.locator('#navSheet a').count();
        for (let i = 0; i < n; i++) {
          if (!(await page.locator('#navSheet.open').count())) { await mb.click(); }
          const opened = await page.locator('#navSheet.open').waitFor({ timeout: 4000 }).then(() => true, () => false);
          await page.waitForTimeout(400);
          const a = page.locator('#navSheet a').nth(i);
          const href = await a.getAttribute('href'); const txt = (await a.textContent()).trim();
          if (!opened) { bad(`${label}: menu didn't open (try ${i + 1}, before "${txt}")`); await page.screenshot({ path: `check/${label}-menu-fail-${i + 1}.png` }); }
          if (!href.startsWith('#')) { await page.goto(ORIGIN + '/?check=' + Date.now(), { waitUntil: 'networkidle' }); await page.waitForTimeout(2500); continue; }
          const clicked = await a.click({ timeout: 5000 }).then(() => true, () => false);
          if (!clicked) { bad(`${label}: couldn't tap menu "${txt}"`); await page.screenshot({ path: `check/${label}-menu-tap-fail-${i + 1}.png` }); await page.goto(ORIGIN + '/?check=' + Date.now(), { waitUntil: 'networkidle' }); await page.waitForTimeout(2500); continue; }
          await page.waitForTimeout(900);
          const tgt = href.slice(1);
          const ok = VIEWS.includes(tgt) ? await page.locator(`body.v-${tgt}`).count() : await page.evaluate((t) => { const el = document.getElementById(t); if (!el) return false; const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && el.offsetParent !== null; }, tgt);
          if (!ok) bad(`${label}: menu "${txt}" (${href}) doesn't land on a visible section`);
          await page.goto(ORIGIN + '/?check=' + Date.now(), { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
        }
      } else report.notes.push(`${label}: menu button not visible`);
      // seller packet button opens the form
      const pk = page.locator('[data-open-packet]').first();
      if (await pk.count()) {
        await pk.scrollIntoViewIfNeeded(); await pk.click(); await page.waitForTimeout(700);
        const open = await page.evaluate(() => { const f = document.getElementById('seller-packet-request'); return f && (f.classList.contains('is-open') || f.offsetHeight > 50); });
        if (!open) bad(`${label}: "Request packet" button doesn't open the form`);
      }
      // videos
      await page.goto(ORIGIN + '/?check=' + Date.now(), { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
      const n = await page.locator('button.short-media').count();
      for (let i = 0; i < n; i++) {
        const btn = page.locator('button.short-media').first(); // each click replaces the button with a video
        const name = (await btn.getAttribute('aria-label')).replace(/^Play: /, '');
        const src = await btn.getAttribute('data-video-src');
        const dur = await btn.locator('.duration').textContent().catch(() => '');
        await btn.scrollIntoViewIfNeeded();
        const before = await btn.boundingBox();
        await page.waitForTimeout(800);
        const cover = await btn.evaluate((b) => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && !b.contains(e) ? (e.tagName + '.' + e.className + ' "' + (e.textContent || '').trim().slice(0, 40) + '" in #' + (e.closest('section') || {}).id) : null; });
        if (cover) { bad(`${label}: video "${name}" is covered by ${cover}, so a tap doesn't reach it`); await page.screenshot({ path: `check/${label}-covered-${i + 1}.png` }); }
        const ok = await btn.click({ timeout: 5000 }).then(() => true, () => false);
        if (!ok) await btn.click({ force: true });
        await page.waitForTimeout(3500);
        const info = await page.evaluate((s) => {
          const all = [...document.querySelectorAll('video')];
          const v = all.find((x) => x.getAttribute('src') === s && !x.closest('[data-done]')) || all.find((x) => x.getAttribute('src') === s);
          const r = v.getBoundingClientRect();
          const playing = all.filter((x) => !x.paused && !x.ended).map((x) => x.getAttribute('src'));
          v.parentElement.setAttribute('data-done', '');
          return { w: v.videoWidth, h: v.videoHeight, duration: Math.round(v.duration), boxW: Math.round(r.width), boxH: Math.round(r.height), t: v.currentTime, error: v.error && v.error.code, playing };
        }, src);
        await page.screenshot({ path: `check/${label}-video-${i + 1}.png` });
        const row = { view: label, name, src, labelDuration: dur, ...info, boxBefore: before && { w: Math.round(before.width), h: Math.round(before.height) } };
        report.videos.push(row);
        if (info.error) bad(`${label}: video "${name}" fails to load (error ${info.error})`);
        if (!(info.t > 0.5)) bad(`${label}: video "${name}" didn't start playing`);
        if (info.playing.length > 1) bad(`${label}: starting "${name}" left ${info.playing.length} videos playing at once`);
        if (before && Math.abs(info.boxH - before.height) > 8) bad(`${label}: video "${name}" box jumps from ${Math.round(before.height)}px to ${info.boxH}px tall when it starts`);
        const [mm, ss] = (dur || '0:0').split(':').map(Number);
        if (dur && Math.abs(mm * 60 + ss - info.duration) > 3) bad(`${label}: "${name}" says ${dur} but the video is ${Math.floor(info.duration / 60)}:${String(info.duration % 60).padStart(2, '0')}`);
      }
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync('check/report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
