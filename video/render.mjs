// Usage: node render.mjs <storyId> <reel|youtube> [--audio=path/to/narration.mp3] [--timing=path/to/x.timing.json] [--frames=0-89] [--scale=0.5]
// With --audio, scenes follow the narration's per-character timestamps (tools/tts.mjs writes <id>.timing.json next to the mp3).
// STORY_DATE=YYYY-MM-DD picks the countdown days and the outro text (default: today in Bangladesh).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { resolveStory, storyDate } from '../tools/lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const [id, format = 'reel', ...rest] = process.argv.slice(2);
if (!id) { console.error('usage: node render.mjs <storyId> <reel|youtube> [--audio=file] [--frames=a-b] [--scale=n]'); process.exit(1); }
const opt = Object.fromEntries(rest.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));

const file = fs.readdirSync(path.join(root, 'stories')).find((f) => f.startsWith(id + '-') && f.endsWith('.json'));
if (!file) { console.error('story not found:', id); process.exit(1); }
const raw = JSON.parse(fs.readFileSync(path.join(root, 'stories', file), 'utf8'));
if (raw.status === 'pending_review' && !process.env.ALLOW_UNAPPROVED) {
  console.error(`✗ ${id} is pending_review. Approve it (status: "approved") first, or set ALLOW_UNAPPROVED=1 for a preview render.`);
  process.exit(2);
}
const today = storyDate();
let story;
try { story = resolveStory(raw, today); } catch (e) { console.error('✗', e.message); process.exit(2); }

let audioSrc;
if (opt.audio) {
  fs.mkdirSync(path.join(here, 'public/audio'), { recursive: true });
  const name = `audio/${id}${path.extname(opt.audio)}`;
  fs.copyFileSync(opt.audio, path.join(here, 'public', name));
  audioSrc = name;
}
let timing;
const timingFile = opt.timing || (opt.audio && opt.audio.replace(/\.[^.]+$/, '.timing.json'));
if (timingFile && fs.existsSync(timingFile)) {
  timing = JSON.parse(fs.readFileSync(timingFile, 'utf8'));
  if (timing.text !== story.script_bn) { console.warn('! timing was made for a different script; using estimated scene lengths'); timing = undefined; }
} else if (opt.audio) console.warn('! no timing file next to the audio; scene lengths are estimated');

const serveUrl = await bundle({ entryPoint: path.join(here, 'src/index.ts') });
const compId = format === 'youtube' ? 'Youtube' : 'Reel';
const inputProps = { story, audioSrc, timing, today };
const browserExecutable = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const composition = await selectComposition({ serveUrl, id: compId, inputProps, browserExecutable });

const outDir = path.join(root, 'out/video');
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, `${id}-${format}.mp4`);
let lastPct = -1;
const frameRange = opt.frames ? opt.frames.split('-').map(Number) : null;
await renderMedia({
  composition, serveUrl, codec: 'h264', outputLocation, inputProps, browserExecutable,
  frameRange, scale: opt.scale ? Number(opt.scale) : 1, concurrency: 2, crf: 20,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10) * 10;
    if (p !== lastPct) { lastPct = p; process.stdout.write(`${p}% `); }
  },
});
console.log(`\n✓ ${path.relative(root, outputLocation)}  (${(composition.durationInFrames / composition.fps).toFixed(1)}s total)`);
