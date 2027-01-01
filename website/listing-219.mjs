// Listing page for 219 Littler Ln (approved by Shane Jan 1, 2027 from the mockup).
// Copies the page and its 8 photos into the site and lists it in sitemap.xml for Google. Safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const URL_219 = 'https://singlewideshane.com/219-littler-ln/';

export function addToSitemap(xml) {
  if (xml.includes(`<loc>${URL_219}</loc>`)) return xml;
  if (!xml.includes('</urlset>')) throw new Error('sitemap.xml has no </urlset>');
  return xml.replace('</urlset>', `  <url><loc>${URL_219}</loc></url>\n</urlset>`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  fs.mkdirSync(path.join(dir, '219-littler-ln'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets/219-littler'), { recursive: true });
  fs.copyFileSync(path.join(HERE, 'listing-219/index.html'), path.join(dir, '219-littler-ln/index.html'));
  for (let i = 1; i <= 8; i++) fs.copyFileSync(path.join(HERE, `listing-219/photos/${i}.jpg`), path.join(dir, `assets/219-littler/${i}.jpg`));
  const sm = path.join(dir, 'sitemap.xml');
  fs.writeFileSync(sm, addToSitemap(fs.readFileSync(sm, 'utf8')));
  console.log('219 Littler listing page added and listed in sitemap.');
}
