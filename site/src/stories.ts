// Reads ../stories/*.json at build time. Only approved/published stories go on the site,
// unless INCLUDE_DRAFTS=1 (local preview, marked noindex). A story can never go live without human approval.
import brand from '../../brand/brand.json';
import { daysToRelease, isExpired, resolveStory } from '../../tools/countdown.mjs';

export type Lang = 'bn' | 'en';
export type Block = { p?: string; h?: string; quote?: string; by?: string; source?: number; translated?: boolean };
export type Source = { title: string; url: string; publisher?: string; date?: string };
export type Story = {
  id: string; slug: string; draft: boolean; category: string; topic: Topic; year: number | null; about: boolean;
  title: Record<Lang, string>; hook: Record<Lang, string>; body: Record<Lang, Block[]>;
  people: string[]; films: string[]; aliases: string[]; sources: Source[];
  published: string | null; updated: string | null; featured: boolean;
};

export const includeDrafts = process.env.INCLUDE_DRAFTS === '1';
export const tr = (l: Lang, bnText: string, enText: string) => (l === 'bn' ? bnText : enText);
export const url = (l: Lang, path = '/') => (l === 'en' ? `/en${path}` : path);
export const langPaths = [{ params: { lang: undefined }, props: { l: 'bn' as Lang } }, { params: { lang: 'en' }, props: { l: 'en' as Lang } }];
const DIGITS = '০১২৩৪৫৬৭৮৯';
export const num = (l: Lang, n: number | string) => (l === 'bn' ? String(n).replace(/\d/g, (d) => DIGITS[Number(d)]) : String(n));
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = (l: Lang, iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${num(l, d)} ${(l === 'bn' ? MONTHS : MONTHS_EN)[m - 1]} ${num(l, y)}`;
};

export type Topic = { id: string; color: string; bn: string; en: string; intro_bn: string; intro_en: string; cats: string[] };
export const topics: Topic[] = [
  { id: 'early-days', color: '#e8836b', bn: 'শুরুর দিনগুলো', en: 'Early days', cats: ['childhood-parents', 'delhi-theatre'],
    intro_bn: 'মুম্বাইয়ে আসার আগে শাহরুখ খান ছিলেন দিল্লির ছেলে। মা-বাবা, স্কুল, খেলার মাঠ আর থিয়েটারের দিনগুলোর গল্প এখানে।',
    intro_en: 'Before Mumbai, Shah Rukh Khan was a boy from Delhi. Stories of his parents, school, sport and the theatre.' },
  { id: 'family', color: '#e6a15c', bn: 'পরিবার', en: 'Family', cats: ['family', 'baba-meye'],
    intro_bn: 'গৌরীর সঙ্গে সংসার, মান্নাতের বাড়ি আর বড় ছেলেমেয়ের সঙ্গে একসঙ্গে কাজ করার গল্প।',
    intro_en: 'Life with Gauri, the house called Mannat, and working alongside his grown-up children.' },
  { id: 'films', color: '#d4af37', bn: 'সিনেমা ও অভিনয়', en: 'Films and acting', cats: ['television', 'early-films', 'iconic-films', 'comeback', 'craft', 'music', 'career', 'king'],
    intro_bn: 'টেলিভিশনের “ফৌজি” থেকে বড় পর্দার “কিং”। কোন ছবি কীভাবে হলো, কোন চরিত্রের জন্য কী করতে হয়েছিল, সেসব গল্প।',
    intro_en: 'From Fauji on television to King in cinemas: how the films were made and what the roles asked of him.' },
  { id: 'people', color: '#6fb3a8', bn: 'পরিচালক ও সহকর্মী', en: 'Directors and colleagues', cats: ['directors', 'co-stars', 'team'],
    intro_bn: 'ক্যামেরার সামনে আর পেছনে যাঁরা তাঁর সঙ্গে বছরের পর বছর কাজ করেছেন, তাঁদের গল্প।',
    intro_en: 'The people who have worked with him for years, on both sides of the camera.' },
  { id: 'work', color: '#8fa8e0', bn: 'পুরস্কার ও ব্যবসা', en: 'Awards and business', cats: ['awards', 'business', 'tv-hosting'],
    intro_bn: 'রেড চিলিজ, কলকাতা নাইট রাইডার্স, টিভির উপস্থাপনা আর দেশ-বিদেশের পুরস্কার।',
    intro_en: 'Red Chillies, Kolkata Knight Riders, hosting on television, and honours at home and abroad.' },
  { id: 'fans', color: '#9dbb6a', bn: 'ভক্ত ও ভালো কাজ', en: 'Fans and giving', cats: ['fans', 'giving', 'books-documentary'],
    intro_bn: 'ঢাকা থেকে জার্মানি, শাহরুখের ভক্তদের গল্প। সঙ্গে তাঁর সমাজসেবা আর তাঁকে নিয়ে লেখা বই ও তথ্যচিত্র।',
    intro_en: 'Fans from Dhaka to Germany, his charity work, and the books and documentaries about him.' },
];
const topicOf = (cat: string) => topics.find((t) => t.cats.includes(cat)) ?? topics[2];

// “curly” quotes everywhere, whatever the JSON uses.
const curl = (s = '') => { let open = false; return s.replace(/"/g, () => ((open = !open) ? '“' : '”')); };
const split = (text = '', re: RegExp): Block[] => {
  const s = text.split(re).filter(Boolean); const out: Block[] = [];
  for (let i = 0; i < s.length; i += 3) out.push({ p: s.slice(i, i + 3).join(' ') });
  return out;
};
const tidy = (b: Block[]) => b.map((x) => ({ ...x, p: x.p && curl(x.p), h: x.h && curl(x.h), quote: x.quote && x.quote.replace(/^["“]|["”]$/g, '') }));

function normalise(s: any): Story {
  const category = s.category ?? s.series;
  return {
    id: s.id, slug: s.slug, draft: s.status === 'pending_review', category, topic: topicOf(category), year: s.event_year ?? null, about: s.year_estimated === true,
    title: { bn: curl(s.title_bn), en: curl(s.title_en) },
    hook: { bn: curl(s.hook_line_bn), en: curl(s.hook_line_en ?? s.subtitle_en?.split(/(?<=[.!?]) /)[0]) },
    body: {
      bn: tidy(s.body_bn ?? split(s.article_bn, /(?<=[।!?])\s+/)),
      en: tidy(s.body_en ?? split(s.subtitle_en, /(?<=[.!?])\s+(?=[A-Z"“])/)),
    },
    people: s.people ?? [], films: s.films ?? [], aliases: s.aliases ?? [], sources: s.sources,
    published: s.published_at ?? null, updated: s.updated_at ?? null, featured: !!s.featured,
  };
}

const files = import.meta.glob('../../stories/*.json', { eager: true }) as Record<string, { default: any }>;
const byNum = (a: Story, b: Story) => a.id.localeCompare(b.id, 'en', { numeric: true });
export const stories: Story[] = Object.values(files).map((m) => m.default)
  .filter((s) => includeDrafts || s.status === 'approved' || s.status === 'published')
  .filter((s) => !isExpired(s, brand.release.date))
  .map((s) => normalise(resolveStory(s, brand.release.date))).sort(byNum);
// Newest first: by publish date, then by number.
export const newest = [...stories].sort((a, b) => (b.published ?? '').localeCompare(a.published ?? '') || byNum(b, a));
// In the order things happened.
export const lifeOrder = stories.filter((s) => s.year).sort((a, b) => a.year! - b.year! || byNum(a, b));

const wordCount = (b: Block[]) => b.map((x) => x.p ?? x.quote ?? '').join(' ').split(/\s+/).filter(Boolean).length;
export const minutes = (s: Story, l: Lang) => Math.max(1, Math.round(wordCount(s.body[l]) / (l === 'bn' ? 150 : 220)));

export function related(s: Story, n = 3): Story[] {
  const shared = (a: string[], b: string[]) => a.filter((x) => b.includes(x)).length;
  const score = (x: Story) => 3 * shared(s.people, x.people) + 3 * shared(s.films, x.films) + (x.topic === s.topic ? 2 : 0)
    + (x.category === s.category ? 1 : 0) + (s.year && x.year && Math.abs(s.year - x.year) <= 3 ? 1 : 0);
  return stories.filter((x) => x.id !== s.id).map((x) => [score(x), x] as const).sort((a, b) => b[0] - a[0] || byNum(b[1], a[1])).slice(0, n).map((x) => x[1]);
}
export const nextInLife = (s: Story) => { const i = lifeOrder.indexOf(s); return i < 0 ? null : lifeOrder[i + 1] ?? null; };

// People and films that appear in the stories. A name gets its own page once it has enough to show.
export const MIN_PAGE = 3;
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function index(key: 'people' | 'films') {
  const m = new Map<string, { name: string; slug: string; stories: Story[] }>();
  for (const s of lifeOrder.concat(stories.filter((x) => !x.year))) for (const name of new Set(s[key])) {
    const slug = slugify(name);
    if (!slug || slug === 'shah-rukh-khan') continue;
    if (!m.has(slug)) m.set(slug, { name, slug, stories: [] });
    m.get(slug)!.stories.push(s);
  }
  return [...m.values()].sort((a, b) => b.stories.length - a.stories.length || a.name.localeCompare(b.name));
}
export const people = index('people');
export const films = index('films');
const names: Record<string, string> = Object.assign({}, ...Object.values(files).map((m) => m.default.names_bn ?? {}));
export const nameOf = (l: Lang, en: string) => (l === 'bn' ? names[en] ?? en : en);

const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// "[2]" in a paragraph becomes a small link to source 2.
export const rich = (l: Lang, text: string) => escHtml(text).replace(/\s*\[(\d+)\]/g, (_, n) =>
  `<sup><a href="#src-${n}" aria-label="${tr(l, 'সূত্র', 'Source')} ${num(l, n)}">${num(l, n)}</a></sup>`);
export const domainOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

const daysLeft = daysToRelease(brand.release.date);
export const trailer = daysLeft > -30 ? { id: brand.release.trailer_youtube_id as string, out: daysLeft < 1 } : null;
export const contactEmail: string = brand.contact_email;
