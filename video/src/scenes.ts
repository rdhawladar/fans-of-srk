// Turns a story's script_bn into timed scenes. Pure functions, no React.
export type Story = {
  id: string;
  title_bn: string;
  script_bn: string;
  subtitle_en: string;
  [k: string]: unknown;
};

export const FPS = 30;
export const INTRO_S = 2.2;
export const OUTRO_S = 3.2;
const CHARS_PER_SEC = 13; // rough Bangla narration pace; real audio overrides this

const stripTags = (s: string) => s.replace(/\[[^\]]*\]/g, '').replace(/[ \t]+/g, ' ').trim();

// Split on line breaks and sentence ends (। ? !), but never inside a quotation.
function splitSentences(paragraph: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuote = false;
  const chars = [...paragraph];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    cur += ch;
    if (ch === '"' || ch === '\u201C') inQuote = ch === '"' ? !inQuote : true;
    else if (ch === '\u201D') inQuote = false;
    const next = chars[i + 1];
    const endsSentence = /[।?!]/.test(ch) || (ch === '"' && /[।?!]/.test(chars[i - 1] || '') && !inQuote);
    if (!inQuote && endsSentence && (next === undefined || next === ' ')) {
      out.push(cur.trim());
      cur = '';
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function splitScenes(script: string): string[] {
  const raw = stripTags(script)
    .split(/\n+/)
    .flatMap(splitSentences)
    .filter(Boolean);
  // merge very short fragments into the previous scene
  const out: string[] = [];
  for (const s of raw) {
    if (out.length && [...s].length < 14) out[out.length - 1] += ' ' + s;
    else out.push(s);
  }
  return out;
}

export function estimateSeconds(scene: string) {
  return Math.max(2.2, [...scene].length / CHARS_PER_SEC + 0.5);
}

export function sceneDurations(scenes: string[], narrationSec?: number): number[] {
  const est = scenes.map(estimateSeconds);
  if (!narrationSec) return est;
  const total = est.reduce((a, b) => a + b, 0);
  return est.map((d) => (d / total) * narrationSec);
}

export function englishChunks(text: string, words = 9): string[] {
  const w = text.replace(/\s+/g, ' ').trim().split(' ');
  const out: string[] = [];
  for (let i = 0; i < w.length; i += words) out.push(w.slice(i, i + words).join(' '));
  return out;
}
