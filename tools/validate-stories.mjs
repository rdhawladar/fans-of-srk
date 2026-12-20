// Fails (exit 1) when a story is missing required fields or breaks a content rule.
import { loadStories } from './lib.mjs';

const REQUIRED = ['id', 'slug', 'status', 'title_bn', 'hook_line_bn', 'script_bn', 'subtitle_en',
  'carousel_slides_bn', 'article_bn', 'caption_bn', 'caption_en', 'hashtags', 'sources'];
const STATUSES = ['pending_review', 'approved', 'published'];
let bad = 0;
const fail = (id, msg) => { bad++; console.error(`✗ ${id}: ${msg}`); };

for (const s of loadStories()) {
  const before = bad;
  for (const k of REQUIRED) if (s[k] == null || s[k] === '') fail(s.id, `missing ${k}`);
  if (!STATUSES.includes(s.status)) fail(s.id, `bad status ${s.status}`);
  if (!Array.isArray(s.sources) || s.sources.length === 0) fail(s.id, 'needs at least one source');
  for (const src of s.sources || []) if (!/^https?:\/\//.test(src.url || '')) fail(s.id, `bad source url ${src.url}`);
  if (!/not affiliated/i.test(s.caption_en || '')) fail(s.id, 'caption_en must carry the fan-page disclaimer');
  const n = (s.carousel_slides_bn || []).length;
  if (n < 4 || n > 6) fail(s.id, `carousel_slides_bn has ${n} slides (expected 4-6, plus an auto sources slide)`);
  const { review_notes, ...publicFields } = s; // notes are internal, not published
  for (const m of JSON.stringify(publicFields).match(/\{\{[^}]*\}\}/g) || [])
    if (!/^\{\{days_(bn|en)\}\}$/.test(m)) fail(s.id, `unknown placeholder ${m} (allowed: {{days_bn}}, {{days_en}})`);
  if (/আব্রাম|AbRam|Abram/.test(JSON.stringify(publicFields))) fail(s.id, 'mentions a minor (AbRam); remove it');
  if (bad === before) console.log(`✓ ${s.id} ${s.slug} (${s.status})`);
}
process.exit(bad ? 1 : 0);
