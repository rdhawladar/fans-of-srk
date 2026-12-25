# Fans of SRK

A Bangla-first fan page for Shah Rukh Khan. **Fan page, not affiliated with Shah Rukh Khan.**

One true, public, sourced story becomes many formats:

```
stories/*.json ──► photocard + carousel PNG   (tools/render-cards.mjs)
              ├──► reel 9:16 + YouTube 16:9   (video/, Remotion, code-only visuals)
              ├──► narration                  (tools/tts.mjs, ElevenLabs)
              ├──► posting pack               (tools/export-captions.mjs)
              └──► website + PWA              (site/, Astro, Bangla/English)
```

Most stories are website-only articles (`"kind": "article"`): no script, so no narration, video or cards. Format: [docs/STORY-FORMAT.md](docs/STORY-FORMAT.md). Voice: [docs/review/tone-guide.md](docs/review/tone-guide.md).

## Rules (enforced by `npm run validate`)
- Only true, public stories with at least one source link. No invented quotes or events.
- Fan-page disclaimer in every caption, on the site and in every video.
- No real photos or film clips in automated output. No AI imitation of anyone's face or voice.
- No stories about minors (AbRam).
- A story is `pending_review` until a human approves it with `npm run approve -- s12 s13`. Only approved stories are published or voiced.

## Quick start
```bash
npm ci && npm run validate          # check stories
npm run cards                       # out/cards/<id>-<slug>/photocard.png, carousel-01..N.png
(cd site && npm ci && INCLUDE_DRAFTS=1 npm run build)   # preview site with drafts
node tools/make-story-og.mjs        # share images; run after every site build
npm run approve -- s12 s13          # approve stories and set their publish date
(cd video && npm ci && npx remotion studio src/index.ts) # preview videos
ALLOW_UNAPPROVED=1 node video/render.mjs s01 reel --frames=0-90 --scale=0.5   # quick test render
node tools/tts.mjs s01                                     # approved story → out/audio/s01.mp3 + s01.timing.json
node video/render.mjs s01 reel --audio=out/audio/s01.mp3   # scenes follow the narration's timestamps
CHROME_PATH=... node tools/make-og.mjs                     # site/public/og.png (social preview)
```

## Dates and countdowns
- `brand/brand.json` → `release.date` (24 Dec 2026) drives the video outro ("২৪ ডিসেম্বর / বড় পর্দায় “কিং”" before, "এখন বড় পর্দায়" for 30 days after) and the home page line.
- A story can write `{{days_bn}}` (Bangla words, "চার") and `{{days_en}}` ("4 days"). They are filled for the story date: `STORY_DATE=YYYY-MM-DD`, default today in Bangladesh. From release day on, such a story is skipped everywhere (cards, captions, voice, video, site).
- The site rebuilds every night at 00:05 Bangladesh time so these texts stay current. The trailer on the home page is an **embed** of `release.trailer_youtube_id` from the official Red Chillies channel.

## Daily flow
1. 11 PM Bangladesh time, the **Nightly research** workflow drafts one story and opens a pull request.
2. You read it on your phone, check the sources, approve it (`npm run approve -- <id>`, or change `"status"` to `"approved"` and add `"published_at"`), merge.
3. **Publish** runs: site deploy, photocard/carousel, narration, reel and YouTube video, posting pack (all as downloadable artifacts).
4. Post with Buffer/Metricool (or Meta Business Suite) at the suggested times.

Workflows: `.github/workflows/` (validate, publish, nightly-research).

Setup checklist: [docs/SETUP.md](docs/SETUP.md). YouTube API audit draft: [docs/youtube-audit-draft.md](docs/youtube-audit-draft.md).

## Credits
Fonts: Noto Sans Bengali and Noto Serif Bengali (SIL OFL 1.1), bundled from `@fontsource/noto-sans-bengali` and `@fontsource/noto-serif-bengali`. The crown mark is a generic original drawing, not an official logo.
