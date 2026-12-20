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

// Per-character timestamps from ElevenLabs (tools/tts.mjs writes them next to the mp3).
export type Timing = {
  text: string;
  alignment: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
};

// When each scene's first word is spoken, in seconds from the start of the narration.
// Returns null if the timing doesn't belong to this exact script (then callers fall back to estimates).
export function sceneStartsFromTiming(script: string, scenes: string[], timing: Timing): number[] | null {
  const a = timing.alignment;
  if (timing.text !== script || a.characters.join('') !== script) return null;
  // spoken characters: everything except whitespace and [tags], the same ones splitScenes keeps
  const spoken: { ch: string; t: number }[] = [];
  let inTag = false;
  a.characters.forEach((entry, i) => {
    for (const ch of entry) {
      if (ch === '[') inTag = true;
      else if (ch === ']') inTag = false;
      else if (!inTag && !/\s/.test(ch)) spoken.push({ ch, t: a.character_start_times_seconds[i] });
    }
  });
  const starts: number[] = [];
  let k = 0;
  for (const scene of scenes) {
    const chars = [...scene].filter((c) => !/\s/.test(c));
    if (chars.some((c, j) => spoken[k + j]?.ch !== c)) return null;
    starts.push(spoken[k].t);
    k += chars.length;
  }
  return k === spoken.length ? starts : null;
}

// Scene lengths in seconds: from the real narration when timing is available, otherwise estimated
// and stretched to the narration length. The first scene starts with the audio, the last one ends with it.
export function sceneSeconds(scenes: string[], narrationSec?: number, script?: string, timing?: Timing): number[] {
  const starts = timing && script ? sceneStartsFromTiming(script, scenes, timing) : null;
  if (!starts) return sceneDurations(scenes, narrationSec);
  const end = narrationSec ?? timing!.alignment.character_end_times_seconds.at(-1)!;
  return starts.map((s, i) => (i + 1 < starts.length ? starts[i + 1] : end) - (i === 0 ? 0 : s));
}

// Caption lines of at most `words` words that never run across a sentence end.
export function englishChunks(text: string, words = 9): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?]["”]?) /);
  const out: string[] = [];
  for (const s of sentences) {
    const w = s.split(' ');
    const n = Math.ceil(w.length / words);
    const per = Math.ceil(w.length / n); // even split: 10 words → 5 + 5, not 9 + 1
    for (let i = 0; i < w.length; i += per) out.push(w.slice(i, i + per).join(' '));
  }
  return out;
}
