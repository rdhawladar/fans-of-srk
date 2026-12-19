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

## Rules (enforced by `npm run validate`)
- Only true, public stories with at least one source link. No invented quotes or events.
- Fan-page disclaimer in every caption, on the site and in every video.
- No real photos or film clips in automated output. No AI imitation of anyone's face or voice.
- No stories about minors (AbRam).
- A story is `pending_review` until a human changes it to `approved`. Only approved stories are published or voiced.

## Quick start
```bash
npm ci && npm run validate          # check stories
npm run cards                       # out/cards/<id>-<slug>/photocard.png, carousel-01..N.png
(cd site && npm ci && INCLUDE_DRAFTS=1 npm run build)   # preview site with drafts
(cd video && npm ci && npx remotion studio src/index.ts) # preview videos
ALLOW_UNAPPROVED=1 node video/render.mjs s01 reel --frames=0-90 --scale=0.5   # quick test render
```

## Daily flow
1. 11 PM Bangladesh time, the **Nightly research** workflow drafts one story and opens a pull request.
2. You read it on your phone, check the sources, change `"status"` to `"approved"`, merge.
3. **Publish** runs: site deploy, photocard/carousel, narration, reel and YouTube video, posting pack (all as downloadable artifacts).
4. Post with Buffer/Metricool (or Meta Business Suite) at the suggested times.

Workflows live in `ci-workflows/` until moved to `.github/workflows/` (see setup, step 2).

Setup checklist: [docs/SETUP.md](docs/SETUP.md). YouTube API audit draft: [docs/youtube-audit-draft.md](docs/youtube-audit-draft.md).

## Credits
Font: Noto Sans Bengali (SIL OFL 1.1), bundled from `@fontsource/noto-sans-bengali`. The crown mark is a generic original drawing, not an official logo.
