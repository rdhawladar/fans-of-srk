// Prints a JSON array of approved story ids (for the workflow matrix).
import { loadStories } from './lib.mjs';
console.log(JSON.stringify(loadStories().filter((s) => s.status === 'approved').map((s) => s.id)));
