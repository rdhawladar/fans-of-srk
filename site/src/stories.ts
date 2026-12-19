// Reads ../stories/*.json at build time. Only approved/published stories go on the site,
// unless INCLUDE_DRAFTS=1 (local preview). A story can never go live without human approval.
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
  .sort((a, b) => a.id.localeCompare(b.id));

export const seriesLabel: Record<string, { bn: string; en: string }> = {
  'baba-meye': { bn: 'বাবা-মেয়ের গল্প', en: 'Father & Daughter' },
  family: { bn: 'পরিবারের গল্প', en: 'Family' },
};
