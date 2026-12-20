// Writes a ready-to-paste posting pack per story: out/posts/<id>.md (captions, hashtags, suggested BD time slots, sources).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadResolvedStories } from './lib.mjs';

const only = process.argv.slice(2);
const slots = { photocard: '১:০০–২:০০ PM', carousel: '১:০০–২:০০ PM', reel: '৭:০০–৮:০০ PM', youtube: '৯:০০–১১:০০ PM' };
fs.mkdirSync(path.join(ROOT, 'out/posts'), { recursive: true });
for (const s of loadResolvedStories().filter((x) => !only.length || only.includes(x.id))) {
  const md = `# ${s.id} · ${s.title_bn}\n\nStatus: ${s.status}\n\n## Caption (Bangla)\n${s.caption_bn}\n\n${s.hashtags.join(' ')}\n\n## Caption (English)\n${s.caption_en}\n\n## Suggested slots (Bangladesh time)\n${Object.entries(slots).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n## Sources\n${s.sources.map((x) => `- ${x.title}: ${x.url}`).join('\n')}\n`;
  fs.writeFileSync(path.join(ROOT, 'out/posts', `${s.id}.md`), md);
  console.log(`✓ out/posts/${s.id}.md`);
}
