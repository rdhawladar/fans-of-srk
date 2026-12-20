// Reads ../stories/*.json at build time. Only approved/published stories go on the site,
// unless INCLUDE_DRAFTS=1 (local preview). A story can never go live without human approval.
// Countdown placeholders are filled for the build date; expired countdown stories are left out.
import brand from '../../brand/brand.json';
import { daysToRelease, isExpired, resolveStory } from '../../tools/countdown.mjs';
export type Source = { title: string; url: string };
export type Story = {
  id: string; slug: string; status: string; series: string;
  title_bn: string; title_en: string; hook_line_bn: string;
  subtitle_en: string; article_bn: string;
  caption_bn: string; caption_en: string; hashtags: string[]; sources: Source[];
};

const files = import.meta.glob('../../stories/*.json', { eager: true }) as Record<string, { default: Story }>;
const includeDrafts = process.env.INCLUDE_DRAFTS === '1';

export const stories: Story[] = Object.values(files)
  .map((m) => m.default)
  .filter((s) => includeDrafts || s.status === 'approved' || s.status === 'published')
  .filter((s) => !isExpired(s, brand.release.date))
  .map((s) => resolveStory(s, brand.release.date) as Story)
  .sort((a, b) => a.id.localeCompare(b.id));

export const seriesLabel: Record<string, { bn: string; en: string }> = {
  'baba-meye': { bn: 'বাবা-মেয়ের গল্প', en: 'Father & Daughter' },
  family: { bn: 'পরিবারের গল্প', en: 'Family' },
  career: { bn: 'ক্যারিয়ারের গল্প', en: 'Career' },
  king: { bn: '"কিং"', en: 'KING' },
};

// Release line for the home page, as of the build date.
const daysLeft = daysToRelease(brand.release.date);
export const releaseLine = daysLeft >= 1
  ? { bn: `২৪ ডিসেম্বর, ২০২৬: “${brand.release.title_bn}”।`, en: `December 24, 2026: ${brand.release.title_en}.` }
  : daysLeft > -30
    ? { bn: `“${brand.release.title_bn}” এখন বড় পর্দায়।`, en: `${brand.release.title_en} is now in cinemas.` }
    : null;
export const trailerId: string = brand.release.trailer_youtube_id;
