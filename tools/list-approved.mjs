// Prints a JSON array of approved story ids (for the workflow matrix). Expired countdown stories are left out.
import { loadStories, isExpired } from './lib.mjs';
console.log(JSON.stringify(loadStories().filter((s) => s.status === 'approved' && !isExpired(s)).map((s) => s.id)));
