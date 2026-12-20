// Nightly: asks Claude (with web search) to research ONE new true, public SRK story and draft it in our JSON format.
// The draft is always written as status "pending_review". A human must approve before anything is published.
//   ANTHROPIC_API_KEY  required (GitHub Secret)
//   ANTHROPIC_MODEL    optional, default claude-opus-5
//   STORY_THEME        optional hint, e.g. "baba-meye" or "career"
import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, loadStories } from './lib.mjs';

const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error('✗ ANTHROPIC_API_KEY is not set.'); process.exit(3); }
const model = process.env.ANTHROPIC_MODEL || 'claude-opus-5';
const theme = process.env.STORY_THEME || 'baba-meye';

const existing = loadStories();
const nextNum = Math.max(0, ...existing.map((s) => Number(s.id.replace(/\D/g, '')) || 0)) + 1;
const id = `s${String(nextNum).padStart(2, '0')}`;
const example = JSON.stringify(
  Object.fromEntries(Object.entries(existing[0] || {}).filter(([k]) => k !== 'file')), null, 2);

const system = `You write drafts for "Fans of SRK", a Bangla-first fan page for Shah Rukh Khan (NOT official).
RULES (never break):
- Only true, public stories. Every claim must be backed by a source URL you actually found by searching and then opened with web_fetch. A search snippet alone is not enough: if you could not read the full article, say so in review_notes. No invented quotes or events.
- Direct quotes: under 15 words, one per source, only if you saw the exact words. Otherwise paraphrase.
- Never mention or build stories about minors (AbRam). Suhana and Aryan are adults; use only public topics.
- Do not imitate anyone's voice or face. Do not speculate about private matters, health or relationships rumours.
- No spoilers or rumours about unreleased films beyond official announcements.
- Script: Bangla, written to be pasted into ElevenLabs v3: numbers spelled out in words, [pause]/[softly] style tags, 90-130 words, ends with "ফ্যানস অফ এসআরকে।".
- caption_en must contain "not affiliated with Shah Rukh Khan".
- carousel_slides_bn: 4 to 6 short slides (a sources slide is added automatically).
- review_notes: list everything a human must double-check (years, translations, weak sources).
Return ONLY one JSON object in a \`\`\`json block, same fields and shape as the example. status must be "pending_review".`;

const user = `Today is ${new Date().toISOString().slice(0, 10)}. Theme: ${theme}.
The King film releases 24 December 2026 (director Siddharth Anand).
Stories we already have (do NOT repeat): ${existing.map((s) => `${s.id} ${s.title_en}`).join('; ')}.
Research one NEW story with web search, then draft it with id "${id}" and slug in lowercase-with-dashes.
Example of the exact shape:\n${example}`;

const client = new Anthropic({ apiKey: key });
async function call(messages) {
  try {
    // Streaming keeps a long search-and-write turn clear of HTTP timeouts.
    // fallbacks: "default" re-runs a policy-declined request on a fallback model inside the same call.
    return await client.beta.messages.stream({
      model, max_tokens: 32000, system, messages,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      tools: [
        { type: 'web_search_20260209', name: 'web_search', max_uses: 8 },
        { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 8 },
      ],
    }).finalMessage();
  } catch (e) {
    console.error('✗ API error', e.status ?? '', String(e.message).slice(0, 500));
    process.exit(1);
  }
}

let messages = [{ role: 'user', content: user }];
let reply = await call(messages);
for (let i = 0; i < 5 && reply.stop_reason === 'pause_turn'; i++) {
  messages = [...messages, { role: 'assistant', content: reply.content }];
  reply = await call(messages);
}
if (reply.stop_reason === 'refusal') { console.error('✗ model declined:', JSON.stringify(reply.stop_details)); process.exit(1); }
if (reply.stop_reason !== 'end_turn') { console.error('✗ stopped early:', reply.stop_reason); process.exit(1); }
const u = reply.usage;
console.log(`model ${reply.model}; tokens in ${u.input_tokens}, out ${u.output_tokens}; searches ${u.server_tool_use?.web_search_requests ?? 0}`);

const text = reply.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
const m = text.match(/```json\s*([\s\S]*?)```/);
if (!m) { console.error('✗ no JSON block in reply:\n', text.slice(0, 800)); process.exit(1); }
let story;
try { story = JSON.parse(m[1]); } catch (e) { console.error('✗ invalid JSON:', e.message); process.exit(1); }

story.id = id;
story.status = 'pending_review';
const slug = String(story.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
if (!slug) { console.error('✗ missing slug'); process.exit(1); }
story.slug = slug;
const file = path.join(ROOT, 'stories', `${id}-${slug}.json`);
fs.writeFileSync(file, JSON.stringify(story, null, 2) + '\n');

const v = spawnSync('node', [path.join(ROOT, 'tools/validate-stories.mjs')], { stdio: 'inherit' });
if (v.status !== 0) { fs.unlinkSync(file); console.error('✗ draft failed validation and was discarded.'); process.exit(1); }
console.log(`✓ drafted ${path.relative(ROOT, file)} (pending_review)`);
