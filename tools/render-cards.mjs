// Renders photocard + carousel PNGs for every story: out/cards/<id>-<slug>/
// Usage: node tools/render-cards.mjs [storyId ...]
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, loadResolvedStories } from './lib.mjs';
import { photocard, carouselSlides, SIZE } from './cards-template.mjs';

const only = process.argv.slice(2);
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const stories = loadResolvedStories().filter((s) => !only.length || only.includes(s.id));

const browser = await puppeteer.launch({
  executablePath: chrome,
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none', '--allow-file-access-from-files'],
});
const page = await browser.newPage();
await page.setViewport({ width: SIZE.W, height: SIZE.H, deviceScaleFactor: 1 });

async function shot(html, dir, name) {
  const tmp = path.join(dir, `.${name}.html`);
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(dir, name + '.png') });
  fs.unlinkSync(tmp);
}

for (const s of stories) {
  const dir = path.join(ROOT, 'out/cards', `${s.id}-${s.slug}`);
  fs.mkdirSync(dir, { recursive: true });
  await shot(photocard(s), dir, 'photocard');
  const slides = carouselSlides(s);
  for (let i = 0; i < slides.length; i++) await shot(slides[i], dir, `carousel-${String(i + 1).padStart(2, '0')}`);
  console.log(`✓ ${s.id}: photocard + ${slides.length} carousel slides → ${path.relative(ROOT, dir)}`);
}
await browser.close();
