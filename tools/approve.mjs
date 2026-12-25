// Marks reviewed stories as approved and dates them. Only a person who has read the story and its sources should run this.
// Usage: npm run approve -- s12 s13
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadStories, storyDate } from './lib.mjs';
const ids = process.argv.slice(2);
if (!ids.length) { console.error('usage: npm run approve -- <id> [<id> ...]'); process.exit(1); }
const all = loadStories();
for (const id of ids) if (!all.some((s) => s.id === id)) { console.error(`✗ no story ${id}`); process.exit(1); }
for (const id of ids) {
  const { file, ...s } = all.find((x) => x.id === id);
  if (s.status !== 'pending_review') { console.log(`- ${id} is already ${s.status}`); continue; }
  s.status = 'approved'; s.published_at ??= storyDate();
  fs.writeFileSync(path.join(ROOT, 'stories', file), JSON.stringify(s, null, 2) + '\n');
  console.log(`✓ ${id} ${s.title_en}`);
}
