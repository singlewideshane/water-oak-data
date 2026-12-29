import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { visibleText, applyEditorial } from '../website/editorial.mjs';
import { isNewHome, NEW_HOME } from '../website/new-home.mjs';

const home = fs.readFileSync(NEW_HOME, 'utf8');
const live = fs.readFileSync(new URL('./fixtures/live-home-2026-11-29.html', import.meta.url), 'utf8');
const NAMED = { amp: '&', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c', middot: '\u00b7', rarr: '\u2192', larr: '\u2190', nbsp: ' ', mdash: '\u2014', ndash: '\u2013', hellip: '\u2026' };
const decode = t => t.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/g, (m, n) => NAMED[n] ?? m);
const words = html => visibleText(html).map(decode);
const count = arr => arr.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map());
const body = html => html.slice(html.indexOf('<body'));
// Wording Shane asked to change after the snapshot was taken.
const APPROVED = [['flat fee · No commission · You stay the seller', 'flat fee · No commission'],
  ['Bringing FSBO Back to Life', 'A New Way to Sell in Water Oak'], // Shane picked the new video title, Dec 6
  ['Always testing better data and better ways to get Water Oak for-sale-by-owner homes seen and sold.', 'Always testing better data and better ways to get Water Oak homes seen and sold.'], // and its line, Dec 6
  ["SingleWideShane is independent and is not affiliated with, endorsed by, or acting on behalf of Sun Communities, Water Oak Country Club Estates, or its sales office. Information on this site is general guidance only. Please confirm rules, fees, and lease terms directly with the community.", "SingleWideShane is independent and is not affiliated with, endorsed by, or acting on behalf of Sun Communities, Water Oak Country Club Estates, or its sales office. Information on this site is general guidance only."]];
const REMOVED = ['SEE HOW WE DID IT', 'No contracts', 'Thinking about selling your home in Water Oak?', 'You Inherited It. Now What?', '1:15', 'Why Some Listings Get Ignored', '0:26', 'Putting a home online is the easy part. Standing out from every other home for sale on the same streets takes more than a few phone photos.', 'You’re not moving in. You can’t carry two sets of bills. The home needs to sell, and I can help you get it done.']; // Dec 6: Shane removed the inherited video // No contracts: Shane removed it from the price card, Nov 29. Thinking about...: Shane cut it so the hero says Water Oak once, Nov 29 (published Dec 6)
// Dec 5, 2026: Shane removed the second (lower) "Think of it like this" box; the first one, under his bio, stays.
export const SECOND_THINK_BOX = ['Think of it like this.', 'You’re', 'the seller.', 'I’m', 'your broker.', 'You make the decisions. You sign everything.',
  'I’m a licensed mobile home broker with a real estate background, and I handle the listing, marketing, and buyers for your Water Oak home.'];
REMOVED.push(...SECOND_THINK_BOX);
// Dec 6, 2026: Shane's broker rewording of "Why I built this" and the Think box (no "now"/"then" framing).
export const DEC6_OLD = ['I help with the strategy, coordination, and details from start to finish.',
  'With my background in real estate, construction, landscaping, and photography, I started realizing I could help homeowners get their home ready to sell and feel more prepared throughout the process.',
  'Every home teaches me something new, and I pass it on to the next Water Oak homeowner selling their own home.',
  'Now, as a licensed mobile home broker, I can handle the whole sale for you.'];
export const DEC6_NEW = ['I handle the pricing, marketing, buyers, and paperwork from start to finish.',
  'With my background in real estate, construction, landscaping, and photography, I started realizing I could help my neighbors sell their homes the right way.',
  'Every home teaches me something new, and I bring it to the next Water Oak home I sell.'];
REMOVED.push(...DEC6_OLD);
// Dec 6, 2026: Shane removed the "$900 flat fee · No commission" line under the hero question (price card keeps it).
const HERO_PRICE = ['$900', 'flat fee · No commission'];
// Dec 6, 2026: same words, split so the swoosh sits under the last line only.
REMOVED.push('didn’t cost you thousands?');
DEC6_NEW.push('didn’t', 'cost you thousands?');
// Dec 5, 2026: "Why Some Listings Get Ignored" is 26 seconds long; its label said 0:45.
const FIXED_LABELS = ['0:26', '0:50']; // 0:50 = Dec 6 replacement "Before You Pay Thousands" video (both spots)
// Broker wording (approved Nov 25, 2026; put in Dec 5, 2026 once license BH/1155083/1 came through).
const BROKER_OLD = [
  "I bring real estate experience from my years as a Texas Realtor, along with a background in construction, landscaping, and photography. I help you get your home ready and looking its best, so you can",
  "sell it like a pro.",
  "I’m your personal consultant.",
  "Hey realtors, I know FSBOs can sometimes be a headache. I come from a real estate background, so when you bring a buyer, you’re not navigating the deal alone. I help the homeowner stay prepared and organized so things keep moving.",
  "My approach is a little different. I focus on getting homes noticed, and when a realtor brings a buyer, we work together to make things happen.",
  "I help make working with a homeowner feel just as easy as working with another agent.",
  "Have a buyer? The homeowner welcomes you. Let’s make the next deal a smooth one.",
  "“I usually avoid FSBOs. This one was a totally different experience.”",
  "Continued working behind the scenes, making adjustments and keeping the process moving toward an accepted offer.",
  "My FSBO approach didn’t just match the market. It beat it by",
  "Send me your address. I’ll look at the Water Oak market and give you a realistic price range to consider.",
  "your consultant.",
  "I have a real estate background, and I use that experience to help you navigate selling your own Water Oak home.",
  "I’m behind the scenes doing the research, marketing, and paperwork that keep the sale moving.",
  "I’m Shane. I live in Water Oak, and I help Water Oak homeowners sell their own homes. I’m behind the scenes doing the research, marketing, and paperwork that keep the sale moving. I only work in Water Oak, with just a few homeowners at a time.",
  "A $900 flat fee, paid when we start working together. No commission, no contracts, and it’s the same whether or not your home sells.",
  "How are you different from a traditional agent?",
  "I’m a consultant, not an agent. You stay the seller and make the calls. I bring the pricing research, photography, listing copy, marketing, and updates on what buyers are doing, for one flat fee instead of a commission.",
  "No. I’m not a licensed real estate agent, and I don’t act as one. What I offer is consulting. You can read the full details in the disclosure below.",
  "Presentation and prep guidance. Not Florida brokerage representation.",
  "Independent consulting disclosure",
  "SingleWideShane provides flat-fee consulting services to homeowners who choose to sell their own manufactured homes. SingleWideShane does not buy or sell manufactured homes, take ownership or title to homes, or act as a real estate broker, real estate agent, or manufactured home dealer. The homeowner remains the seller of record, makes all sale decisions, and signs all transaction documents. Fees paid to SingleWideShane are for consulting services only and are not commissions or percentages of the sale price.",
];
export const BROKER_NEW = [
  "Lot rent, fees, and park rules can change. Please confirm rules, fees, and lease terms directly with the Water Oak management office.", // footer line, Dec 5
  "Lic. #BH/1155083/1",
  "Continued making adjustments and keeping the process moving toward an accepted offer.",
  "My approach didn’t just match the market. It beat it by",
  "I bring real estate experience from my years as a Texas Realtor, along with a background in construction, landscaping, and photography. I get your home ready, looking its best, and marketed everywhere Water Oak buyers are looking.",
  "I’m your broker.",
  "Hey realtors, bring me your buyer. I’m a licensed mobile home broker who lives in Water Oak and knows this market. I’ll make the deal easy, and I’ll get it to the finish line with you.",
  "“This one was a totally different experience.”",
  "Send me your address. I’ll look at recent Water Oak sales, including MLS data, and give you a realistic price range.",
  "your broker.",
  "I’m a licensed mobile home broker with a real estate background, and I handle the listing, marketing, and buyers for your Water Oak home.",
  "I handle the research, marketing, and paperwork that keep your sale moving.",
  "I’m Shane, a licensed mobile home broker, and Water Oak is the only neighborhood I work in. I live here, I track this market every day, and I handle pricing, photos, marketing, and buyers for my neighbors selling their homes.",
  "A $900 flat fee, paid only when your home sells. No commission, and if it doesn’t sell, you don’t owe me anything.",
  "How are you different?",
  "I only work in Water Oak, I live here, and I charge one flat fee instead of a commission.",
  "Yes. I’m a licensed Florida mobile home broker, license number BH/1155083/1. That’s the license for selling manufactured homes on leased land like Water Oak.",
];
REMOVED.push(...BROKER_OLD);
// Dec 7, 2026: Shane's top-to-bottom homepage pass (voice session): wording swaps, "Think of it like this"
// box removed, "What's Selling" cards removed (eyebrow + aerial photo kept), photo-intake steps removed.
export const DEC7_OLD = ['With my background in real estate, construction, landscaping, and photography, I started realizing I could help my neighbors sell their homes the right way.',
  'I handle the research, marketing, and paperwork that keep your sale moving.',
  'I live right here in Water Oak.',
  'I bring real estate experience from my years as a Texas Realtor, along with a background in construction, landscaping, and photography. I get your home ready, looking its best, and marketed everywhere Water Oak buyers are looking.',
  'Think of it like this…', 'You’re the seller.', 'I’m your broker.', 'your broker.', 'You make the decisions.', 'I handle the pricing, marketing, buyers, and paperwork from start to finish.',
  'Hey realtors, bring me your buyer. I’m a licensed mobile home broker who lives in Water Oak and knows this market. I’ll make the deal easy, and I’ll get it to the finish line with you.',
  'What’s Selling', 'in Water Oak Right Now.', 'I track the Water Oak market so you can make informed decisions about selling your home.',
  'Inventory', 'Competing homes and active inventory across Water Oak.', 'Price Changes', 'Price changes and market activity, so you have current information when choosing your price.',
  'Buyer Activity', 'Inquiries and buyer response, so you can see what’s working and what may need to change.', 'Views & Saves', 'How your home is performing online, from the day the listing goes live.',
  'See this week’s market',
  'Develop a pricing strategy for your Water Oak home.', 'Develop a marketing strategy for your home.',
  'I monitor views, saves, inquiries, and market changes to see how your home is performing.',
  'I regularly review the numbers, buyer response, and competition to identify what’s working and what may need to change.',
  'Send me your address. I’ll look at recent Water Oak sales, including MLS data, and give you a realistic price range.',
  'Send a few photos and I’ll take a look. I’ll give you honest feedback and explain your options.',
  'Send a few photos', 'Exterior, kitchen, living area, main bedroom, or anything you’re unsure about.', 'I’ll take a look',
  'I’ll review the photos and give you honest feedback.', 'Get clear next steps', 'I’ll explain your options so you can make the best decision.'];
export const DEC7_NEW = ['With my background in real estate, construction, landscaping, and photography, I started realizing I could help my neighbors sell their homes.',
  'I don’t sell homes everywhere. I only sell them here.',
  'Develop a strategic price for your home.', 'Build a creative marketing plan for your home.',
  'I built my own tools to track how buyers respond to your home, in real time.',
  'A listing isn’t set and forget. I keep fine-tuning it until it sells.',
  'I live right here in Water Oak',
  ', and as a licensed Florida mobile home broker, it’s the only neighborhood I work. I bring years of real estate experience from Texas, along with a background in construction, landscaping, and photography. I see your home through a builder’s eye and a photographer’s lens, then put it in front of every buyer looking in Water Oak.',
  'Hey Realtors, bring me your buyers. I’ll make the deal easy, and I’ll get it to the finish line with you.',
  'See what’s selling now',
  'Send me your address. I’ll run it against real Water Oak sales and give you a realistic price range.',
  'Send a few photos. I’ll take a look.'];
REMOVED.push(...DEC7_OLD);
// Dec 12, 2026: Shane removed every "$0 spent on advertising" line from the 725 Sutton card and case study.
export const DEC12_OLD = ['$0', 'spent on advertising.', 'Spent on Advertising.',
  'Updated the presentation, refreshed the listing, and expanded exposure through no-cost online channels and local groups without spending on advertising.',
  'The Result: Sold. $0 Spent on Advertising.'];
export const DEC12_NEW = ['Updated the presentation, refreshed the listing, and expanded exposure through no-cost online channels and local groups.',
  'The Result: Sold.'];
REMOVED.push(...DEC12_OLD);
// Dec 29, 2026: price card (Shane picked version A): top "Flat fee" label gone, second line reworded.
const DEC29_NEW = ['Flat fee. Save $$$'];
REMOVED.push('Flat fee');
const approve = arr => arr.filter(t => !REMOVED.includes(t)).map(t => APPROVED.reduce((x, [from, to]) => (x === from ? to : x), t));

test('new homepage has its marker; the old one does not', () => {
  assert.ok(isNewHome(home));
  assert.ok(!isNewHome(live));
});

test('every word on the live homepage is still on the new one', () => {
  const have = count(words(body(home)));
  const missing = [];
  for (const [t, n] of count(approve(words(body(live))))) if ((have.get(t) || 0) < n - (t === '0:45' ? 3 : 0) - (HERO_PRICE.includes(t) ? 1 : 0)) missing.push(t); // one 0:45 label was really 0:26; two are now the 0:50 video
  assert.deepEqual(missing, []);
});

test('no new wording on the homepage', () => {
  const was = count(approve(words(body(live))));
  const added = [...count(words(body(home))).keys()].filter(t => !was.has(t) && !BROKER_NEW.includes(t) && !DEC6_NEW.includes(t) && !DEC7_NEW.includes(t) && !DEC12_NEW.includes(t) && !DEC29_NEW.includes(t) && !FIXED_LABELS.includes(t));
  assert.deepEqual(added, []);
});

test('keeps Google Analytics, search verification and the business info', () => {
  assert.match(home, /googletagmanager\.com\/gtag\/js\?id=G-D3LJPYPN20/);
  assert.match(home, /google-site-verification/);
  assert.match(home, /application\/ld\+json/);
  assert.match(home, /<title>SingleWideShane \| Water Oak Country Club Estates Homes for Sale, Lady Lake FL<\/title>/);
});

test('forms are real (Netlify), not preview stubs', () => {
  for (const name of ['home-worth', 'photo-intake', 'seller-packet-request']) {
    assert.match(home, new RegExp(`<form data-netlify="true"[^>]*name="${name}"`));
    assert.match(home, new RegExp(`<input[^>]*name="form-name"[^>]*value="${name}"`));
  }
  assert.doesNotMatch(home, /Preview only|noindex|preview-flag/);
});

test('uses the live site files: photos, logo, videos, market data', () => {
  assert.match(home, /assets\/window-sign\.jpg/);
  assert.match(home, /assets\/hero-porch\.jpg/);
  assert.match(home, /logo-wordmark\.png/);
  assert.match(home, /\/api\/video-views/);
  assert.match(home, /raw\.githubusercontent\.com\/SinglewideSHANE\/water-oak-data\/main\/data\/water-oak-market\.json/);
  assert.match(home, /<!-- hero-no-streak -->/);
});

test('the old editorial step leaves the new homepage alone', () => {
  const r = applyEditorial(home);
  assert.equal(r.changed, false);
  assert.equal(r.html, home);
});

test('no "Think of it like this" box (Shane cut it Dec 7), and the About menu link still lands on a section', () => {
  assert.equal((body(home).match(/Think of it like this/g) || []).length, 0);
  assert.doesNotMatch(home, /roles-title/);
  assert.equal((home.match(/ id="about"/g) || []).length, 1);
  assert.match(home, /<section class="ed-intro" id="about">/);
});

test('videos stay in their box and only one plays at a time', () => {
  assert.match(home, /\.short-video\{display:block;width:100%!important/);
  assert.match(home, /document\.querySelectorAll\('video'\)\.forEach\(function\(v\)\{v\.pause\(\);\}\)/);
  assert.match(home, /hawaii-to-water-oak\.mp4\?v=2026-12-06"[\s\S]{0,500}?<span class="duration">0:35<\/span>/);
});

test('broker wording is in, consultant wording is out', () => {
  const text = words(body(home)).join(' ');
  for (const t of [...BROKER_NEW.filter(t => !SECOND_THINK_BOX.includes(t) && !DEC7_OLD.includes(t)), ...DEC6_NEW.filter(t => !DEC7_OLD.includes(t)), ...DEC7_NEW]) assert.ok(text.includes(t), t);
  assert.doesNotMatch(body(home).replace(/<script[\s\S]*?<\/script>/g, ''), /consult/i);
  assert.equal((home.match(/Lic\. #BH\/1155083\/1/g) || []).length, 5); // header, case study, price card, contact, footer
});

test('second Short: new video file and title, same cover and length', () => {
  assert.ok(home.includes('data-video-poster="assets/videos/fsbo-back-to-life.jpg" data-video-src="assets/videos/fsbo-back-to-life.mp4?v=2026-12-06"'));
  assert.ok(home.includes('<h3>A New Way to Sell in Water Oak</h3>'));
  assert.ok(!home.includes('Bringing FSBO Back to Life'));
  assert.ok(home.includes('<span class="duration">0:29</span>'));
});

test('From Hawaii to Water Oak: new file with the logo, same cover, title and length', () => {
  assert.ok(home.includes('data-video-poster="assets/videos/hawaii-to-water-oak.jpg" data-video-src="assets/videos/hawaii-to-water-oak.mp4?v=2026-12-06"'));
  assert.ok(home.includes('<h3>From Hawaii to Water Oak</h3>'));
});

test('videos 4 and 5 (Inherited, Listings Ignored) are gone', () => {
  assert.ok(!home.includes('listed-not-sold'));
  assert.ok(!home.includes('inherited-now-what'));
  assert.ok(!home.includes('You Inherited It'));
});

test('no "$0 spent on advertising" wording left on the homepage (Dec 12, 2026)', () => {
  assert.doesNotMatch(body(home), /advertising/i);
  assert.doesNotMatch(body(home), /\$0/);
});
