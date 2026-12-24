// ElevenLabs narration for one story. Key and voice come from environment (GitHub Secrets), never from chat.
//   ELEVENLABS_API_KEY   required
//   ELEVENLABS_VOICE_ID  required (one neutral narrator voice for the whole channel; never a clone of SRK or family)
//   ELEVENLABS_MODEL     optional, default eleven_v3 (Bengali needs v3 or newer, not multilingual_v2; eleven_v4 also works)
//   NARRATION_STORE=release  optional, set by the Publish workflow: reuse saved narration, save new narration (narration-store.mjs)
//   ALLOW_UNAPPROVED=1   local preview of a pending_review script (never set in the publish workflow)
// Usage: node tools/tts.mjs s01   → out/audio/s01.mp3 + out/audio/s01.timing.json (per-character timestamps for the video)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadStories, resolveStory } from './lib.mjs';
import { narrationKey, restore, save } from './narration-store.mjs';

const id = process.argv[2];
const key = process.env.ELEVENLABS_API_KEY;
const voice = process.env.ELEVENLABS_VOICE_ID;
const model = process.env.ELEVENLABS_MODEL || 'eleven_v3';
if (!id) { console.error('usage: node tools/tts.mjs <storyId>'); process.exit(1); }
if (!key || !voice) { console.error('✗ ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID must be set (GitHub Secrets / variables).'); process.exit(3); }

const raw = loadStories().find((s) => s.id === id);
if (!raw) { console.error('story not found:', id); process.exit(1); }
if (raw.status === 'pending_review' && !process.env.ALLOW_UNAPPROVED) { console.error(`✗ ${id} is pending_review; no voice is generated for unapproved scripts.`); process.exit(2); }
let story;
try { story = resolveStory(raw); } catch (e) { console.error('✗', e.message); process.exit(2); }

const FORMAT = 'mp3_44100_128';
const body = { text: story.script_bn, model_id: model, language_code: 'bn' };
const out = path.join(ROOT, 'out/audio', `${id}.mp3`);
const timingOut = out.replace(/\.mp3$/, '.timing.json');
fs.mkdirSync(path.dirname(out), { recursive: true });

const useStore = process.env.NARRATION_STORE === 'release';
const storeKey = narrationKey({ voice, format: FORMAT, ...body });
if (useStore && restore(id, storeKey, out, timingOut)) {
  console.log(`✓ ${id}: reused saved narration ${storeKey} (no ElevenLabs credits used)`);
  process.exit(0);
}

const H = { 'xi-api-key': key };
// Fail early (with the list) if the chosen model can't do text-to-speech for this account.
// A key restricted without models_read can't list models; then we just try the model.
const listed = await fetch('https://api.elevenlabs.io/v1/models', { headers: H });
if (listed.ok) {
  const models = await listed.json();
  if (!models.find((m) => m.model_id === model && m.can_do_text_to_speech)) {
    console.error(`✗ model "${model}" is not available for TTS. Available:`, models.filter((m) => m.can_do_text_to_speech).map((m) => m.model_id).join(', '));
    process.exit(1);
  }
} else {
  console.warn(`! could not list models (HTTP ${listed.status}); trying ${model} anyway.`);
}

// with-timestamps returns the audio plus per-character start/end times, so the video can cut scenes on the real narration.
const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}/with-timestamps?output_format=${FORMAT}`, {
  method: 'POST',
  headers: { ...H, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
if (!res.ok) { console.error('✗ TTS failed', res.status, (await res.text()).slice(0, 400)); process.exit(1); }
const { audio_base64, alignment } = await res.json();
fs.writeFileSync(out, Buffer.from(audio_base64, 'base64'));
fs.writeFileSync(timingOut, JSON.stringify({ model, text: story.script_bn, alignment }) + '\n');
console.log(`✓ ${path.relative(ROOT, out)} + timing (${model}, ${alignment.character_end_times_seconds.at(-1).toFixed(1)}s)`);
if (useStore) {
  save(id, storeKey, out, timingOut);
  console.log(`✓ ${id}: saved narration ${storeKey} for reuse`);
}
