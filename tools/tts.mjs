// ElevenLabs narration for one story. Key and voice come from environment (GitHub Secrets), never from chat.
//   ELEVENLABS_API_KEY   required
//   ELEVENLABS_VOICE_ID  required (one neutral narrator voice for the whole channel; never a clone of SRK or family)
//   ELEVENLABS_MODEL     optional, default eleven_v3 (Bengali needs v3 or newer, not multilingual_v2)
// Usage: node tools/tts.mjs s01   → out/audio/s01.mp3
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadStories } from './lib.mjs';

const id = process.argv[2];
const key = process.env.ELEVENLABS_API_KEY;
const voice = process.env.ELEVENLABS_VOICE_ID;
const model = process.env.ELEVENLABS_MODEL || 'eleven_v3';
if (!id) { console.error('usage: node tools/tts.mjs <storyId>'); process.exit(1); }
if (!key || !voice) { console.error('✗ ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID must be set (GitHub Secrets / variables).'); process.exit(3); }

const story = loadStories().find((s) => s.id === id);
if (!story) { console.error('story not found:', id); process.exit(1); }
if (story.status === 'pending_review') { console.error(`✗ ${id} is pending_review; no voice is generated for unapproved scripts.`); process.exit(2); }

const H = { 'xi-api-key': key };
// Fail early (with the list) if the chosen model can't do text-to-speech for this account.
const models = await (await fetch('https://api.elevenlabs.io/v1/models', { headers: H })).json();
if (!Array.isArray(models)) { console.error('✗ could not list models:', JSON.stringify(models).slice(0, 300)); process.exit(1); }
const ok = models.find((m) => m.model_id === model && m.can_do_text_to_speech);
if (!ok) {
  console.error(`✗ model "${model}" is not available for TTS. Available:`, models.filter((m) => m.can_do_text_to_speech).map((m) => m.model_id).join(', '));
  process.exit(1);
}

const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { ...H, 'content-type': 'application/json' },
  body: JSON.stringify({ text: story.script_bn, model_id: model, language_code: 'bn' }),
});
if (!res.ok) { console.error('✗ TTS failed', res.status, (await res.text()).slice(0, 400)); process.exit(1); }
const out = path.join(ROOT, 'out/audio', `${id}.mp3`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
console.log(`✓ ${path.relative(ROOT, out)} (${model})`);
