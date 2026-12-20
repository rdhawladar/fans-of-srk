// Generates the site's social preview image (1200x630) into site/public/og.png. Own crown graphic, no photos.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, brand, CROWN_SVG } from './lib.mjs';

const c = brand.colors;
const font = (w, sub, range) => `@font-face{font-family:'NSB';font-weight:${w};src:url('fonts/noto-sans-bengali-${sub}-${w}-normal.woff2') format('woff2');unicode-range:${range}}`;
const fonts = ['400', '800'].flatMap((w) => [font(w, 'bengali', 'U+0980-09FF,U+200C-200D,U+25CC'), font(w, 'latin', 'U+0000-00FF,U+2000-206F,U+20AC')]).join('');
const html = `<html><head><style>${fonts}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;font-family:'NSB',sans-serif;color:${c.text};background:radial-gradient(900px 500px at 50% 0%,${c.bg2},${c.bg} 75%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;position:relative}
.frame{position:absolute;inset:28px;border:3px solid ${c.gold};border-radius:6px}
.crown{color:${c.gold}}.crown svg{width:120px;height:90px}
.name{color:${c.gold};font-weight:800;font-size:56px;letter-spacing:12px;text-transform:uppercase}
.tag{font-weight:800;font-size:48px}
.dis{color:${c.muted};font-size:24px;margin-top:10px}
</style></head><body><div class="frame"></div><div class="crown">${CROWN_SVG}</div>
<div class="name">${brand.name}</div><div class="tag">শাহরুখ খানের গল্প, সোর্সসহ</div><div class="dis">${brand.disclaimer_en}</div></body></html>`;

const tmp = path.join(ROOT, 'brand/.og.html'); // next to brand/fonts so the relative font URLs resolve
fs.writeFileSync(tmp, html);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.goto('file://' + tmp, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(ROOT, 'site/public/og.png') });
await browser.close();
fs.unlinkSync(tmp);
console.log('✓ site/public/og.png');
