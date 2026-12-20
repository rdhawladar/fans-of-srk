// Countdown placeholders. Pure (no fs), so the site build and the video renderer can share it.
// A story may write {{days_bn}} (Bangla number words, e.g. "চার") and {{days_en}} (e.g. "4 days").
// They are filled from the story date (STORY_DATE=YYYY-MM-DD, default today in Bangladesh) and the release date.
// A story that uses them is "expired" on or after release day and must not be rendered or published.
const BN_WORDS = ['', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো', 'তেরো',
  'চোদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'কুড়ি', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ',
  'ছাব্বিশ', 'সাতাশ', 'আঠাশ', 'উনত্রিশ', 'ত্রিশ'];
const PLACEHOLDER = /\{\{(days_bn|days_en)\}\}/g;

export function storyDate() {
  const d = process.env.STORY_DATE || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error(`STORY_DATE must be YYYY-MM-DD, got ${d}`);
  return d;
}

export const daysToRelease = (releaseDate, date = storyDate()) =>
  Math.round((Date.parse(releaseDate) - Date.parse(date)) / 86400000);

export function usesCountdown({ review_notes, ...fields }) {
  return /\{\{days_(bn|en)\}\}/.test(JSON.stringify(fields));
}

export const isExpired = (story, releaseDate, date = storyDate()) =>
  usesCountdown(story) && daysToRelease(releaseDate, date) < 1;

// Returns a copy of the story with placeholders filled. Throws for an expired countdown story.
export function resolveStory(story, releaseDate, date = storyDate()) {
  if (!usesCountdown(story)) return story;
  const days = daysToRelease(releaseDate, date);
  if (days < 1) throw new Error(`${story.id} is a countdown story and expired on ${releaseDate} (date ${date}).`);
  if (days >= BN_WORDS.length) throw new Error(`${story.id}: countdown of ${days} days is too far out (max ${BN_WORDS.length - 1}).`);
  const vals = { days_bn: BN_WORDS[days], days_en: days === 1 ? '1 day' : `${days} days` };
  const fill = (v) => typeof v === 'string' ? v.replace(PLACEHOLDER, (_, k) => vals[k])
    : Array.isArray(v) ? v.map(fill)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]))
    : v;
  return fill(story);
}
