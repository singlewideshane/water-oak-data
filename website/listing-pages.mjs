// Listing pages for 916 E. Norman St and 118 E. Pine Dr (approved by Shane Jan 1, 2027 from the mockups).
// Copies each page and its 8 photos into the site and lists it in sitemap.xml for Google. Safe to re-run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PAGES = [
  { src: '916-e-norman', slug: '916-e-norman-st' },
  { src: '118-e-pine', slug: '118-e-pine-dr' },
];

export function addToSitemap(xml, slug) {
  const url = `https://singlewideshane.com/${slug}/`;
  if (xml.includes(`<loc>${url}</loc>`)) return xml;
  if (!xml.includes('</urlset>')) throw new Error('sitemap.xml has no </urlset>');
  return xml.replace('</urlset>', `  <url><loc>${url}</loc></url>\n</urlset>`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'site';
  const sm = path.join(dir, 'sitemap.xml');
  for (const { src, slug } of PAGES) {
    const from = path.join(HERE, 'listing-pages', src);
    fs.mkdirSync(path.join(dir, slug), { recursive: true });
    fs.mkdirSync(path.join(dir, 'assets', src), { recursive: true });
    fs.copyFileSync(path.join(from, 'index.html'), path.join(dir, slug, 'index.html'));
    for (let i = 1; i <= 8; i++) fs.copyFileSync(path.join(from, `${i}.jpg`), path.join(dir, 'assets', src, `${i}.jpg`));
    fs.writeFileSync(sm, addToSitemap(fs.readFileSync(sm, 'utf8'), slug));
    console.log(`${slug} listing page added and listed in sitemap.`);
  }
}
