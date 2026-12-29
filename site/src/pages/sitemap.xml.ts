import type { APIRoute } from 'astro';
import { stories, topics, people, films, url, MIN_PAGE } from '../stories';
export const GET: APIRoute = ({ site }) => {
  const live = stories.filter((s) => !s.draft);
  const last = (list: typeof live) => list.map((s) => s.updated ?? s.published ?? '').sort().at(-1) || undefined;
  const pages: [string, string | undefined][] = [
    ['/', last(live)], ['/stories/', last(live)], ['/life/', last(live)], ['/about/', undefined], ['/privacy/', undefined],
    ...(people.length ? [['/people/', last(live)] as [string, string]] : []), ...(films.length ? [['/films/', last(live)] as [string, string]] : []),
    ...topics.map((t) => [t, live.filter((s) => s.topic === t)] as const).filter(([, x]) => x.length).map(([t, x]) => [`/topics/${t.id}/`, last(x)] as [string, string | undefined]),
    ...([['people', people], ['films', films]] as const).flatMap(([k, all]) => all.filter((x) => x.stories.length >= MIN_PAGE).map((x) => [`/${k}/${x.slug}/`, last(x.stories)] as [string, string | undefined])),
    ...live.map((s) => [`/stories/${s.slug}/`, s.updated ?? s.published ?? undefined] as [string, string | undefined]),
  ];
  const abs = (p: string) => new URL(p, site).href;
  const alt = (p: string) => (['bn', 'en'] as const).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(url(l, p))}"/>`).join('');
  const body = pages.flatMap(([p, d]) => (['bn', 'en'] as const).map((l) => `<url><loc>${abs(url(l, p))}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}${alt(p)}</url>`)).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
