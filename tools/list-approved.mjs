// Prints a JSON array of approved story ids (for the media workflow matrix). Website-only articles are left out. Expired countdown stories are left out.
import { loadStories, isExpired } from './lib.mjs';
console.log(JSON.stringify(loadStories().filter((s) => s.kind !== 'article' && s.status === 'approved' && !isExpired(s)).map((s) => s.id)));
