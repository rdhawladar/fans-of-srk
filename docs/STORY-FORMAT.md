# Website article format (`"kind": "article"`)

One file per story: `stories/<id>-<slug>.json`. Articles are for the website only: they have no `script_bn`, so they never trigger narration or video.
Voice and style: [review/tone-guide.md](review/tone-guide.md). Topics: [review/story-plan.json](review/story-plan.json).

```jsonc
{
  "id": "s12", "slug": "mangalore-harbour-house", "kind": "article",
  "status": "pending_review",          // only a human changes this to "approved"
  "category": "childhood-parents",     // copied from the plan
  "year_estimated": true,              // only when no source gives the year; the site then says "about" and leaves it off the cover
  "event_year": 1965,                  // when the main event happened (number); used for life order
  "title_bn": "…", "title_en": "…",    // say what the story is about, in words people search for
  "hook_line_bn": "…", "hook_line_en": "…", // one natural sentence, 60-150 characters; also the search description
  "body_bn": [                         // 300-700 words, only as long as the facts allow
    { "p": "… [1]" },                  // [n] = number in "sources"; every paragraph with facts has at least one
    { "h": "…" },                      // subheading; only when the story is over about 450 words
    { "quote": "…", "by": "…", "source": 2, "translated": true } // optional, at most one, under 15 words, exact in the source
  ],
  "body_en": [ { "p": "… [1]" } ],     // 150-300 words, written as natural English, not a line-by-line translation
  "people": ["Gauri Khan"],            // English names of others who matter to the story
  "films": ["Devdas"],                 // English titles that matter to the story
  "names_bn": {"Gauri Khan": "গৌরী খান", "Devdas": "দেবদাস"}, // Bangla for every name in people and films
  "aliases": ["ম্যাঙ্গালোর", "harbour house"], // extra search words, Bangla and Latin
  "sources": [ { "title": "…", "publisher": "…", "url": "https://…", "date": "2025-08-02" } ], // date only if shown on the page
  "review_notes": [ "…" ]              // Bangla; conflicts, single-source facts, pages that could not be opened
}
```

Rules
- At least two sources that the writer opened and read. A search snippet is not a source. Prefer interviews, major newspapers, institutions and books over listicles.
- Write in our own words. Never translate or closely follow a source's sentences.
- A fact found in only one weak source is dropped, or attributed in the text.
- No minors (never AbRam), affairs, health guesses, court cases, religion or party politics, money gossip.
- No invented scenes, thoughts or dialogue.
