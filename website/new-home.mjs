// New homepage with the window-sign intro (approved by Shane Nov 29, 2026).
// Runs on the freshly copied LIVE site (after mirror.mjs): puts website/new-home/index.html in as the
// homepage and adds assets/window-sign.jpg. Every word from the live homepage is kept (see the test).
// Other pages are left exactly as they are live. Safe to re-run.
// Undo: Netlify > Deploys > pick the previous deploy > "Publish deploy".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const NEW_HOME_MARK = '<meta name="sws-home" content="window-sign-2026-11">';
export const isNewHome = html => html.includes(NEW_HOME_MARK);
export const NEW_HOME = path.join(HERE, 'new-home', 'index.html');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  const html = fs.readFileSync(NEW_HOME, 'utf8');
  if (!isNewHome(html)) throw new Error('new homepage is missing its marker');
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  fs.copyFileSync(path.join(HERE, 'new-home', 'window-sign.jpg'), path.join(dir, 'assets', 'window-sign.jpg'));
  // Dec 5, 2026: Shane's updated "Before You Pay Thousands" video (Shorts + under the market report).
  fs.copyFileSync(path.join(HERE, 'new-home', 'selling-your-water-oak-home.mp4'), path.join(dir, 'assets', 'selling-your-water-oak-home.mp4'));
  // Dec 6, 2026: Shane's updated "Bringing FSBO Back to Life" video (second Short), same cover picture.
  // The file is added by the "Website - fetch FSBO video" job; until then the live copy stays.
  const fsbo = path.join(HERE, 'new-home', 'fsbo-back-to-life.mp4');
  if (fs.existsSync(fsbo)) {
    fs.mkdirSync(path.join(dir, 'assets', 'videos'), { recursive: true });
    fs.copyFileSync(fsbo, path.join(dir, 'assets', 'videos', 'fsbo-back-to-life.mp4'));
  }
  // Dec 6, 2026: "From Hawaii to Water Oak" with Shane's logo added above the web address on the end card.
  // Made by the "Website - add logo to Hawaii video" job; until then the live copy stays.
  const hawaii = path.join(HERE, 'new-home', 'hawaii-to-water-oak.mp4');
  if (fs.existsSync(hawaii)) {
    fs.mkdirSync(path.join(dir, 'assets', 'videos'), { recursive: true });
    fs.copyFileSync(hawaii, path.join(dir, 'assets', 'videos', 'hawaii-to-water-oak.mp4'));
  }
  // Dec 7, 2026: rebuilt free seller packet (new logo, broker license line, larger type),
  // made by website/seller-pdf/build.py.
  fs.copyFileSync(path.join(HERE, 'seller-pdf', 'singlewideshane-seller-checklist.pdf'), path.join(dir, 'assets', 'singlewideshane-seller-checklist.pdf'));
  for (const f of ['hero-porch.jpg', 'hero-porch-mobile.jpg', 'logo-wordmark.png', 'logo-wordmark-dark.png'])
    if (!fs.existsSync(path.join(dir, 'assets', f))) throw new Error(`live site is missing assets/${f}`);
  console.log('New homepage (window-sign intro) in place.');
}
