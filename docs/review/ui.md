# UI/UX review: Fans of SRK

Reviewed 25 December 2026. Live site https://fan-of-srk.vercel.app plus source in `site/src`, at 1440×900 and 390×844 in headless Chrome. The trailer-size bug is excluded because it is already being fixed.

Short file names used below: **Base** = `site/src/layouts/Base.astro`, **index** = `site/src/pages/index.astro`, **slug** = `site/src/pages/stories/[slug].astro`, **stories.ts** = `site/src/stories.ts`.
Screenshots are temporary files in `/private/tmp/claude-501/s/877550489515/scratchpad/ui/`. Take new ones if that folder is gone.

## Verdict

The engineering is clean and light (282 KB for a story page, fonts included). It feels unprofessional for four reasons:

1. **It introduces itself instead of telling a story.** The first screen on both desktop and mobile is a slogan, a crown, two buttons and "2 stories / 7 source links / 0 invented quotes". No story title is visible.
2. **Everything looks the same.** Black background, gold outline, crown, rounded card. A story about his mother looks identical to one about a film release.
3. **Effects stand in for content.** Nine endless animations run on the home page. Each story spends five near-empty cards on text that is repeated below, in front of an article of under 170 words.
4. **There is no structure to grow into.** No archive, topics, people, films, timeline or search. With 100 stories the mobile home page becomes about 32 screens long.

**Direction:** act like a small magazine with a reference library behind it. Lead with stories, give each topic its own colour and drawing style, let readers enter by life period, person or film, and keep motion for one or two moments.

---

## 1. Comparable sites

"Opened" means the page was fetched, rendered, or both. What I saw is limited to the pages listed.

| Site | What I saw | What to borrow |
|---|---|---|
| **The Pudding** (pudding.cool) | Dark page. Search box and six filters (Our Faves, Popular, Updating…) sit above a 3-column grid. Each item has a number, month, bold cover colour, short title and one line. "Load more" at the end. | Closest visual model. Dark works *because every cover has its own colour*. Put stories, search and filters on the first screen. Keep the number + date + title + one-line formula. |
| **Beatles Bible** (beatlesbible.com; home and People) | Menu by kind of thing: History, Songs, Albums, People, Features, Map. A People directory "from wives and girlfriends, friends, colleagues and collaborators". Search and "song of the day". | Best information model for a fan archive. Copy the **People directory** and the daily pick. Do not copy its plain template look or 11-item menu. |
| **Bowie Bible** (bowiebible.com) | "Ten key dates" from 1947 to 2016, each linking to a dated article. Song of the day, album of the month, day-by-day history. | A **"ten key dates" strip** on the home page. It makes a big archive approachable. |
| **Timeline of African American Music**, Carnegie Hall (timeline.carnegiehall.org) | Vertical decade bands, three colour-coded traditions, lines linking related items, a Filters button and a **List View** link. Separate entries for performers, genres and stories. | Colour lanes on the timeline, and always a plain list as the accessible alternative. Skip the zoom canvas; it is too heavy for phones. |
| **Bob Marley** (bobmarley.com/history) | One long life story in ten named chapters, collapsible, followed by awards. | Named **chapters of a life**, not only dates. Do not hide the text in accordions. |
| **Johnny Cash** (johnnycash.com; About and Timeline) | About splits into Biography, Books, Awards, Tour History, Timeline. The timeline offers "This day in history" and "Milestones". | **"On this day"** is a cheap reason to return. Milestones and all events as two views. |
| **The Beatles** (thebeatles.com; home, Songs, Timeline) | Songs is a plain table: A–Z letters, title, date. The timeline is a run of photos with no visible years. | Use a **plain sortable table** for the filmography. The timeline shows what to avoid: dates must be visible. |
| **Prothom Alo** (prothomalo.com; Entertainment and one article) | Large topic title, a row of sub-topics, one lead story plus smaller ones. Article: topic label, headline, author, updated time, share, text-size and save. Measured body text **18px / 30.6px, zero letter-spacing, 622px wide**; article headline 42px / 59px (1.4). | This is what Bangla readers are used to. Copy the topic page pattern, the byline and date, and the text-size control. |
| **Wikipedia: Shah Rukh Khan** (en) | Fact box, contents list, life split by period, separate filmography and awards pages, numbered citations. | A **fact box** and **numbered citations inside the text**. Our edge over it is Bangla, warmth and brevity. |
| **Taylor Swift** (taylorswift.com) | "Archive" with one card per album era, each with "View This Era". | **Eras as doors.** Split his career into named eras, each with its own colour and page. |
| **Banglapedia** (en.banglapedia.org) | A–Z index, browse by category, separate Bangla edition. | Separate address for each language, and an A–Z index of people. |

Also opened, little to borrow: **elvisthemusic.com** (a shop with news) and **springsteencenter.org** (a museum visit site). **rockhall.com/inductees** loaded only its menu and a cookie banner, so its browsing was not assessed.

**Could not open:** Britannica and BBC Bangla (blocked for the fetch tool), Anandabazar (same), Roar Bangla (its archive now redirects to a login page), Nobel Prize biography pages (403), elvis.com (timed out). Nothing here relies on them. Search found no strong dedicated SRK fan archive; results were mostly databases and encyclopedias. That was one search, not proof, but the space looks open.

---

## 2. Findings, ranked by impact

### Critical

**F1. The home page hides the product.**
Evidence: `home-d-0.png`, `home-m-0.png`; the hero is forced to a full screen at index:128. The headline describes the site and the lead (index:22) is a policy statement.
Fix: delete the hero, crown, stats, ticker and scroll hint (index:14–48). Open with a lead story (section 4). Keep one intro line under the logo: `শাহরুখ খানের জীবন, ছবি আর মানুষগুলোর গল্প`. Move the source policy to About and to each story's source section.

**F2. No way to browse 100 stories.**
Evidence: the menu has two items (Base:203–207). All stories render in one grid (index:76–91). I cloned cards to reach 100: the desktop page grew to 15,134px, with the trailer starting at 13,475px; mobile grew to 27,410px, about 32 screens. Only four topic labels exist (stories.ts:27) and they are not links (slug:31).
Fix: build the sitemap in section 3, and cap the home page at about 14 stories.

**F3. The story page shows the summary before the story, five screens tall.**
Evidence: `story-d-0.png`, `story-d-2.png`, `story-m-1.png`. On mobile the article starts at 2,771px, 3.3 screens down. Card 1 repeats the headline directly above it. Cards show raw `|` separators written for Instagram (`story-d-3.png`: `"কিং" | পরিচালক সিদ্ধার্থ আনন্দ | হিন্দি…`). "Skip to the full story" (slug:39) admits the problem. English readers do not get the cards at all (`data-l="bn"`, slug:44).
Fix: remove the pinned cards (slug:43–63, CSS 130–158, and the rail script in Base). Replace with one compact box, `সংক্ষেপে`, of three plain bullets, only on stories over 400 words. Keep `carousel_slides_bn` for social posts only.

**F4. Articles are too thin for the design around them.**
Evidence: `article_bn` runs from 54 to 169 words across the nine files, and both live stories say "১ মিনিট পড়া". `paragraphs()` cuts the text mechanically every 2–3 sentences (stories.ts:57–70), so breaks ignore meaning.
Fix: target 500–900 Bangla words for a feature and 200–350 for a short. Store real structure (section 6) and delete `paragraphs()`. Do not pad: a short stays a short and uses the short layout.

**F5. Letter-spacing breaks Bangla words.**
Evidence: `z-eyebrow.png`, `z-eyebrow2.png`. The top line that joins Bangla letters (matra) is visibly cut in `এক নজরে` and `সত্যি গল্প`. Measured 2.34px on section labels. Sources: `.eyebrow` .18em (Base:119), `.tag` .08em (Base:125), `.lang span` (Base:102), footer headings (Base:149), `.pg small` (slug:191), `.curtain small` and `.play-label` (index:192, 197), and a negative value on `.display` (Base:121). Headlines at −.005em are not visibly broken, but still should be 0.
Fix: zero letter-spacing for all Bangla. Allow it only on Latin text:
```css
:lang(bn), :lang(bn) * { letter-spacing: 0 }
.latin-caps { letter-spacing: .08em; text-transform: uppercase } /* Latin only */
```
Put `lang="en"` on Latin runs such as the wordmark, and make sure component rules do not override this. Give labels presence through size (15px) and colour.

### High

**F6. One look for every topic.**
Evidence: `home-d-1.png`. Cards differ only in text. The same crown appears in the header, hero, each beat card, divider and footer.
Fix: keep the crown for the logo only. Give each topic a colour and a drawn cover:

| Topic | Colour | Contrast on `#0a0a0a` | Drawing motif |
|---|---|---|---|
| শৈশব ও পরিবার | `#e8836b` | 7.4 | window, tea cup, letter |
| ছবি | `#d4af37` | 9.4 | light beam, screen, film strip |
| মানুষ ও বন্ধুত্ব | `#6fb3a8` | 8.2 | two chairs, overlapping circles |
| পুরস্কার ও স্বীকৃতি | `#c99bd6` | 8.6 | rays, ribbon, steps |
| ব্যবসা ও ক্রিকেট | `#8fa8e0` | 8.3 | grid, stadium curve |
| ভক্ত ও মান্নাত | `#9dbb6a` | 9.2 | gate, crowd of dots, sea line |

Build one `<Cover>` Astro component that outputs inline SVG from `topic`, `year`, `motif` and a seed based on the slug. Three compositions: large year numeral, object, or a big Bangla letter or word. Use flat shapes with at most three colours. **No portrait, silhouette, signature pose, film poster or logo.** Draw about 24 motifs and reuse them. For flagship stories, commission or hand-draw a cover. Use the same component at build time for a separate share image per story; today every page shares `og.png` (Base:12).

**F7. Too much motion.**
Evidence: nine endless animations counted on the home page: three drifting glows, logo shine, two pulses, scroll wheel, floating crown, marquee. Also a cursor spotlight (Base:193, 258–277), card glow (index:166–167), word-by-word headline (index:132) and scroll fade-in on most blocks, including article paragraphs (slug:68).
Fix: delete all of those. Keep (a) the reading progress bar, (b) the cover-to-story page transition, (c) a hover colour change under 200ms. Never fade in article text. Reduced-motion support already exists (Base:171); keep it.

**F8. Content disappears if the script fails.**
Evidence: `nojs.png`. Without JavaScript, everything marked `.rv` stays at opacity 0 (Base:141), so story cards and article text are invisible.
Fix: removing `.rv` solves it. If any is kept, hide content only under an `html.js` class set by an inline script.

**F9. English is hidden inside the Bangla page.**
Evidence: both languages are in every page and toggled with `display:none` (Base:68–69). After switching, the browser title stays as it was, and there is no English address to share. "English article" is really the video subtitle text (`subtitle_en`, slug:12), and the English summary line is its first sentence (slug:35).
Fix: Bangla at `/…`, English at `/en/…`, each a real page with its own title, description and `lang`. The switch becomes a link to the same story, marked `hreflang`. If a story has no English version, link to `/en/` and say so.

**F10. Page text shows through the header.**
Evidence: `home-d-1.png`, `story-m-4.png`. Headlines scroll behind the logo and menu and stay readable, because the bar is 62% opaque (`--glass`, Base:56 and 86) and the blur did not hide text in my headless captures. A normal browser may blur more.
Fix: solid `#0a0a0a` with a 1px bottom line. Drop the blur.

**F11. Stories do not lead anywhere.**
Evidence: the only links onward are previous and next by file number (slug:98–111, stories.ts:82). At the first story, "Start from the first one" points to the home page. Hashtags look like buttons but do nothing (slug:89).
Fix: remove hashtags from the site. Add "related" using this score at build time: +5 listed by hand in `related`, +3 per shared person, +3 per shared film, +2 same topic, +1 within three years. Show the top three, no more than two from one topic. Newest first breaks ties. Then show the next story *in life order*, labelled with its year.

**F12. Trust signals miss what matters.**
Evidence: the hero counts "০ বানানো উক্তি" (index:36), which invites doubt. Yet the story page has no publish date, no updated date and no author line, and sources are a flat list with no link to the claim they support. "Let us know if you spot a mistake" (slug:93) gives no way to do so, and `contact_email` is empty in `brand/brand.json`.
Fix: add `প্রকাশ` and `হালনাগাদ` dates, a byline, numbered citations in the text (`[১]`) linking to the source and back, and a working "ভুল জানান" link. The owner must supply an email address or form.

### Medium

**F13. Bangla type settings.**
- Headlines use line-height 1.28 (Base:121). Prothom Alo uses 1.4 on articles. Stacked letters and vowel signs need room: use 1.4, and 1.45 on mobile.
- The mobile article is 16.8px with line-height 1.95 (slug:162), which is slightly small and too loose. Use 18px / 1.75 on mobile and 20px / 1.75 on desktop, 36rem wide.
- Everything important is weight 800, so nothing stands out. Use serif 700 for headlines, sans 600 for labels, 400 for text.
- `::first-line` styling (slug:164) turns gold wherever the line happens to break. Remove it.
- Straight quotes `"কিং"` sit beside curly `“কিং”` on the same page. Use curly quotes everywhere, converted at build time. Film titles read more calmly without quotes when set in a `<cite>` style.
- Stat labels split the counter from its number: `২` above `টি গল্প`. Write `১০২টি গল্প`.

**F14. Small tap targets on mobile.**
Evidence: menu links measure 19×37 and 48×37px with an 8px gap; the language switch is 31px high; footer links are 20px high.
Fix: at least 44×44px for header controls and 44px-high rows in the footer.

**F15. Structure for screen readers.**
Evidence: the story outline is H1 → "Sources" → footer H4; the article has no headings and the footer skips levels (Base:220, 228). There is no skip link. The language button does not expose which language is on.
Fix: skip link to `<main id="main">`, H2 for each story section, footer headings as H2 or plain text, and the language switch as a link (F9). Decorative SVG stays `aria-hidden`.

**F16. Contrast of small decorations.**
Evidence: main text (17.5:1), muted (7.1:1) and gold (9.4:1) are good. Card numbers at 55% gold are 3.5:1 (index:171) and the faded count is about 3:1 (slug:121, 151), under the 4.5:1 needed for small text. Card borders are 1.5:1, which is fine only while the card has other cues.
Fix: remove those numbers, or set them in `--muted`.

**F17. The 404 page is the hosting default, in English.**
Evidence: `nf-m-0.png` shows Vercel's "This page doesn't exist" with a debug code.
Fix: add `src/pages/404.astro` in Bangla with search, the six topics and three popular stories.

**F18. Footer and trailer details.**
- Footer "Principles" text is 19px next to 15px links, because only `li a` is sized (Base:151). Set the size on `li`.
- In the trailer placeholder the play button covers the word KING (`home-d-2.png`). Place the title at the bottom left and the button in the centre.
- The trailer should not be a permanent home section. Show it while a film is current, then only on the film page.

**F19. Performance is good; protect it.**
Evidence: 282 KB per story page, of which about 256 KB is eight font files. Fonts are served with `max-age=0`, so browsers recheck them every visit. The service worker saves every page it sees with no limit (`site/public/sw.js`).
Fix: use one variable font file per family if its Bangla subset is smaller than the static files it replaces, otherwise three Bangla weights in total. Set a one-year immutable cache on `/fonts/*` after adding a version to the file names. Limit the offline cache to the last 30 pages. Budgets: story page under 250 KB, home under 350 KB, own script under 25 KB, largest paint under 2.5s on a mid-range phone.

**F20. A dark-only reading page.**
Evidence: `color-scheme` is fixed to dark (Base:26).
Fix, after the items above: a light reading theme, off by default, with `#faf6ec` background, `#1d1a14` text (16.1:1), `#5f5745` secondary (6.6:1) and `#7a5a00` links (5.9:1). Put it beside a two-step text-size control on story pages.

---

## 3. Sitemap and navigation for 100+ stories

```
/                         Home
/stories/                 All stories: search, filters, 24 per page (/stories/2/ …)
/stories/<slug>/          Story (keep existing addresses)
/topics/<topic>/          6 topic pages
/life/                    Timeline of his life
/life/<era>/              6 era pages
/people/                  Directory of people
/people/<slug>/           Person page
/films/                   Filmography table
/films/<slug>/            Film page
/about/                   About, method, corrections, contact
/privacy/
/en/…                     Same structure in English, where translated
```

**Eras** (working names; the content team must confirm the dates against sources): দিল্লির দিন · টেলিভিশন ও মঞ্চ · বড় পর্দায় শুরু · রোমান্সের রাজা · প্রযোজক ও নতুন চেহারা · ফেরা (২০২৩ থেকে).

**Desktop header, 64px, solid:** logo · `গল্প` · `জীবন` · `মানুষ` · `ছবি` · (space) · search field · `EN`. About moves to the footer. Mark the current section, including on child pages; today only the exact home and About paths are marked (Base:15).

**Mobile header, 56px:** logo · search icon · menu icon, 44px each. The menu is a full-height `<dialog>` with the four sections, six topics in their colours, About, and the language link. No bottom tab bar.

**Page rules**
- Create a person or film page only when it has at least two stories *or* a sourced fact box of five facts. Otherwise link to a filtered list. This avoids dozens of empty pages.
- **Person page:** name, relation to him in one line, 80–150 word intro with sources, shared films, stories in life order. No photo; use a cover with initials or an object. People group as পরিবার, পরিচালক, সহশিল্পী, বন্ধু ও সহকর্মী, টিম.
- **Children:** the site promises no stories about minors. Do not create person pages for anyone under 18.
- **Film page:** year, director, cast, his role, official trailer embed if one exists, stories, sources.
- **Topic page:** topic title in its colour, two-line intro, a "start here" story, then the list.

**Archive, filters and search**
- Row 1: search. Row 2: topic chips with counts, one choice at a time. Row 3: era, person, film as native `<select>`, plus sort (`নতুন আগে` default, `জীবনের ক্রমে`).
- Keep state in the address (`?topic=family&era=delhi`), so Back and sharing work. Announce the count with `aria-live="polite"`: `১৮টি গল্প`. Always show `ফিল্টার মুছুন` when a filter is active.
- Mobile: chips scroll sideways; the selects sit behind one `ফিল্টার` button.
- Result row: 96px cover, topic, title, one line, year in his life, minutes. A compact list beats large cards here.
- Without JavaScript, chips are links to `/topics/…` and pages are plain links.
- **Search:** build one small JSON file per language (title, summary, people, films, year, aliases) and load it only when search opens. Match partial words. Pagefind works for Bangla but its documentation lists **no Bangla word-stemming**, so consider it later if full-text search is needed.
- Normalise both query and index with `normalize('NFC')`, strip zero-width characters, and treat Bangla and Latin digits as equal. `য়`, `ড়` and `ঢ়` can be stored two ways and will otherwise fail to match.
- Store Latin and common alternate spellings as aliases: `শাহরুখ / শাহরুখ খান / srk / shahrukh`, `গৌরী / gauri`, `ডিডিএলজে / ddlj`.
- No results: say so, then show the six topics and three popular people.

**Timeline (`/life/`)**
- One vertical column, grouped by era with a sticky era heading. Each event: year (large, serif), one sentence, topic colour dot, link to the story if one exists, source link.
- Two views: `মাইলফলক` (about 25) and `সব ঘটনা`. Topic chips filter both.
- Desktop: era list fixed on the left as jump links. Mobile: a horizontal era bar under the header.
- Real `<ol>` with `<time>`. No canvas, zoom or sideways scrolling.
- Data graphics worth building: films per year as a bar row, coloured by role type; awards by year; a film × director matrix. Each needs a sourced data file and a text table below it.

---

## 4. Home page, in order

1. **Header**, with the one-line introduction beneath the logo on the home page only.
2. **Lead story + two.** Desktop 8/4 columns: lead with a 16:9 cover, topic, title at 44px, summary, minutes; two smaller stories stacked at the right. Mobile: lead at 4:3, then two rows. The lead title must be visible at 390×844 without scrolling. Chosen by hand with `featured: true`; falls back to newest.
3. **`নতুন গল্প`**: six stories, three columns, then `সব গল্প (১০২)`.
4. **`জীবনের দশটি দিন`**: ten key dates in a row (Bowie Bible idea), each opening a story; link to the full timeline. On mobile, a vertical list of five.
5. **`বিষয় ধরে পড়ুন`**: six topic blocks in their colours, with counts.
6. **`তাঁর মানুষেরা`**: eight people: name, relation, story count.
7. **Data feature**: one graphic, such as films by year, linking to `/films/`.
8. **`আজকের দিনে`**: shown only when a sourced event exists for today's date. The site is static, so choose it in the browser from a small JSON file; hide the section when empty.
9. **Now showing**: trailer and film link, only while `releasePhase` is `now` or `before`.
10. **Footer**: sections, topics, About and method, corrections, privacy, and the unofficial notice.

Before there are about 20 stories, ship 1, 2, 3, 5, 9 and 10. Hide any topic with fewer than two stories. Never show an empty shelf or a count that looks weak.

Card rule: no border box and no glow. Cover on top, then topic in its colour (14px), title (22px serif, 1.4), one-line summary (16px muted), minutes. The whole card is one link, and the title underlines on hover.

## 5. Story page, top to bottom

Text column 36rem, centred. Wide items up to 60rem.

1. Path: `গল্প / পরিবার`, both links. No "01 / 02".
2. Title: serif 700, `clamp(2rem, 4.2vw, 3.5rem)`, line-height 1.4, up to 24ch.
3. Summary: one or two sentences, 20–22px, normal weight, `--text` rather than gold.
4. One meta line: byline · publish date · updated date · minutes · `৬টি সূত্র` (jumps to sources).
5. Cover, 16:9, up to 60rem.
6. `সংক্ষেপে`: three bullets, only above 400 words.
7. Body in sections with H2 headings every 150–250 words. Numbered citations in the text. At most one pull quote, and only a sourced, exact one; mark translations `(অনুবাদ)`.
8. Optional inline blocks: fact box, mini timeline, official video, data graphic, "related person" line.
9. End of story: share buttons (native share, copy link). WhatsApp and Facebook as plain links, no third-party scripts.
10. **`আরও পড়ুন`**: three related stories with covers (F11).
11. People and films in this story, as links.
12. Sources: compact numbered list, not large cards: publisher in bold, title, date if known. On mobile the current cards take 104–153px each. Then `ভুল চোখে পড়েছে? জানান`.
13. Next in life order: `এরপর, ১৯৯১: …`.

The header shows the story title after scrolling on desktop, as now. Progress bar stays. **Short layout** (under 350 words): same page without 6, H2 headings and 8.

## 6. Data the design needs

Add to each story file:
```jsonc
{
  "topic": "family",            // family | films | people | awards | business | fans
  "era": "delhi",
  "event_year": 1991,           // when it happened, for life order
  "people": ["gauri-khan"],
  "films": [],
  "related": ["for-his-mother"],
  "featured": false,
  "format": "feature",          // feature | short
  "published_at": "2026-12-25",
  "updated_at": null,
  "summary_bn": ["…", "…", "…"],
  "body_bn": [
    { "h": "…" },
    { "p": "… [1]" },
    { "quote": "…", "by": "…", "source": 2, "translated": true }
  ],
  "body_en": null,
  "aliases": ["…"],
  "cover": { "motif": "letter", "style": "object" }
}
```
Plus `people.json`, `films.json`, `events.json` and `topics.json`, each fact with a source. Fail the build on: unknown person, film or topic; citation number without a source; missing date; feature under 400 words. Replace the text sort on `id` (stories.ts:23) with `published_at`; `s100` would sort before `s11`.

`article_bn` and `subtitle_en` can stay as fallbacks while stories are migrated.

## 7. Build order

1. **Quick fixes:** F5, F7, F8, F10, F13, F14, F15, F17, F18. Mostly deletions and CSS.
2. **Story page:** new data fields, F3, F4, F12, then related stories (F11).
3. **Covers and colours** (F6), then the new home page (F1).
4. **Archive, topics, search** (F2). Needed before about 20 stories.
5. **English addresses** (F9). Do this before many pages are indexed.
6. **People, films, timeline**, as sourced data becomes available.
7. **Light theme, text size, data graphics** (F20).

**Done when:** a story title is visible on first load at 390×844; article text starts within 1.5 screens on mobile; any story is reachable in three taps from home; no Bangla text has letter-spacing; pages read fully with JavaScript off; the budgets in F19 hold with 100 stories loaded.
