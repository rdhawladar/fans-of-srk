// Keeps paid narration in a GitHub release (tag "narration"), so the Publish workflow never pays twice for the same audio.
// A file is reused only when the script, voice, model and audio settings are all the same: they make up the key in its name.
// Any GitHub error other than "no such release" stops the run BEFORE ElevenLabs is called.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TAG = 'narration';
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

export const narrationKey = (request) => createHash('sha256').update(JSON.stringify(request)).digest('hex').slice(0, 16);
const names = (id, key) => [`${id}-${key}.mp3`, `${id}-${key}.timing.json`];

// Makes sure the release exists (this also proves we may write to it) and returns its file names.
function openStore() {
  const view = () => JSON.parse(gh('release', 'view', TAG, '--json', 'assets')).assets.map((a) => a.name);
  try { return view(); } catch (e) {
    if (!/release not found/i.test(String(e.stderr))) throw e;
  }
  try {
    gh('release', 'create', TAG, '--prerelease', '--latest=false', '--title', 'Narration audio (used by the Publish workflow)',
      '--notes', 'Generated narration, reused so each script is voiced only once. Deleting a file here means paying to voice it again.');
  } catch { /* another story's job may have created it first; view() below decides */ }
  return view();
}

// Copies saved narration to the output files. Returns false when there is none yet.
export function restore(id, key, mp3, timing) {
  const wanted = names(id, key);
  const have = openStore();
  if (!wanted.every((n) => have.includes(n))) return false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'narration-'));
  gh('release', 'download', TAG, '--dir', dir, ...wanted.flatMap((n) => ['--pattern', n]));
  fs.copyFileSync(path.join(dir, wanted[0]), mp3);
  fs.copyFileSync(path.join(dir, wanted[1]), timing);
  fs.rmSync(dir, { recursive: true });
  return true;
}

export function save(id, key, mp3, timing) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'narration-'));
  const files = names(id, key).map((n) => path.join(dir, n));
  fs.copyFileSync(mp3, files[0]);
  fs.copyFileSync(timing, files[1]);
  for (let attempt = 1; ; attempt++) {
    try { gh('release', 'upload', TAG, ...files, '--clobber'); break; } catch (e) { if (attempt === 3) throw e; }
  }
  fs.rmSync(dir, { recursive: true });
}
