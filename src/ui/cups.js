// The party cup, drawn as SVG so it stays crisp at any size and needs no image files.
// Two views: 'up' (mouth up, for shaking the dice) and 'down' (upside down, covering them).
//
// Cup colors live in CUPS: pick one in the Menu. A new color is just a new entry here.

import { placeSticker } from './stickers.js';

// Each color only needs its shading (left to right across the cup), the rolled lip,
// the closed base seen from above, and the ridges.
const dark = { ridge: 'rgba(0, 0, 0, .35)', ridgeLight: 'rgba(255, 255, 255, .3)' };
const WHITE_INSIDE = ['#ffffff', '#ece6e6', '#c9c0c0']; // the inside, seen when the cup is upright

export const CUPS = {
  red: {
    name: 'Red', swatch: '#d21d25',
    shade: ['#7c0a10', '#c8161e', '#ef3a40', '#d21d25', '#8e0c13'],
    lip: '#e3262d', lipLight: '#ff6a6e', base: '#a5121a',
    ridge: 'rgba(80, 0, 4, .45)', ridgeLight: 'rgba(255, 170, 170, .35)',
  },
  blue: {
    name: 'Blue', swatch: '#1f52d6',
    shade: ['#0b2a7a', '#1c4fd0', '#4a7cff', '#2257db', '#0e2f86'],
    lip: '#2a5ee0', lipLight: '#8fb0ff', base: '#173fa8', ...dark,
  },
  green: {
    name: 'Green', swatch: '#169a4c',
    shade: ['#0b5a2b', '#16924a', '#3cc472', '#1b9b50', '#0d602f'],
    lip: '#1fa556', lipLight: '#8ee6b0', base: '#127a3c', ...dark,
  },
  orange: {
    name: 'Orange', swatch: '#f07a10',
    shade: ['#8a3a00', '#e06a00', '#ff9a3d', '#e87400', '#943f00'],
    lip: '#f07a10', lipLight: '#ffc48a', base: '#c25a00', ...dark,
  },
  black: {
    name: 'Black', swatch: '#26262c',
    shade: ['#0a0a0d', '#25252b', '#4c4c55', '#2a2a30', '#0c0c10'],
    lip: '#36363e', lipLight: '#80808c', base: '#1b1b20',
    ridge: 'rgba(0, 0, 0, .6)', ridgeLight: 'rgba(255, 255, 255, .16)',
  },
  white: {
    name: 'White', swatch: '#f4f1ea',
    shade: ['#a9a59e', '#e4e0d9', '#ffffff', '#eae6df', '#b2aea7'],
    lip: '#d8d3ca', lipLight: '#ffffff', base: '#d6d2ca',
    ridge: 'rgba(0, 0, 0, .16)', ridgeLight: 'rgba(255, 255, 255, .8)',
  },
  purple: {
    name: 'Purple', swatch: '#7426bd',
    shade: ['#3d0b66', '#6c1fb0', '#9a55e6', '#7426bd', '#430d70'],
    lip: '#7d33c8', lipLight: '#c9a0ff', base: '#5a1a96', ...dark,
  },
};
for (const c of Object.values(CUPS)) c.inside ??= WHITE_INSIDE;

let uid = 0;

function gradient(id, stops) {
  return `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops
    .map((c, i) => `<stop offset="${((i / (stops.length - 1)) * 100).toFixed(0)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

// Stickers sit on the side of the cup, trimmed where it curves away.
const BODY = { up: 'M8 26 L42 222 Q100 240 158 222 L192 26 Z', down: 'M42 18 L8 184 Q100 210 192 184 L158 18 Z' };
function stickerSVG(id, view, { list, upright }) {
  if (!list.length) return '';
  return `<clipPath id="${id}c"><path d="${BODY[view]}"/></clipPath><g clip-path="url(#${id}c)">${list.map((s, i) => {
    const { size } = placeSticker(s, view, upright);
    return `<g data-sticker="${i}" transform="${stickerTransform(s, view, upright)}"><image href="${s.src}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/></g>`;
  }).join('')}</g>`;
}
export function stickerTransform(s, view, upright) {
  const p = placeSticker(s, view, upright);
  return `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.turn})`;
}

const NO_STICKERS = { list: [], upright: false };

export function cupSVG(view = 'up', style = 'red', stickers = NO_STICKERS) {
  const c = CUPS[style] ?? CUPS.red;
  const id = `cup${++uid}`;
  if (view === 'up') {
    // Mouth up. Seen a little from above, so the white inside shows.
    return `<svg class="cup-svg" viewBox="0 0 200 236" aria-hidden="true">
      <defs>${gradient(`${id}b`, c.shade)}
        <radialGradient id="${id}i" cx="50%" cy="80%" r="70%">
          <stop offset="0%" stop-color="${c.inside[0]}"/><stop offset="60%" stop-color="${c.inside[1]}"/><stop offset="100%" stop-color="${c.inside[2]}"/>
        </radialGradient></defs>
      <path d="${BODY.up}" fill="url(#${id}b)"/>
      ${[150, 170, 190].map((y) => {
        const k = (y - 26) / 196; const l = 8 + 34 * k; const r = 192 - 34 * k;
        return `<path d="M${l + 2} ${y} Q100 ${y + 14} ${r - 2} ${y}" fill="none" stroke="${c.ridge}" stroke-width="3"/>
          <path d="M${l + 3} ${y + 3} Q100 ${y + 17} ${r - 3} ${y + 3}" fill="none" stroke="${c.ridgeLight}" stroke-width="1.5"/>`;
      }).join('')}
      ${stickerSVG(id, 'up', stickers)}
      <path d="M38 40 L58 205" stroke="rgba(255,255,255,.28)" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="100" cy="26" rx="92" ry="20" fill="url(#${id}i)"/>
      <ellipse cx="100" cy="26" rx="92" ry="20" fill="none" stroke="${c.lip}" stroke-width="7"/>
      <path d="M12 24 Q100 2 188 24" fill="none" stroke="${c.lipLight}" stroke-width="2" opacity=".8"/>
    </svg>`;
  }
  // Upside down over the dice: the closed base on top, the rolled lip on the table.
  return `<svg class="cup-svg" viewBox="0 0 200 206" aria-hidden="true">
    <defs>${gradient(`${id}b`, c.shade)}</defs>
    <path d="${BODY.down}" fill="url(#${id}b)"/>
    <ellipse cx="100" cy="18" rx="58" ry="12" fill="${c.base}"/>
    <ellipse cx="100" cy="18" rx="46" ry="8" fill="none" stroke="${c.ridge}" stroke-width="2"/>
    <path d="M42 18 Q100 34 158 18" fill="none" stroke="${c.lipLight}" stroke-width="1.5" opacity=".6"/>
    ${[46, 64, 82].map((y) => {
      const k = (y - 18) / 166; const l = 42 - 34 * k; const r = 158 + 34 * k;
      return `<path d="M${l + 2} ${y} Q100 ${y + 14} ${r - 2} ${y}" fill="none" stroke="${c.ridge}" stroke-width="3"/>
        <path d="M${l + 3} ${y + 3} Q100 ${y + 17} ${r - 3} ${y + 3}" fill="none" stroke="${c.ridgeLight}" stroke-width="1.5"/>`;
    }).join('')}
    ${stickerSVG(id, 'down', stickers)}
    <path d="M52 34 L28 172" stroke="rgba(255,255,255,.26)" stroke-width="10" stroke-linecap="round"/>
    <path d="M8 184 Q100 210 192 184" fill="none" stroke="${c.lip}" stroke-width="9" stroke-linecap="round"/>
    <path d="M10 180 Q100 205 190 180" fill="none" stroke="${c.lipLight}" stroke-width="2" opacity=".7"/>
  </svg>`;
}
