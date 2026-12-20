import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as countdown from './countdown.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const brand = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/brand.json'), 'utf8'));

export function loadStories() {
  const dir = path.join(ROOT, 'stories');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: f, ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }));
}

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const bn = (n) => String(n).replace(/\d/g, (d) => BN[d]);

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export const CROWN_SVG = `<svg viewBox="0 0 64 48" width="56" height="42" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 40 L2 12 L18 24 L32 6 L46 24 L62 12 L58 40 Z" fill="currentColor"/><rect x="6" y="42" width="52" height="5" rx="2" fill="currentColor"/></svg>`;


// Countdown helpers bound to brand.release.date (see countdown.mjs).
export const storyDate = countdown.storyDate;
export const daysToRelease = (date) => countdown.daysToRelease(brand.release.date, date);
export const usesCountdown = countdown.usesCountdown;
export const isExpired = (story, date) => countdown.isExpired(story, brand.release.date, date);
export const resolveStory = (story, date) => countdown.resolveStory(story, brand.release.date, date);

// Stories ready for output on the story date: placeholders filled, expired countdowns skipped (with a note).
export function loadResolvedStories(date = storyDate()) {
  return loadStories().flatMap((s) => {
    if (isExpired(s, date)) { console.warn(`- ${s.id}: countdown expired (${date}), skipped`); return []; }
    return [resolveStory(s, date)];
  });
}
