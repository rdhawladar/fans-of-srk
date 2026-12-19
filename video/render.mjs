// Usage: node render.mjs <storyId> <reel|youtube> [--audio=path/to/narration.mp3] [--frames=0-89] [--scale=0.5]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const [id, format = 'reel', ...rest] = process.argv.slice(2);
if (!id) { console.error('usage: node render.mjs <storyId> <reel|youtube> [--audio=file] [--frames=a-b] [--scale=n]'); process.exit(1); }
const opt = Object.fromEntries(rest.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));

const file = fs.readdirSync(path.join(root, 'stories')).find((f) => f.startsWith(id + '-') && f.endsWith('.json'));
if (!file) { console.error('story not found:', id); process.exit(1); }
const story = JSON.parse(fs.readFileSync(path.join(root, 'stories', file), 'utf8'));
if (story.status === 'pending_review' && !process.env.ALLOW_UNAPPROVED) {
  console.error(`✗ ${id} is pending_review. Approve it (status: "approved") first, or set ALLOW_UNAPPROVED=1 for a preview render.`);
  process.exit(2);
}

let audioSrc;
if (opt.audio) {
  fs.mkdirSync(path.join(here, 'public/audio'), { recursive: true });
  const name = `audio/${id}${path.extname(opt.audio)}`;
  fs.copyFileSync(opt.audio, path.join(here, 'public', name));
  audioSrc = name;
}

const serveUrl = await bundle({ entryPoint: path.join(here, 'src/index.ts') });
const compId = format === 'youtube' ? 'Youtube' : 'Reel';
const inputProps = { story, audioSrc };
const browserExecutable = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const composition = await selectComposition({ serveUrl, id: compId, inputProps, browserExecutable });

const outDir = path.join(root, 'out/video');
fs.mkdirSync(outDir, { recursive: true });
const outputLocation = path.join(outDir, `${id}-${format}.mp4`);
const frameRange = opt.frames ? opt.frames.split('-').map(Number) : null;
await renderMedia({
  composition, serveUrl, codec: 'h264', outputLocation, inputProps, browserExecutable,
  frameRange, scale: opt.scale ? Number(opt.scale) : 1, concurrency: 2, crf: 20,
  onProgress: ({ progress }) => process.stdout.write(`\r${Math.round(progress * 100)}%`),
});
console.log(`\n✓ ${path.relative(root, outputLocation)}  (${(composition.durationInFrames / composition.fps).toFixed(1)}s total)`);
