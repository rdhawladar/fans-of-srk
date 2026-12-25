# SEO audit: Fans of SRK

Date: 25 December 2026. Live site: https://fan-of-srk.vercel.app. Checked against branch `site/pro-upgrade`.

## 1. Summary

The pages are static, fast to serve and have correct canonicals. The big problems are structural:

1. English is hidden inside the Bangla page, so it has no page of its own to rank.
2. There is no sitemap, and story pages lack dates, a byline, their own image and useful topic links.
3. The 105-story plan is made of story angles. Many searches are plain questions ("father's name", "age", "movie list"). Without a dozen reference pages, much of that demand has nowhere to land.
4. A burst of 100 AI-assisted pages on a new site fits the pattern Google's spam policy describes, unless each page adds something and a person has checked it.

No one can guarantee the top position. For `শাহরুখ খান` or `Shah Rukh Khan` alone, Wikipedia, IMDb and large newsrooms are entrenched. The realistic target is specific Bangla questions and stories that nobody has answered well.

### What I could and could not measure

- **No search volumes.** I had no Keyword Planner, Search Console, Ahrefs or Semrush data. Nothing below is a volume.
- **Real demand signals used:** Google autocomplete, fetched 25 Dec 2026 for Bangladesh and India (shows that a query is common enough to suggest, not how common), and Wikipedia pageviews.
- **Competitor results** came from a US-based search tool. They show who publishes on a topic, not Google Bangladesh positions.
- **Core Web Vitals scores:** not measured. PageSpeed Insights returned "quota exceeded". Section 2, item 12 lists risks only.
- **Indexing status:** unknown until the owner opens Search Console.

---

## 2. Findings, ranked by impact

### 1. Two languages on one address (critical)

**Evidence.** Every page contains both languages as `data-l="bn"` and `data-l="en"`; CSS hides one, and the choice is kept in `localStorage` (`Base.astro`). Consequences:
- A visitor or crawler with no saved choice gets Bangla. English is always `display:none` on arrival.
- `<title>` and the description stay Bangla after switching. About and Privacy mix both in one title.
- The `<h1>` holds both titles.
- An English reader cannot share an English link.

Google [recommends a different URL for each language](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) rather than cookies or browser settings, judges language from visible content, and advises against side-by-side translations and automatic language redirects.

**Fix.** Keep Bangla at its present addresses. Put English at `/en/…`. Render one language per page. Turn the toggle into an ordinary link.

```html
<!-- on /stories/road-to-king/  (html lang="bn") -->
<link rel="canonical" href="https://DOMAIN/stories/road-to-king/">
<link rel="alternate" hreflang="bn" href="https://DOMAIN/stories/road-to-king/">
<link rel="alternate" hreflang="en" href="https://DOMAIN/en/stories/road-to-king/">
<link rel="alternate" hreflang="x-default" href="https://DOMAIN/stories/road-to-king/">

<!-- on /en/stories/road-to-king/  (html lang="en"): the same three alternates, but its own canonical -->
<link rel="canonical" href="https://DOMAIN/en/stories/road-to-king/">
```

Rules:
- Each version lists itself and the other, with full URLs. [Tags that are not mutual are ignored](https://developers.google.com/search/docs/specialty/international/localized-versions).
- Never point the English canonical at the Bangla page.
- If no English version exists, output no English alternate and link the toggle to `/en/`.
- Use `bn`, not `bn-BD`: readers in West Bengal matter too.
- Do not auto-redirect by browser language or location.
- **Do not publish the current English as articles.** `subtitle_en` is a video subtitle (95 and 117 words for the two live stories). Add a proper `article_en` field and create `/en/` pages only when it is filled.

### 2. Publishing 100 AI-assisted pages at once (critical risk)

See section 5. In short: AI use is allowed; mass pages that add little are not. The control is the review queue, not a trick.

### 3. The plan answers angles, not the questions people type (high)

**Evidence.** `story-plan.json` has 105 stories in 19 categories, for example "five second-hand presents from his father". Autocomplete for Bangladesh shows `শাহরুখ খানের বাবার নাম কি`, `শাহরুখ খানের বয়স কত`, `শাহরুখ খানের মুভি লিস্ট`, `শাহরুখ খানের ছেলে মেয়ে কয়জন`.

**Fix.** Add the reference pages marked **R** in section 6. Each answers its question in the first two sentences, then links to the related stories. Stories link back. The stories build interest and links; the reference pages catch the searches.

### 4. No sitemap or robots.txt (high, quick)

**Evidence.** `/sitemap.xml`, `/sitemap-index.xml` and `/robots.txt` all return 404. A missing robots.txt does not block crawling, but a new site with few inbound links needs discovery help.

**Fix.** Add `@astrojs/sitemap`, or an endpoint that gives real dates:

```ts
// site/src/pages/sitemap.xml.ts (sketch)
// One <url> per real page and language. lastmod = the story's own updated_at, never the build date.
```
```
# site/public/robots.txt
User-agent: *
Allow: /
Sitemap: https://DOMAIN/sitemap.xml
```

The site rebuilds every night. If `lastmod` used the build time, every page would claim a daily change; Google [uses lastmod only when it is consistently accurate](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and ignores `priority` and `changefreq`.

### 5. No dates, author or review information (high)

**Evidence.** Story pages show no published date, updated date or author. The JSON files have no date field, and the Article markup has no `datePublished`, `dateModified` or `image`. `contact_email` is empty, so "let us know if you spot a mistake" leads nowhere.

The About page says each piece is read and approved by a person. It does not say drafts are researched and written with AI, although `tools/nightly-research.mjs` does exactly that. Google asks sites to be clear about [who, how and why](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), including automation where readers would reasonably wonder.

**Fix.**
- Add `published_at`, `updated_at`, `reviewed_by` to each story. Require them in `validate-stories.mjs` before `approved`.
- Show: `প্রকাশ: ২৫ ডিসেম্বর ২০২৬ · হালনাগাদ: … · যাচাই করেছেন: [নাম]`. Visible dates must match the markup.
- Use a real person's name, or the honest "Fans of SRK editorial" with an About page naming who runs it. Never invent an author, photo or credentials.
- Add to About: how stories are chosen, how AI is used, how facts are checked, how to report an error, and a corrections list.
- Change `updated_at` only for real changes.

### 6. Temporary Vercel address (high, decide before launch)

**Evidence.** The site is on `fan-of-srk.vercel.app` ("fan"), while the brand is "Fans of SRK". `vercel.app` is on the [Public Suffix List](https://publicsuffix.org/list/public_suffix_list.dat), so treat this as a separate new site that inherits nothing from Vercel. Links earned here must later be moved.

**Fix.** Buy the domain **before** the 100 stories go out. A registry lookup (Verisign RDAP) on 25 Dec 2026 found no record for `fansofsrk.com`, which normally means unregistered; confirm at checkout. After adding it:
1. Set the `SITE_URL` variable to the new domain.
2. In Vercel, permanently redirect the old address to the new one, path for path.
3. Verify the new domain in Search Console and submit the sitemap.

Choose it for the brand, not ranking: Google says keywords in a domain have [hardly any effect](https://developers.google.com/search/docs/fundamentals/seo-starter-guide). The name uses a celebrity's initials; keep the "not affiliated" notice, and ask a lawyer if you plan to earn money from it.

**Related trap.** `astro.config.mjs` falls back to `https://example.com` when `SITE_URL` is empty, which would silently point every canonical at another site. Fail the production build instead.

### 7. Weak titles and descriptions (high, quick)

**Evidence.**

| Page | Now | Problem |
|---|---|---|
| Home | `Fans of SRK` | No "Shah Rukh Khan" in either script |
| About | `পরিচিতি / About · Fans of SRK` | Two languages; description copied from home |
| s08 | `পাঠান থেকে "কিং": রাজার ফেরার পথ` | Does not say শাহরুখ খান |
| s09 | `যে সুর থেকে "বাদশাহ"` | A reader in search results cannot tell the subject |

**Fix.** Keep the literary `<h1>`. Add separate `seo_title_bn`, `seo_description_bn` and English equivalents. Match the title's language to the page, as [Google advises](https://developers.google.com/search/docs/appearance/title-link).

```html
<!-- home, bn -->
<title>শাহরুখ খানের জীবন, পরিবার ও সিনেমার গল্প | Fans of SRK</title>
<meta name="description" content="শাহরুখ খানের ছেলেবেলা, মা-বাবা, গৌরী, সিনেমা আর পুরস্কারের গল্প বাংলায়। প্রতিটি লেখার শেষে সূত্র দেওয়া আছে।">
<!-- home, en -->
<title>Shah Rukh Khan: Life, Family and Film Stories | Fans of SRK</title>
<!-- s08 -->
<title>শাহরুখ খানের “কিং”: পাঠান থেকে রাজার ফেরা | Fans of SRK</title>
<!-- s09 -->
<title>শাহরুখ খানকে কেন “কিং খান” বলা হয়? | Fans of SRK</title>
```

Put the name and topic first; long titles get cut. Give every page its own description. s09 has a single source, so add a second before promoting it.

### 8. Thin structured data (medium-high)

**Evidence.** Only story pages have JSON-LD. Home, About and Privacy have none. Missing: WebSite, Organization details, BreadcrumbList, ItemList, dates, image, `about`.

**Fix.** Markup must match what readers can see. It helps understanding and eligibility; it does not guarantee a special result.

Home page only:
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {"@type": "WebSite", "@id": "https://DOMAIN/#website", "url": "https://DOMAIN/",
     "name": "Fans of SRK", "alternateName": ["ফ্যানস অফ এসআরকে", "DOMAIN"],
     "inLanguage": ["bn", "en"], "publisher": {"@id": "https://DOMAIN/#org"}},
    {"@type": "Organization", "@id": "https://DOMAIN/#org", "name": "Fans of SRK",
     "url": "https://DOMAIN/", "logo": "https://DOMAIN/icons/icon-512.png",
     "description": "Unofficial fan site. Not affiliated with Shah Rukh Khan.",
     "sameAs": ["REAL_FACEBOOK_URL", "REAL_YOUTUBE_URL"]}
  ]
}
```

Story page:
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {"@type": "Article", "@id": "https://DOMAIN/stories/road-to-king/#article",
     "mainEntityOfPage": "https://DOMAIN/stories/road-to-king/",
     "headline": "পাঠান থেকে “কিং”: রাজার ফেরার পথ",
     "description": "SAME AS THE PAGE DESCRIPTION",
     "inLanguage": "bn",
     "datePublished": "REAL_DATE_WITH_+06:00", "dateModified": "REAL_DATE_WITH_+06:00",
     "image": ["https://DOMAIN/og/road-to-king-16x9.png", "https://DOMAIN/og/road-to-king-1x1.png"],
     "author": {"@type": "Organization", "name": "Fans of SRK", "url": "https://DOMAIN/about/"},
     "publisher": {"@id": "https://DOMAIN/#org"},
     "about": [
       {"@type": "Person", "name": "শাহরুখ খান", "alternateName": ["Shah Rukh Khan", "SRK"],
        "sameAs": ["https://en.wikipedia.org/wiki/Shah_Rukh_Khan"]},
       {"@type": "Movie", "name": "King", "datePublished": "2026-12-24"}
     ],
     "citation": ["SOURCE_URL_1", "SOURCE_URL_2"]},
    {"@type": "BreadcrumbList", "itemListElement": [
      {"@type": "ListItem", "position": 1, "name": "গল্প", "item": "https://DOMAIN/stories/"},
      {"@type": "ListItem", "position": 2, "name": "ফেরা", "item": "https://DOMAIN/topics/comeback/"},
      {"@type": "ListItem", "position": 3, "name": "পাঠান থেকে “কিং”"}]}
  ]
}
```

- Switch `author` to a `Person` once a real named writer or reviewer is shown.
- Topic and archive pages: `CollectionPage` with an `ItemList` of the stories shown.
- Person pages: put the subject as `about` on the page. Never make Shah Rukh Khan the site's `Organization`, `author` or `publisher`.
- Skip FAQ, Review and rating markup.
- Test with the [Rich Results Test](https://search.google.com/test/rich-results).

### 9. Weak internal linking (medium-high)

**Evidence.** A story links only to home, About, Privacy and its previous/next by file number. The series label is not a link. No `/stories/` page exists (404). With 105 stories, home would be the only hub, and old stories would sit dozens of clicks apart.

**Fix.** Use the site map in `ui.md` section 3 (section 3 below). In addition:
- 2 to 4 links inside each article where a person or film is first named, with natural words, not repeated keywords.
- A "related stories" block of three.
- Every story reachable from home in three clicks or fewer.

### 10. One shared preview image (medium)

**Evidence.** Every page uses the same `og.png` (1200×630, about 103 KB). Facebook is likely to be a main sharing channel, and every share looks identical. Pages contain no `<img>`, so Google Images has nothing to show.

**Fix.** `tools/make-og.mjs` and `tools/render-cards.mjs` already draw branded images. Make a 1200×630 and a square card per story and language, containing the title. Add `og:image:alt`, `og:locale` (`bn_BD` / `en_US`), `article:published_time`. Show the card on the page with real alt text. Keep the "no real photos" rule unless licences are cleared.

### 11. Article text appears late and hidden (medium)

**Evidence.**
- At 375×812, the full article on s08 starts about 2,770 px down, more than three screens, after five slides that repeat the same facts. A "skip to full story" link exists.
- Paragraphs, the opening summary and sources start at `opacity:0` and wait for JavaScript. If the script fails they stay invisible.
- The first slide repeats the title.

The text is in the HTML, so this is mainly a reader problem and a rendering risk, not proof of an indexing failure.

**Fix.** Open with a two or three sentence answer, then the article. Move slides below or drop them. Never hide main text by default.

Live stories are 169 and 113 Bangla words. Google has [no word-count target](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), so do not pad. But 113 words from one source rarely adds more than the source did. Combine several sources, give context, and note where they disagree.

### 12. Core Web Vitals risks (medium, not measured)

**Evidence.** HTML is about 7 to 8 KB compressed, and server response was 0.15 s in four of five requests from my connection. No layout shift was recorded in one cached mobile-size load; this was not a field test. Risks:
- Eight font files, about 255 KB, dominate the page.
- **All** static files, including hashed `/_astro/` files and fonts, are sent with `max-age=0, must-revalidate`.
- Fading in the opening summary can delay the largest paint.
- Large blurs and constant background motion cost battery and smoothness on cheap phones.

**Fix.** Cut to three or four font files, remove scroll fades, and send long cache headers (item 13). Then test 10 pages in PageSpeed Insights on mobile.

### 13. 404 page, slashes and cache headers (medium)

**Evidence.** Unknown addresses return a correct 404 status but a bare English "The page could not be found". `/about` and `/about/` both return 200, as does `/index.html`. Canonicals reduce the duplicate risk.

The workflow writes its own `.vercel/output/config.json` with only `{"version":3}`. Settings added to `vercel.json` would therefore probably not take effect; the rules belong in that generated file.

**Fix.** Add `site/src/pages/404.astro` in Bangla with links to topics, `noindex`, and no canonical. Then, in `publish.yml`, following the [Build Output format](https://vercel.com/docs/build-output-api/configuration):

```json
{
  "version": 3,
  "routes": [
    {"src": "^/index\\.html$", "status": 308, "headers": {"Location": "/"}},
    {"src": "^/((?:[^/]+/)*[^/.]+)$", "status": 308, "headers": {"Location": "/$1/"}},
    {"src": "^/_astro/.*$", "headers": {"Cache-Control": "public, max-age=31536000, immutable"}, "continue": true},
    {"handle": "filesystem"},
    {"handle": "error"},
    {"status": 404, "src": "^/.*$", "dest": "/404.html"}
  ]
}
```

I have **not** deployed this. Test on a preview: a story with and without the slash, a missing page (must stay 404), a font, the sitemap. Give fonts a long cache only after adding a version to their file names.

### 14. Service worker (low-medium)

**Evidence.** `sw.js` is network-first, which is sensible. But it stores every response, including 404s, with no limit, and on failure returns the home page for any missing request, even an image or script, under the wrong address.

**Fix.** Store only `res.ok` responses, cap at about 30 pages, return a small offline page for page visits only, and add a new cache version when the `/en/` split ships. This affects returning readers, not Google rankings.

### 15. Text that goes stale (low-medium)

**Evidence.** s08 opens with "কিং এখন বড় পর্দায়". That is true for a few weeks.

**Fix.** Use dates ("২৪ ডিসেম্বর ২০২৬ মুক্তি পায়") in article text, titles and descriptions. Never build a page around a countdown.

### 16. Headings (low)

Each page has one `<h1>`, which is good. Story articles have no `<h2>` inside the text, footer labels are `<h4>` with no `<h3>` above, and hidden English doubles the headings. After the language split, use descriptive `<h2>`s in longer pieces and make footer labels plain text.

---

## 3. Address and language structure

This follows the site map in `ui.md`, so both reviews describe one structure.

| Bangla (default) | English (only when translated) |
|---|---|
| `/` | `/en/` |
| `/stories/` | `/en/stories/` |
| `/stories/<slug>/` (unchanged) | `/en/stories/<slug>/` |
| `/topics/<topic>/` | `/en/topics/<topic>/` |
| `/life/` | `/en/life/` |
| `/people/`, `/people/<slug>/` | `/en/people/<slug>/` |
| `/films/`, `/films/<slug>/` | `/en/films/<slug>/` |
| `/about/` | `/en/about/` |

- Keep short Latin slugs in both languages. They share and copy cleanly. Google accepts Bangla in URLs, but there is no need to change.
- Keep stories flat under `/stories/`. A story can change topic without changing address.
- Filtered lists (`?topic=family&era=delhi`) carry a canonical to `/stories/` and stay out of the sitemap. Topics that deserve to rank have their own page.
- Paginated pages (`/stories/2/`) have their own canonical and plain links.
- Do not publish an empty hub. Wait for three stories or a properly sourced reference text.

## 4. Hub pages

Nineteen plan categories are too many for a menu. Group them:

| Hub | Plan categories it holds |
|---|---|
| `/life/` | childhood-parents, delhi-theatre, television, comeback |
| `/topics/family/` | family, childhood-parents |
| `/films/` | early-films, iconic-films, craft, music |
| `/people/` | directors, co-stars, team |
| `/topics/work/` (awards, business) | awards, business, tv-hosting |
| `/topics/fans/` | fans, giving, books-documentary |

Each hub: a 100 to 200 word introduction written for that page, a "start here" story, then the full list.

---

## 5. Google's rules and the 100-page risk

**What Google says**
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies): scaled content abuse means many pages made mainly to manipulate rankings and not help users, however they are made. Examples include AI pages that add no value, scraped content altered by translating or using synonyms, and stitching sources together without adding value.
- [Generative AI guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content): AI is fine for research and structure. Output must be fact-checked and reviewed, including titles, descriptions and markup. Trade press reports that the manual fact-check wording was [strengthened on 1 October 2026](https://searchengineland.com/google-search-now-says-its-critical-to-manually-factcheck-and-review-all-ai-generated-content-for-accuracy-and-trustworthiness-493070).
- [Helpful content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content): trust matters most in E-E-A-T, which is not itself a single ranking factor. Warning signs include heavy automation across many topics, summarising others without adding value, and changing dates to look fresh.
- There is no published limit on pages per day and no rule against AI as such.

**Frank assessment.** "Combine several sources and rewrite in a natural tone" is close to the stitched-content example *if that is all that happens*. Rewording to sound human does not solve it; adding value does. A new domain with no reputation, 100 pages in one day and no named reviewer is a poor starting position. Possible results are slow or partial indexing, weak rankings, or in the worst case a spam action. I cannot put a probability on it.

**What reduces the risk**
1. A person opens every source and signs off. Record who and when.
2. Each story passes this test: *what does a reader get here that no single source gives them?* Good answers:
   - Resolving conflicts. Sources disagree on the year his father died (1980 or 1981), his mother's death (1990 or 1991) and who built Mannat. Say so openly. BOOM and NewsMeter have already questioned the viral claim about his father and the Quit India movement.
   - Bangladesh context, such as the 2010 Dhaka concert, and Pathaan and Jawan in Bangladeshi cinemas.
   - Careful Bangla explanation of material that exists mainly in English.
   - Original timelines and tables.
3. Vary the shape. One hundred pages with the same template and rhythm look mass-produced.
4. Merge weak ideas instead of publishing them.
5. No copied passages, invented quotes, hidden text, bought links, fake reviews or keyword lists.
6. No rumour pages. Autocomplete includes his sister's health, his youngest child, relationships and staff salaries. Skip them: private people, a minor, or unverifiable figures.

### Cadence

| When | Publish | Check before continuing |
|---|---|---|
| Before launch | Domain, language split, sitemap, dates, About, 404 | Rich Results Test clean |
| Week 1 | 12 to 15 best stories, 4 reference pages, hubs | Sitemap read in Search Console |
| Weeks 2 to 4 | 3 to 5 a week | Are most pages indexed? |
| Month 2 onward | 4 to 6 a week if review keeps up | Look at queries monthly |
| About month 5 to 6 | 100+ | Merge or improve pages with no impressions |

These numbers are my judgement, set by how fast one person can check sources. They are not a Google rule.

**If the owner wants all 100 live now:** put them live, but add `<meta name="robots" content="noindex,follow">` and leave out of the sitemap any story not yet signed off by a person. Remove the tag as each one passes. Unchecked claims about real people should not be public at all, whether indexed or not.

---

## 6. Demand and competition

**Pageviews, December 2025 to November 2026** (Wikimedia API, human readers):

| Article | English | Bangla |
|---|---:|---:|
| Shah Rukh Khan | 2,106,350 | 13,136 |
| Filmography | 821,385 | not fetched |
| Gauri Khan | 415,791 | 2,714 |
| Aryan Khan | 392,135 | 1,970 |
| Suhana Khan | 249,208 | not fetched |
| Red Chillies Entertainment | 198,123 | 817 |
| Awards list | 51,364 | not fetched |
| King (2026 film) | 1,923,432 | not fetched |

How to read this: English interest is far larger, with far stronger competitors. Bangla Wikipedia is not a measure of all Bangla demand, since those readers also use news sites, Facebook, YouTube and English pages. Film pages attract more interest than people pages.

**Who publishes on these topics**
- **Bangla:** Prothom Alo, The Daily Star Bangla, Risingbd, Jugantor, Desh Rupantor, bdnews24, Ittefaq topic pages, and Bangla Wikipedia, which has a long main article plus separate film and award lists. News coverage tends to be single articles tied to a date.
- **English:** Wikipedia, IMDb, Filmibeat, NewsBytes, Bollywood Hungama, Pinkvilla, DNA, BollywoodShaadis.
- My search for a dedicated SRK fan or biography site returned none in the top results. That suggests a gap, not proof that none exists.

**Gaps a small site can win**
1. Bangla pages about his mother. A Bangla search returned almost only English articles.
2. His manager and his directors in Bangla. Same pattern. His theatre teachers may be similar, but I did not search for them.
3. Bangladesh and SRK. Local, sourced and hardly collected anywhere.
4. "Is it true?" pages on viral claims, in Bangla.
5. A clear Bangla film list with year, director and role, connected to stories. Bangla Wikipedia is a strong rival here.

**Hard for now:** `শাহরুখ খান`, `Shah Rukh Khan`, age, net worth, "King review", photos, songs. Google often answers age directly.

**Spelling.** Google's suggestions correct `জাওয়ান` to `জওয়ান`. The live story uses `জাওয়ান`; the plan uses `জওয়ান`. Use `জওয়ান` everywhere. Use `শাহরুখ খান` consistently, with "Shah Rukh Khan" and "SRK" once near the top of key pages. Do not stuff misspellings into the text.

### Keyword-to-page map

**R** = new reference page. **sNN** = story in `story-plan.json`, or an existing story for s01 to s09.
Evidence: **A** = appeared in autocomplete on 25 Dec 2026. **J** = my judgement, not confirmed by data.
Difficulty is my estimate. One main page per query, so pages do not compete with each other.

| # | Query | Intent | Page | Evidence | Difficulty |
|---|---|---|---|---|---|
| 1 | শাহরুখ খান জীবনী | Overview | R `/life/` | A | High |
| 2 | শাহরুখ খানের বয়স কত / জন্ম তারিখ | Quick fact | R `/life/`, fact box | A | High |
| 3 | শাহরুখ খানের জন্মস্থান কোথায় | Quick fact | R `/life/`; s12 | A | Medium |
| 4 | শাহরুখ খানের বাবার নাম কি | Quick fact | R `/people/meer-taj-mohammed-khan/`; s13, s17 | A | Low-med |
| 5 | শাহরুখ খানের বাবার বাড়ি কোথায় | Fact | Same page, Peshawar section; s17 | A | Low |
| 6 | শাহরুখ খানের মায়ের নাম কি | Quick fact | R `/people/lateef-fatima-khan/`; s07 | A | Low |
| 7 | শাহরুখ খানের পরিবার | Overview | R `/topics/family/` | A | Medium |
| 8 | শাহরুখ খানের ছেলে মেয়ে কয়জন | Quick fact | `/topics/family/`, one line only for the minor | A | Medium |
| 9 | শাহরুখ খানের স্ত্রীর নাম কি / গৌরী খান | Fact | R `/people/gauri-khan/`; s70 | A | Medium |
| 10 | শাহরুখ খানের স্ত্রী কোন ধর্মের | Fact | `/people/gauri-khan/`, only from her own interviews | A | Medium |
| 11 | শাহরুখ গৌরী প্রেমের গল্প | Story | s06, s69 | A (in English) | Medium |
| 12 | শাহরুখ খানের বোন | Fact | `/topics/family/`, name and relation only | A | Low |
| 13 | শাহরুখ খানের মেয়ের নাম কি / সুহানা খান | Fact | R `/people/suhana-khan/`; s01, s02 | A | Medium |
| 14 | শাহরুখ খানের ছেলের নাম কি / আরিয়ান খান | Fact | R `/people/aryan-khan/`; s72 | A | High (shared name) |
| 15 | শাহরুখ খানের বাড়ির নাম কি / মান্নাত | Fact, history | s71 | A | Medium |
| 16 | শাহরুখ খানের ম্যানেজার | Who is | s73 | A | Low |
| 17 | শাহরুখ খানের প্রথম সিনেমা কোনটি | Quick fact | s31, linked with s30 on which was filmed first | A | Medium |
| 18 | শাহরুখ খানের মুভি লিস্ট / ছবির তালিকা | List | R `/films/` | A | High |
| 19 | শাহরুখ খানের মোট ছবির সংখ্যা কত | Quick fact | `/films/`, explain how cameos are counted | A | Medium |
| 20 | শাহরুখ খানের সেরা ১০ মুভি | List | R guide with stated criteria | A | High |
| 21 | শাহরুখ খান কাজল মুভি | List, story | s56 | A | Medium |
| 22 | শাহরুখ খানের কিং মুভি | Film information | R `/films/king/`; s08 | A | High |
| 23 | জওয়ান মুভি শাহরুখ খান | Film | R `/films/jawan/`; s55, s104 | A | High |
| 24 | শাহরুখ খানের উক্তি | Quotes | R only with verified, dated, sourced quotes | A | Medium |
| 25 | শাহরুখ খানকে কিং খান বলা হয় কেন | Explain | s09 | A (in English) | Low-med |
| 26 | শাহরুখ খানের পুরস্কার তালিকা | List | R `/topics/awards/`; s85 to s90 | J | Medium |
| 27 | ঢাকায় শাহরুখ খান ২০১০ কনসার্ট | Story | s96 | J | Low |
| 28 | বাংলাদেশে পাঠান / জওয়ান মুক্তি | Story | s97 | J | Low |
| 29 | শাহরুখ খানের পড়াশোনা | Fact | s21, s19 | A (in English) | Low |
| 30 | শাহরুখ খানের সংগ্রামের গল্প | Story | s16, s23 | A (in English) | Medium |
| 31 | shah rukh khan father name / history | Fact | `/en/people/meer-taj-mohammed-khan/` | A | Medium |
| 32 | shah rukh khan father freedom fighter | Fact-check | Same page, claim section | J | Medium |
| 33 | lateef fatima khan education / profession | Fact | `/en/people/lateef-fatima-khan/` | A | Medium |
| 34 | shah rukh khan manager before pooja dadlani | Fact | `/en/stories/pooja-dadlani-manager/`, if sourced | A | Low-med |
| 35 | shah rukh khan bodyguard name | Who is | `/en/stories/security-in-the-crowd/` (s74) | A | Medium |
| 36 | shah rukh khan theatre group | Fact | `/en/stories/barry-john-and-tag/` (s22) | A | Low-med |
| 37 | shah rukh khan first tv serial | Fact | s25 and s26, state the order clearly | A | Medium |
| 38 | shah rukh khan yash chopra movies list | List | `/en/stories/yash-chopra-long-partnership/` (s48) | A | Medium |
| 39 | shah rukh khan karan johar movie | List, story | `/en/stories/karan-johar-from-ddlj-set/` (s50) | A | Medium |
| 40 | why shah rukh khan is called king of bollywood | Explain | English version of s09 | A | Medium |
| 41 | how many national awards shah rukh khan | Fact | `/en/topics/awards/` | A | High |
| 42 | red chillies entertainment owner / movies list | Fact | s80 | A | High |

**Reference pages to write first:** 1, 4, 6, 7, 9, 18, 26. Then King and Jawan. Net worth (`কত টাকার মালিক`) is popular, but publish only a dated figure from a named list such as Hurun or Forbes, or leave it out.

**Page pattern for a fact query**
1. `<h1>` naming the person.
2. A direct answer in two sentences.
3. Short fact table with a source for each line.
4. The story.
5. "যেখানে সূত্র মেলে না": where sources disagree.
6. Related stories, sources, dates, reviewer.

---

## 7. Services

| Service | Why | Cost | Owner must do |
|---|---|---|---|
| **Google Search Console** | Real queries, indexing, errors | Free | Sign in and verify. For the current address use an HTML tag or file (URL-prefix). With an own domain, use DNS for a [Domain property](https://support.google.com/webmasters/answer/9008080). Submit the sitemap |
| **Custom domain** | Permanent address, brand | About $10.44 to $10.46 a year for .com at Cloudflare, per third-party reports; Cloudflare says it [adds no fee](https://www.cloudflare.com/application-services/products/registrar/buy-com-domains) but I did not see a live price | Buy it in their own name, add DNS, turn on auto-renew |
| **Bing Webmaster Tools** | Second engine, link data | I expect free; price not checked | Sign in; can import from Search Console |
| **[IndexNow](https://www.bing.com/indexnow/getstarted)** | Tells Bing about new pages; Google does not use it, as far as I know | No price stated | None; the workflow can send it |
| **PageSpeed Insights, Rich Results Test** | Speed and markup checks | Free | None |
| **Google Trends** | Compares topics, seasonal interest | Free | None |
| **Google Keyword Planner** | Volume ranges | Needs a Google Ads account; terms not checked | Create the account |
| **Vercel Web Analytics** | Visits by page | [50,000 events a month on Hobby](https://vercel.com/docs/plans/hobby) | Turn on; update the privacy page |
| **Ahrefs or Semrush** | Competitor and volume data | Paid; prices not checked | Skip for now. Consider after 6 months of Search Console data |

**Vercel plan.** Hobby is for [personal or non-commercial use](https://vercel.com/legal/terms). Before adding ads, sponsorship or paid links, move to Pro, listed at [$20 per developer seat a month](https://vercel.com/docs/plans/hobby), or another host.

**Links and promotion, honestly earned.** Share each story from the brand's own Facebook, YouTube and Instagram with its link. Offer the Bangladesh pieces to local entertainment reporters. Answer fan-group questions when a page truly helps. Do not buy links or add your own site to Wikipedia.

---

## 8. Order of work

1. Owner: buy the domain, open Search Console.
2. Split languages, add `/en/`, hreflang and per-language titles.
3. Add dates, reviewer, AI disclosure, contact email.
4. Sitemap, robots.txt, 404, redirects, cache headers.
5. JSON-LD and per-story images.
6. Hubs and the first seven reference pages.
7. Launch 12 to 15 reviewed stories, then follow the cadence.

**What to watch monthly in Search Console:** pages indexed against pages submitted, Bangla queries with impressions but few clicks (improve the title), and pages with no impressions after three months (improve or merge). Expect weeks to months before results can be judged.
