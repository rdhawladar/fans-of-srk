import { brand, bn, esc, host, CROWN_SVG } from './lib.mjs';

const c = brand.colors;
const W = 1080;
const H = 1350;

const css = `
@font-face{font-family:'NSB';font-weight:400;src:url('../../../brand/fonts/noto-sans-bengali-bengali-400-normal.woff2') format('woff2');unicode-range:U+0980-09FF,U+200C-200D,U+25CC;}
@font-face{font-family:'NSB';font-weight:700;src:url('../../../brand/fonts/noto-sans-bengali-bengali-700-normal.woff2') format('woff2');unicode-range:U+0980-09FF,U+200C-200D,U+25CC;}
@font-face{font-family:'NSB';font-weight:800;src:url('../../../brand/fonts/noto-sans-bengali-bengali-800-normal.woff2') format('woff2');unicode-range:U+0980-09FF,U+200C-200D,U+25CC;}
@font-face{font-family:'NSB';font-weight:400;src:url('../../../brand/fonts/noto-sans-bengali-latin-400-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+20AC;}
@font-face{font-family:'NSB';font-weight:700;src:url('../../../brand/fonts/noto-sans-bengali-latin-700-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+20AC;}
@font-face{font-family:'NSB';font-weight:800;src:url('../../../brand/fonts/noto-sans-bengali-latin-800-normal.woff2') format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+20AC;}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;background:${c.bg};font-family:'NSB',sans-serif;color:${c.text}}
.card{position:relative;width:${W}px;height:${H}px;overflow:hidden;
  background:radial-gradient(1100px 800px at 50% 0%,${c.bg2} 0%,${c.bg} 70%);}
.frame{position:absolute;inset:36px;border:3px solid ${c.gold};border-radius:6px}
.frame::after{content:'';position:absolute;inset:10px;border:1px solid rgba(212,175,55,.35);border-radius:3px}
.top{position:absolute;top:92px;left:96px;right:96px;display:flex;align-items:center;justify-content:space-between;color:${c.gold}}
.brand{display:flex;align-items:center;gap:18px}
.brand b{font-size:34px;letter-spacing:6px;font-weight:800;text-transform:uppercase}
.chip{font-size:26px;font-weight:700;color:${c.bg};background:${c.gold};padding:8px 22px;border-radius:40px}
.body{position:absolute;left:96px;right:96px;top:230px;bottom:250px;display:flex;flex-direction:column;justify-content:center}
.rule{width:120px;height:6px;background:${c.gold};margin-bottom:44px;border-radius:3px}
.hook{font-weight:800;line-height:1.38;color:${c.text}}
.hook em{font-style:normal;color:${c.goldLight}}
.sub{margin-top:36px;font-size:34px;color:${c.muted};line-height:1.5}
.foot{position:absolute;left:96px;right:96px;bottom:92px;border-top:1px solid rgba(212,175,55,.4);padding-top:26px;color:${c.muted};font-size:25px;line-height:1.55}
.foot strong{color:${c.gold};font-weight:700}
.num{font-size:34px;font-weight:700;color:${c.gold}}
.dots{display:flex;gap:10px;margin-top:6px}
.dots i{width:14px;height:14px;border-radius:50%;background:rgba(212,175,55,.3)}
.dots i.on{background:${c.gold}}
ol.src{margin-top:10px;padding-left:44px;font-size:34px;line-height:1.55}
ol.src li{margin-bottom:22px}
ol.src span{display:block;font-size:26px;color:${c.muted}}
`;

function shell(inner) {
  return `<!doctype html><html lang="bn"><head><meta charset="utf-8"><style>${css}</style></head><body><div class="card"><div class="frame"></div>${inner}</div></body></html>`;
}

function top(chipText) {
  return `<div class="top"><div class="brand">${CROWN_SVG}<b>${esc(brand.name)}</b></div>${chipText ? `<div class="chip">${esc(chipText)}</div>` : ''}</div>`;
}

function foot(sourceLine) {
  return `<div class="foot">${sourceLine ? `সূত্র: ${esc(sourceLine)}<br>` : ''}<strong>${esc(brand.name)}</strong> · ${esc(brand.disclaimer_bn)}</div>`;
}

// Choose a font size that keeps the text inside the box (Bangla runs wide).
function fit(text, { max, min, perLine }) {
  const len = [...text].length;
  const lines = Math.max(1, Math.ceil(len / perLine));
  return Math.max(min, Math.min(max, Math.round(max - (lines - 2) * 6)));
}

const seriesLabel = { 'baba-meye': 'বাবা-মেয়ের গল্প', family: 'পরিবারের গল্প', career: 'ক্যারিয়ারের গল্প', king: '"কিং"' };

export function photocard(story) {
  const size = fit(story.hook_line_bn, { max: 78, min: 54, perLine: 17 });
  const src = story.sources[0] ? host(story.sources[0].url) : '';
  return shell(`${top(seriesLabel[story.series] || '')}
    <div class="body"><div class="rule"></div>
      <div class="hook" style="font-size:${size}px">${esc(story.hook_line_bn)}</div>
      <div class="sub">${esc(story.title_bn)}</div>
    </div>${foot(src)}`);
}

export function carouselSlides(story) {
  const slides = story.carousel_slides_bn;
  const total = slides.length + 1; // + sources slide
  const dots = (i) => `<div class="dots">${Array.from({ length: total }, (_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>`;
  const out = slides.map((text, i) => {
    const cover = i === 0;
    const size = cover ? fit(text, { max: 84, min: 58, perLine: 16 }) : fit(text, { max: 66, min: 46, perLine: 20 });
    return shell(`<div class="top"><div class="brand">${CROWN_SVG}<b>${esc(brand.name)}</b></div><div class="num">${bn(i + 1)}/${bn(total)}</div></div>
      <div class="body"><div class="rule"></div>
        <div class="hook" style="font-size:${size}px">${esc(text)}</div>
        ${cover ? `<div class="sub">স্লাইড করে পড়ুন →</div>` : ''}
      </div><div class="foot" style="border:0;padding:0">${dots(i)}<div style="margin-top:22px"><strong>${esc(brand.name)}</strong> · ${esc(brand.disclaimer_bn)}</div></div>`);
  });
  const srcList = story.sources
    .map((s) => `<li>${esc(s.title)}<span>${esc(host(s.url))}</span></li>`)
    .join('');
  out.push(shell(`<div class="top"><div class="brand">${CROWN_SVG}<b>${esc(brand.name)}</b></div><div class="num">${bn(total)}/${bn(total)}</div></div>
    <div class="body" style="justify-content:flex-start;top:230px"><div class="rule"></div>
      <div class="hook" style="font-size:56px">সূত্র</div>
      <ol class="src">${srcList}</ol>
    </div><div class="foot" style="border:0;padding:0">${dots(total - 1)}<div style="margin-top:22px"><strong>${esc(brand.name)}</strong> · ${esc(brand.disclaimer_bn)}</div></div>`));
  return out;
}

export const SIZE = { W, H };
