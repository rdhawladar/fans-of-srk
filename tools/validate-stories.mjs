// Fails (exit 1) when a story is missing required fields or breaks a content rule.
import { loadStories } from './lib.mjs';

const REQUIRED = ['id', 'slug', 'status', 'title_bn', 'hook_line_bn', 'script_bn', 'subtitle_en',
  'carousel_slides_bn', 'article_bn', 'caption_bn', 'caption_en', 'hashtags', 'sources'];
// Website-only articles (docs/STORY-FORMAT.md): no script, so no narration, video or social cards.
const ARTICLE_REQUIRED = ['id', 'slug', 'status', 'category', 'event_year', 'title_bn', 'title_en', 'hook_line_bn', 'hook_line_en',
  'body_bn', 'body_en', 'people', 'films', 'aliases', 'sources'];
const CATEGORIES = ['childhood-parents', 'delhi-theatre', 'television', 'early-films', 'iconic-films', 'directors', 'co-stars', 'music', 'family',
  'team', 'business', 'awards', 'craft', 'fans', 'comeback', 'giving', 'tv-hosting', 'books-documentary'];
const words = (blocks) => blocks.map((b) => b.p || '').join(' ').split(/\s+/).filter(Boolean).length;
function checkArticle(s) {
  if (!CATEGORIES.includes(s.category)) fail(s.id, `unknown category ${s.category}`);
  if (!Number.isInteger(s.event_year)) fail(s.id, 'event_year must be a number');
  if (s.status !== 'pending_review' && !/^\d{4}-\d\d-\d\d$/.test(s.published_at || '')) fail(s.id, 'an approved article needs published_at (use npm run approve)');
  for (const n of [...(s.people || []), ...(s.films || [])]) if (!s.names_bn?.[n]) fail(s.id, `names_bn has no Bangla for "${n}"`);
  if (s.kind === 'article' && s.script_bn) fail(s.id, 'an article must not have script_bn (it would trigger paid narration)');
  if (new Set((s.sources || []).map((x) => x.url)).size < 2) fail(s.id, 'needs at least two different sources');
  for (const k of ['body_bn', 'body_en']) {
    const blocks = Array.isArray(s[k]) ? s[k] : [];
    for (const b of blocks) if (!b.p && !b.h && !b.quote) fail(s.id, `${k}: unknown block ${JSON.stringify(b).slice(0, 60)}`);
    const cited = [...blocks.map((b) => b.p || '').join(' ').matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]))
      .concat(blocks.filter((b) => b.quote).map((b) => b.source));
    if (!cited.length) fail(s.id, `${k} has no [n] citations`);
    for (const n of cited) if (!(n >= 1 && n <= (s.sources || []).length)) fail(s.id, `${k} cites source ${n}, which does not exist`);
    for (const b of blocks) if (b.quote && b.quote.split(/\s+/).length > 15) fail(s.id, `${k}: quote is over 15 words`);
  }
  const n = words(s.body_bn || []);
  if (n < 220 || n > 900) fail(s.id, `body_bn has ${n} words (expected 220-900)`);
}

const seen = new Map();
const STATUSES = ['pending_review', 'approved', 'published'];
let bad = 0;
const fail = (id, msg) => { bad++; console.error(`✗ ${id}: ${msg}`); };

for (const s of loadStories()) {
  const before = bad;
  const article = s.kind === 'article';
  for (const k of ['id', 'slug']) {
    if (seen.has(s[k])) fail(s.id, `${k} "${s[k]}" is also used by ${seen.get(s[k])}`);
    seen.set(s[k], s.file);
  }
  // A story with a script can carry a website article too (body_bn); it meets the same rules.
  if (article || s.body_bn) checkArticle(s);
  for (const k of [...(article ? [] : REQUIRED), ...(article || s.body_bn ? ARTICLE_REQUIRED : [])]) if (s[k] == null || s[k] === '') fail(s.id, `missing ${k}`);
  if (!STATUSES.includes(s.status)) fail(s.id, `bad status ${s.status}`);
  if (!Array.isArray(s.sources) || s.sources.length === 0) fail(s.id, 'needs at least one source');
  for (const src of s.sources || []) if (!/^https?:\/\//.test(src.url || '')) fail(s.id, `bad source url ${src.url}`);
  if (!article && !/not affiliated/i.test(s.caption_en || '')) fail(s.id, 'caption_en must carry the fan-page disclaimer');
  const n = (s.carousel_slides_bn || []).length;
  if (!article && (n < 4 || n > 6)) fail(s.id, `carousel_slides_bn has ${n} slides (expected 4-6, plus an auto sources slide)`);
  const { review_notes, ...publicFields } = s; // notes are internal, not published
  for (const m of JSON.stringify(publicFields).match(/\{\{[^}]*\}\}/g) || [])
    if (!/^\{\{days_(bn|en)\}\}$/.test(m)) fail(s.id, `unknown placeholder ${m} (allowed: {{days_bn}}, {{days_en}})`);
  if (/আব্রাম|AbRam|Abram/.test(JSON.stringify(publicFields))) fail(s.id, 'mentions a minor (AbRam); remove it');
  if (bad === before) console.log(`✓ ${s.id} ${s.slug} (${s.status})`);
}
process.exit(bad ? 1 : 0);
