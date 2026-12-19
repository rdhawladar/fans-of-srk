// Nightly: asks Claude (with web search) to research ONE new true, public SRK story and draft it in our JSON format.
// The draft is always written as status "pending_review". A human must approve before anything is published.
//   ANTHROPIC_API_KEY  required (GitHub Secret)
//   ANTHROPIC_MODEL    optional, default claude-sonnet-5-5
//   STORY_THEME        optional hint, e.g. "baba-meye" or "career"
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, loadStories } from './lib.mjs';

const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error('✗ ANTHROPIC_API_KEY is not set.'); process.exit(3); }
const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const theme = process.env.STORY_THEME || 'baba-meye';

const existing = loadStories();
const nextNum = Math.max(0, ...existing.map((s) => Number(s.id.replace(/\D/g, '')) || 0)) + 1;
const id = `s${String(nextNum).padStart(2, '0')}`;
const example = JSON.stringify(
  Object.fromEntries(Object.entries(existing[0] || {}).filter(([k]) => k !== 'file')), null, 2);

const system = `You write drafts for "Fans of SRK", a Bangla-first fan page for Shah Rukh Khan (NOT official).
RULES (never break):
- Only true, public stories. Every claim must be backed by a source URL you actually found by searching. No invented quotes or events.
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

async function call(messages) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model, max_tokens: 8000, system, messages,
      tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 8 }],
    }),
  });
  const body = await res.json();
  if (!res.ok) { console.error('✗ API error', res.status, JSON.stringify(body).slice(0, 500)); process.exit(1); }
  return body;
}

let messages = [{ role: 'user', content: user }];
let reply = await call(messages);
for (let i = 0; i < 3 && reply.stop_reason === 'pause_turn'; i++) {
  messages = [...messages, { role: 'assistant', content: reply.content }];
  reply = await call(messages);
}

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
