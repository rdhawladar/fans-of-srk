// Share image (1200×630) for every built story page: its drawn cover and title. Run after `npm --prefix site run build`.
// Usage: node tools/make-story-og.mjs   → site/dist/og/<bn|en>/<slug>.jpg
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT } from './lib.mjs';

const dist = path.join(ROOT, 'site/dist');
const executablePath = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'site/public/fonts', f)).toString('base64')})`;
const css = `@font-face{font-family:Serif;font-weight:700;src:${font('noto-serif-bengali-bengali-700-normal.woff2')};unicode-range:U+0964-0965,U+0980-09FF,U+200C-200D}
@font-face{font-family:Serif;font-weight:700;src:${font('noto-serif-bengali-latin-700-normal.woff2')};unicode-range:U+0-FF,U+2000-200B,U+200E-206F}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0a0a0a;color:#f5f1e6;font:700 40px Serif;display:grid;grid-template-columns:520px 1fr}
.c{height:630px;overflow:hidden}.c svg{height:630px;width:1120px;display:block}.t{padding:56px 52px;display:flex;flex-direction:column;justify-content:space-between}
h1{font-size:58px;line-height:1.42;text-wrap:balance}p{color:#d4af37;font-size:30px}`;
const jobs = [];
for (const [l, dir] of [['bn', 'stories'], ['en', 'en/stories']]) {
  const base = path.join(dist, dir);
  for (const slug of fs.readdirSync(base)) {
    const file = path.join(base, slug, 'index.html');
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    jobs.push({ l, slug, svg: html.match(/<svg class="cover"[\s\S]*?<\/svg>/)[0], title: html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1] });
  }
  fs.mkdirSync(path.join(dist, 'og', l), { recursive: true });
}
const total = jobs.length;
const browser = await puppeteer.launch({ executablePath, args: ['--no-sandbox'] });
try {
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630 });
    for (let j; (j = jobs.pop());) {
      // Restack the cover for a tall space: drawing on top, year below.
      await page.setContent(`<style>${css}</style><div class="c">${j.svg}</div><div class="t"><h1>${j.title}</h1><p>Fans of SRK</p></div>`);
      await page.evaluate(async () => {
        const svg = document.querySelector('.c svg'), panel = svg.querySelector('rect');
        const y = svg.querySelector('text'), g = svg.querySelector('g');
        svg.setAttribute('viewBox', '0 0 297 360'); svg.style.width = '520px';
        panel.setAttribute('x', 0); panel.setAttribute('width', 297); panel.setAttribute('height', 214);
        g.setAttribute('transform', 'translate(76 35) scale(1.2)');
        if (y) { y.setAttribute('x', 148); y.setAttribute('y', 325); y.setAttribute('font-size', 100); }
        else svg.querySelector(':scope > path')?.remove();
        await document.fonts.ready;
        const h = document.querySelector('h1'); let px = 58;
        while (h.offsetHeight > 430 && px > 34) h.style.fontSize = `${(px -= 4)}px`;
      });
      await page.screenshot({ path: path.join(dist, 'og', j.l, `${j.slug}.jpg`), type: 'jpeg', quality: 84 });
    }
  }));
} finally { await browser.close(); }
console.log(`✓ ${total} share images`);
