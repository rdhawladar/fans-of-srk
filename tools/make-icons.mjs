// Generates PWA icons (own crown graphic, not an official logo) into site/public/icons.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT } from './lib.mjs';

const out = path.join(ROOT, 'site/public/icons');
fs.mkdirSync(out, { recursive: true });
const svg = (s) => `<html><body style="margin:0;width:${s}px;height:${s}px;background:#0a0a0a;display:flex;align-items:center;justify-content:center">
<svg viewBox="0 0 64 48" width="${s * 0.56}" height="${s * 0.42}" fill="#d4af37"><path d="M6 40 L2 12 L18 24 L32 6 L46 24 L62 12 L58 40 Z"/><rect x="6" y="42" width="52" height="5" rx="2"/></svg></body></html>`;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
for (const s of [192, 512]) {
  await page.setViewport({ width: s, height: s });
  await page.setContent(svg(s));
  await page.screenshot({ path: path.join(out, `icon-${s}.png`) });
}
await browser.close();
console.log('✓ icons');
