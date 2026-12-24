// Runs tts.mjs with a fake `gh` and a fake ElevenLabs. No network, no credits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tts-test-'));
  for (const d of ['tools', 'brand']) fs.cpSync(path.join(repo, d), path.join(dir, d), { recursive: true });
  for (const d of ['stories', 'bin']) fs.mkdirSync(path.join(dir, d));
  fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
  const story = (script_bn) => fs.writeFileSync(path.join(dir, 'stories/s99-test.json'), JSON.stringify({ id: 's99', status: 'approved', script_bn }));
  story('one');
  fs.writeFileSync(path.join(dir, 'bin/package.json'), '{"type":"commonjs"}');
  fs.writeFileSync(path.join(dir, 'bin/gh'), `#!${process.execPath}
const fs = require('fs'), path = require('path'), store = ${JSON.stringify(path.join(dir, 'store'))};
const [, cmd, , ...a] = process.argv.slice(2);
const die = (m) => { console.error(m); process.exit(1); };
if (process.env.GH_DOWN) die('HTTP 503');
if (cmd === 'create') fs.mkdirSync(store);
else if (!fs.existsSync(store)) die('release not found');
else if (cmd === 'view') console.log(JSON.stringify({ assets: fs.readdirSync(store).map((name) => ({ name })) }));
else if (cmd === 'upload') a.filter((f) => !f.startsWith('--')).forEach((f) => fs.copyFileSync(f, path.join(store, path.basename(f))));
else if (cmd === 'download') a.forEach((n, i) => { if (a[i - 1] === '--pattern') fs.copyFileSync(path.join(store, n), path.join(a[1], n)); });
`, { mode: 0o755 });
  fs.writeFileSync(path.join(dir, 'fake-elevenlabs.mjs'), `import fs from 'node:fs';
globalThis.fetch = async (url) => {
  if (String(url).endsWith('/v1/models')) return { ok: false, status: 401 };
  fs.appendFileSync(${JSON.stringify(path.join(dir, 'paid'))}, 'x');
  return { ok: true, json: async () => ({ audio_base64: Buffer.from('audio').toString('base64'), alignment: { character_end_times_seconds: [1] } }) };
};`);
  const run = (env = {}) => {
    fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true }); // every CI job starts empty
    return spawnSync(process.execPath, ['--import', path.join(dir, 'fake-elevenlabs.mjs'), path.join(dir, 'tools/tts.mjs'), 's99'], {
      encoding: 'utf8',
      env: { PATH: `${path.join(dir, 'bin')}:${process.env.PATH}`, ELEVENLABS_API_KEY: 'k', ELEVENLABS_VOICE_ID: 'v1', NARRATION_STORE: 'release', ...env },
    });
  };
  const paid = () => (fs.existsSync(path.join(dir, 'paid')) ? fs.readFileSync(path.join(dir, 'paid'), 'utf8').length : 0);
  return { dir, story, run, paid };
}
const ok = (r) => assert.equal(r.status, 0, r.stderr);

test('the same script is paid for once and its files come back', () => {
  const s = sandbox();
  ok(s.run()); ok(s.run());
  assert.equal(s.paid(), 1);
  assert.equal(fs.readFileSync(path.join(s.dir, 'out/audio/s99.mp3'), 'utf8'), 'audio');
  assert.equal(JSON.parse(fs.readFileSync(path.join(s.dir, 'out/audio/s99.timing.json'))).text, 'one');
});

test('a new script, voice or model is voiced again', () => {
  const s = sandbox();
  ok(s.run());
  s.story('two'); ok(s.run());
  ok(s.run({ ELEVENLABS_VOICE_ID: 'v2' }));
  ok(s.run({ ELEVENLABS_MODEL: 'eleven_v4' }));
  assert.equal(s.paid(), 4);
});

test('nothing is paid for when GitHub cannot be reached', () => {
  const s = sandbox();
  assert.notEqual(s.run({ GH_DOWN: '1' }).status, 0);
  assert.equal(s.paid(), 0);
});

test('without the store (local use) it just generates', () => {
  const s = sandbox();
  ok(s.run({ NARRATION_STORE: '', GH_DOWN: '1' }));
  assert.equal(s.paid(), 1);
});
