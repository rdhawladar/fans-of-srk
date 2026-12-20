import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Audio, Sequence, delayRender, continueRender, interpolate,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { loadFont } from '@remotion/fonts';
import { englishChunks, FPS, INTRO_S, OUTRO_S, sceneSeconds, splitScenes, Story, Timing } from './scenes';
import brand from '../../brand/brand.json';

const C = { bg: '#0a0a0a', bg2: '#17130a', gold: '#d4af37', goldLight: '#f1d98a', text: '#f5f1e6', muted: '#a39a80' };
const BRAND = 'Fans of SRK';
const DISCLAIMER_BN = 'অনুরাগীদের তৈরি পেজ, শাহরুখ খানের সাথে এর কোনো সম্পর্ক নেই';
const DISCLAIMER_EN = 'Fan page, not affiliated with Shah Rukh Khan';

export type Props = {
  story: Story;
  audioSrc?: string; // file inside video/public, e.g. "audio/s01.mp3"
  narrationSec?: number; // measured by render.mjs / calculateMetadata
  timing?: Timing; // per-character narration timestamps from tools/tts.mjs
  today?: string; // YYYY-MM-DD (Bangladesh), set by render.mjs; picks the outro text
};

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bnDate = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${String(d).replace(/\d/g, (x) => BN_DIGITS[Number(x)])} ${BN_MONTHS[m - 1]}`;
};
const dhakaToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());

const bengaliRange = 'U+0980-09FF,U+200C-200D,U+25CC';
const latinRange = 'U+0000-00FF,U+2000-206F,U+20AC';

function useFonts() {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const jobs: Promise<void>[] = [];
    for (const w of ['400', '700', '800'] as const) {
      jobs.push(loadFont({ family: 'NSB', weight: w, url: staticFile(`fonts/noto-sans-bengali-bengali-${w}-normal.woff2`), unicodeRange: bengaliRange }));
      jobs.push(loadFont({ family: 'NSB', weight: w, url: staticFile(`fonts/noto-sans-bengali-latin-${w}-normal.woff2`), unicodeRange: latinRange }));
    }
    Promise.all(jobs).then(() => continueRender(handle)).catch((e) => { console.error(e); continueRender(handle); });
  }, [handle]);
}

const Crown: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="0 0 64 48" width={size} height={(size * 48) / 64} fill={C.gold}>
    <path d="M6 40 L2 12 L18 24 L32 6 L46 24 L62 12 L58 40 Z" />
    <rect x="6" y="42" width="52" height="5" rx="2" />
  </svg>
);

const Background: React.FC<{ vertical: boolean }> = ({ vertical }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const dots = Array.from({ length: 14 }, (_, i) => {
    const sx = ((i * 197) % 100) / 100;
    const sy = ((i * 331) % 100) / 100;
    const x = (sx + Math.sin((f + i * 40) / 150) * 0.03) * width;
    const y = ((sy - (f / (900 + i * 30))) % 1 + 1) % 1 * height;
    const r = 3 + (i % 4) * 2;
    return <circle key={i} cx={x} cy={y} r={r} fill={C.gold} opacity={0.08 + (i % 3) * 0.05} />;
  });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(${vertical ? 1400 : 1500}px ${vertical ? 1000 : 800}px at 50% 0%, ${C.bg2} 0%, ${C.bg} 70%)` }}>
      <svg width={width} height={height} style={{ position: 'absolute' }}>{dots}</svg>
      <div style={{ position: 'absolute', inset: vertical ? 36 : 40, border: `3px solid ${C.gold}`, borderRadius: 6 }} />
    </AbsoluteFill>
  );
};

const Quoted: React.FC<{ word: string; quoted: boolean }> = ({ word, quoted }) => (
  <span style={{ color: quoted ? C.goldLight : C.text }}>{word}</span>
);

const KineticText: React.FC<{ text: string; size: number; vertical: boolean }> = ({ text, size, vertical }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // mark words that sit inside quotation marks
  // (a closing quote can sit mid-word, e.g. "ডাঙ্কি"-র, so walk every character)
  let inQ = false;
  const words = text.split(' ').map((w) => {
    const q = inQ || /["“]/.test(w);
    for (const ch of w) inQ = ch === '"' ? !inQ : ch === '“' ? true : ch === '”' ? false : inQ;
    return { w, q };
  });
  const step = Math.max(2, Math.min(5, Math.round(70 / words.length)));
  return (
    <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.42, textAlign: vertical ? 'left' : 'center', display: 'flex', flexWrap: 'wrap', gap: `0 ${size * 0.28}px`, justifyContent: vertical ? 'flex-start' : 'center' }}>
      {words.map(({ w, q }, i) => {
        const s = spring({ frame: f - i * step, fps, config: { damping: 200 }, durationInFrames: 14 });
        return (
          <span key={i} style={{ display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 34}px)` }}>
            <Quoted word={w} quoted={q} />
          </span>
        );
      })}
    </div>
  );
};

const Header: React.FC<{ vertical: boolean; pad: number }> = ({ vertical, pad }) => (
  <div style={{ position: 'absolute', top: pad, left: pad + 24, right: pad + 24, display: 'flex', alignItems: 'center', gap: 18, color: C.gold }}>
    <Crown size={vertical ? 56 : 48} />
    <span style={{ fontSize: vertical ? 34 : 30, fontWeight: 800, letterSpacing: 6, textTransform: 'uppercase' }}>{BRAND}</span>
  </div>
);

const Footer: React.FC<{ vertical: boolean; pad: number }> = ({ vertical, pad }) => (
  <div style={{ position: 'absolute', bottom: pad, left: pad + 24, right: pad + 24, color: C.muted, fontSize: vertical ? 24 : 22, textAlign: vertical ? 'left' : 'center' }}>
    <span style={{ color: C.gold, fontWeight: 700 }}>{BRAND}</span> · {DISCLAIMER_BN}
  </div>
);

const Intro: React.FC<{ title: string; vertical: boolean }> = ({ title, vertical }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 18 } });
  const t = spring({ frame: f - 14, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 36, padding: 90 }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * s})`, opacity: s }}><Crown size={vertical ? 180 : 150} /></div>
      <div style={{ fontSize: vertical ? 54 : 48, fontWeight: 800, letterSpacing: 10, color: C.gold, textTransform: 'uppercase', opacity: s }}>{BRAND}</div>
      <div style={{ width: 160, height: 6, background: C.gold, borderRadius: 3, opacity: t }} />
      <div style={{ fontSize: vertical ? 70 : 62, fontWeight: 800, textAlign: 'center', lineHeight: 1.4, opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>{title}</div>
    </AbsoluteFill>
  );
};

// Before release: "২৪ ডিসেম্বর / বড় পর্দায় “কিং”". Release day and the 30 days after: "“কিং” / এখন বড় পর্দায়". Later: no film line.
const Outro: React.FC<{ vertical: boolean; today: string }> = ({ vertical, today }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 200 } });
  const { date, title_bn } = brand.release;
  const daysLeft = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
  const [line1, line2] = daysLeft >= 1 ? [bnDate(date), `বড় পর্দায় “${title_bn}”`]
    : daysLeft > -30 ? [`“${title_bn}”`, daysLeft === 0 ? 'আজ থেকে বড় পর্দায়' : 'এখন বড় পর্দায়']
    : [null, null];
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 28, padding: 90, opacity: s }}>
      <Crown size={vertical ? 140 : 110} />
      {line1 ? (
        <div style={{ fontSize: vertical ? 64 : 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.4 }}>
          {line1}<br /><span style={{ color: C.goldLight }}>{line2}</span>
        </div>
      ) : null}
      <div style={{ fontSize: vertical ? 34 : 30, color: C.text, textAlign: 'center' }}>ফলো করুন · {BRAND}</div>
      <div style={{ fontSize: vertical ? 26 : 24, color: C.muted, textAlign: 'center', marginTop: 20 }}>{DISCLAIMER_EN}</div>
    </AbsoluteFill>
  );
};

export const StoryVideo: React.FC<Props & { vertical: boolean }> = ({ story, audioSrc, narrationSec, timing, today, vertical }) => {
  useFonts();
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pad = vertical ? 92 : 80;
  const scenes = splitScenes(story.script_bn);
  // round scene boundaries (not lengths) to frames, so rounding never drifts away from the audio
  const secs = sceneSeconds(scenes, narrationSec, story.script_bn, timing);
  const edges = secs.reduce<number[]>((acc, d) => [...acc, acc[acc.length - 1] + d], [0]).map((t) => Math.round(t * FPS));
  const durs = edges.slice(1).map((e, i) => e - edges[i]);
  const introF = Math.round(INTRO_S * FPS);
  const outroF = Math.round(OUTRO_S * FPS);
  const narrF = durs.reduce((a, b) => a + b, 0);
  const starts = durs.reduce<number[]>((acc, d, i) => { acc.push(i === 0 ? introF : acc[i - 1] + durs[i - 1]); return acc; }, []);
  // English captions get screen time in proportion to their length
  const chunks = englishChunks(story.subtitle_en);
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let acc = 0;
  const chunkEnds = chunks.map((c) => introF + Math.round(((acc += c.length) / total) * narrF));
  const chunkIdx = Math.max(0, Math.min(chunks.length - 1, chunkEnds.findIndex((e) => f < e)));
  const inNarr = f >= introF && f < introF + narrF;
  const size = vertical ? 80 : 76;

  return (
    <AbsoluteFill style={{ fontFamily: 'NSB, sans-serif', color: C.text }}>
      <Background vertical={vertical} />
      {audioSrc ? <Sequence from={introF}><Audio src={staticFile(audioSrc)} /></Sequence> : null}
      <Sequence from={0} durationInFrames={introF}><Intro title={story.title_bn} vertical={vertical} /></Sequence>
      {scenes.map((t, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={durs[i]}>
          <AbsoluteFill style={{ justifyContent: 'center', padding: `0 ${pad + 44}px` }}>
            <KineticText text={t} size={size} vertical={vertical} />
          </AbsoluteFill>
        </Sequence>
      ))}
      <Sequence from={introF + narrF} durationInFrames={outroF}><Outro vertical={vertical} today={today ?? dhakaToday()} /></Sequence>
      {inNarr ? (
        <div style={{ position: 'absolute', left: pad + 24, right: pad + 24, bottom: pad + (vertical ? 150 : 70), textAlign: 'center', fontSize: vertical ? 38 : 34, color: C.goldLight, lineHeight: 1.45, fontWeight: 700, textShadow: '0 2px 12px rgba(0,0,0,.8)' }}>
          {chunks[chunkIdx]}
        </div>
      ) : null}
      <Header vertical={vertical} pad={pad} />
      <Footer vertical={vertical} pad={pad - 30} />
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(f / durationInFrames) * 100}%`, background: C.gold }} />
    </AbsoluteFill>
  );
};
