// Reads ../stories/*.json at build time. Only approved/published stories go on the site,
// unless INCLUDE_DRAFTS=1 (local preview). A story can never go live without human approval.
// Countdown placeholders are filled for the build date; expired countdown stories are left out.
import brand from '../../brand/brand.json';
import { daysToRelease, isExpired, resolveStory } from '../../tools/countdown.mjs';
export type Source = { title: string; url: string };
export type Story = {
  id: string; slug: string; status: string; series: string;
  title_bn: string; title_en: string; hook_line_bn: string;
  subtitle_en: string; article_bn: string; carousel_slides_bn: string[];
  caption_bn: string; caption_en: string; hashtags: string[]; sources: Source[];
};

const files = import.meta.glob('../../stories/*.json', { eager: true }) as Record<string, { default: Story }>;
const includeDrafts = process.env.INCLUDE_DRAFTS === '1';

// Oldest first (s01, s02, ...). The home page shows the newest first.
export const stories: Story[] = Object.values(files)
  .map((m) => m.default)
  .filter((s) => includeDrafts || s.status === 'approved' || s.status === 'published')
  .filter((s) => !isExpired(s, brand.release.date))
  .map((s) => resolveStory(s, brand.release.date) as Story)
  .sort((a, b) => a.id.localeCompare(b.id));

export const newestFirst: Story[] = [...stories].reverse();

export const seriesLabel: Record<string, { bn: string; en: string }> = {
  'baba-meye': { bn: 'বাবা-মেয়ের গল্প', en: 'Father & Daughter' },
  family: { bn: 'পরিবারের গল্প', en: 'Family' },
  career: { bn: 'ক্যারিয়ারের গল্প', en: 'Career' },
  king: { bn: '"কিং"', en: 'KING' },
};
export const labelOf = (s: Story) => seriesLabel[s.series] ?? seriesLabel.family;

// Release line for the home page, as of the build date.
const daysLeft = daysToRelease(brand.release.date);
export const releaseLine = daysLeft >= 1
  ? { bn: `২৪ ডিসেম্বর, ২০২৬: “${brand.release.title_bn}”।`, en: `December 24, 2026: ${brand.release.title_en}.` }
  : daysLeft > -30
    ? { bn: `“${brand.release.title_bn}” এখন বড় পর্দায়।`, en: `${brand.release.title_en} is now in cinemas.` }
    : null;
export const releasePhase: 'before' | 'now' | 'after' = daysLeft >= 1 ? 'before' : daysLeft > -30 ? 'now' : 'after';
export const trailerId: string = brand.release.trailer_youtube_id;

// ---- Presentation helpers (pure) ----
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
export const pad2 = (n: number) => String(n).padStart(2, '0');

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
// Bangla reads at roughly 150 words a minute on screen; English about 220.
export const readingMinutes = (s: Story) => ({
  bn: Math.max(1, Math.round(words(s.article_bn) / 150)),
  en: Math.max(1, Math.round(words(s.subtitle_en) / 220)),
});

// Split a one-block article into readable paragraphs of 2-3 sentences.
export function paragraphs(text: string, lang: 'bn' | 'en' = 'bn'): string[] {
  const sentences = lang === 'bn'
    ? text.split(/(?<=।)\s+/).filter(Boolean)
    : text.split(/(?<=[.!?])\s+(?=[A-Z"“])/).filter(Boolean);
  if (sentences.length <= 3) return [sentences.join(' ')];
  const per = sentences.length > 8 ? 3 : 2;
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += per) out.push(sentences.slice(i, i + per).join(' '));
  // Avoid a lonely last sentence.
  if (out.length > 1 && words(out[out.length - 1]) < 12) out[out.length - 2] += ' ' + out.pop();
  return out;
}

// Carousel slides as reading "beats", minus the closing sign-off slide.
export function beats(s: Story): string[] {
  const list = (s.carousel_slides_bn ?? []).filter(Boolean);
  const last = list[list.length - 1] ?? '';
  return /ফ্যানস অফ এসআরকে|Fans of SRK/.test(last) ? list.slice(0, -1) : list;
}

export const domainOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};

export const neighbours = (s: Story) => {
  const i = stories.findIndex((x) => x.id === s.id);
  return { prev: stories[i - 1] ?? null, next: stories[i + 1] ?? null, index: i, total: stories.length };
};
