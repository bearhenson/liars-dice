// The party cup, drawn as SVG so it stays crisp at any size and needs no image files.
// Two views: 'up' (mouth up, for shaking the dice) and 'down' (upside down, covering them).
//
// Cup colors live in CUPS: pick one in the Menu. A new color is just a new entry here.

import { SHAPES, CURVE, RIDGES, SHINE, radius, toDrawing } from './cupshape.js';
import { paintStickers } from './stickers.js';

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
  // The colors Rattle's cups have and the dice don't.
  teal: {
    name: 'Teal', swatch: '#11a896',
    shade: ['#06584f', '#0fa392', '#3fd9c6', '#11a896', '#076157'],
    lip: '#14b09e', lipLight: '#8ff0e3', base: '#0b8375', ...dark,
  },
  pink: {
    name: 'Pink', swatch: '#e94784',
    shade: ['#8f1c4c', '#e5427f', '#ff82b1', '#e94784', '#981f52'],
    lip: '#f0548e', lipLight: '#ffb8d3', base: '#c02f68', ...dark,
  },
  plum: {
    name: 'Plum', swatch: '#8e3b70',
    shade: ['#3f1636', '#8e3b70', '#b0558c', '#7d3161', '#3f1636'],
    lip: '#98437a', lipLight: '#dd93bf', base: '#672850', ...dark,
  },
};
for (const c of Object.values(CUPS)) c.inside ??= WHITE_INSIDE;

let uid = 0;

// [where across the cup, color], left to right.
function gradient(id, stops) {
  return `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops
    .map(([at, c]) => `<stop offset="${at}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

const n1 = (n) => n.toFixed(1);

// A ring around the front of the cup at d.
function ring(view, d, lower = 0) {
  const r = radius(view, d); const { x, y } = toDrawing(view, d, -Math.PI / 2);
  return `M${n1(x)} ${n1(y + lower)} A${n1(r)} ${n1(r * CURVE)} 0 0 0 ${n1(200 - x)} ${n1(y + lower)}`;
}

function side(view) {
  const { y0, r0 } = SHAPES[view];
  return `M${100 - r0} ${y0} L${ring(view, 1).slice(1)} L${100 + r0} ${y0} Z`;
}

// The glossy streak, built from a few see-through strips so its edges are soft. It narrows with the cup.
function shine(view) {
  const strips = 6;
  return Array.from({ length: strips }, (_, i) => {
    const w = SHINE.wide * (1 - i / strips);
    const [d0, d1] = view === 'up' ? [0.13, 0.95] : [0.08, 0.93];
    const p = [[d0, -w], [d0, w], [d1, w], [d1, -w]].map(([d, a]) => toDrawing(view, d, SHINE.a + a));
    return `<path d="M${p.map((q) => `${n1(q.x)} ${n1(q.y)}`).join(' L')} Z" fill="#fff" opacity="${(SHINE.strength / strips).toFixed(3)}"/>`;
  }).join('');
}

export function cupSVG(view = 'up', style = 'red') {
  const c = CUPS[style] ?? CUPS.red;
  const id = `cup${++uid}`;
  const [dark0, mid, light, mid2, dark1] = c.shade;
  const { y0, r0, height } = SHAPES[view];
  // Light comes from the left: bright there, darkest just before the right edge, with a little
  // light bouncing back at the very edge.
  const defs = `${gradient(`${id}b`, [[0, dark0], [9, mid], [28, light], [55, mid2], [90, dark1], [100, mid]])}
    ${gradient(`${id}l`, [[0, mid], [27, c.lipLight], [50, c.lip], [90, mid2], [100, c.lip]])}
    <linearGradient id="${id}v" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".07"/><stop offset="35%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="${id}i" x1=".15" x2=".6" y1="0" y2="1">`;
  const body = `<path d="${side(view)}" fill="url(#${id}b)"/><path d="${side(view)}" fill="url(#${id}v)"/>
    ${RIDGES[view].map((d) => `<path d="${ring(view, d)}" fill="none" stroke="${c.ridge}" stroke-width="3.5"/>
      <path d="${ring(view, d, 3)}" fill="none" stroke="${c.ridgeLight}" stroke-width="1.6"/>`).join('')}
    ${shine(view)}`;
  const svg = (inner) => `<svg class="cup-svg" viewBox="0 0 200 ${height}" aria-hidden="true">${inner}</svg>`;
  if (view === 'up') {
    // Mouth up. Seen a little from above, so the white inside shows, darker further down.
    return svg(`<defs>${defs}<stop offset="0%" stop-color="${c.inside[2]}"/><stop offset="45%" stop-color="${c.inside[1]}"/><stop offset="100%" stop-color="${c.inside[0]}"/></linearGradient></defs>
      ${body}
      <path d="${ring('up', 0.045)}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="7"/>
      <ellipse cx="100" cy="${y0}" rx="${r0}" ry="${n1(r0 * CURVE)}" fill="url(#${id}i)"/>
      <ellipse cx="100" cy="${y0 + 4}" rx="${r0 - 8}" ry="${n1(r0 * CURVE - 4)}" fill="#000" opacity=".1"/>
      <ellipse cx="100" cy="${y0}" rx="${r0}" ry="${n1(r0 * CURVE)}" fill="none" stroke="url(#${id}l)" stroke-width="7.5"/>
      <ellipse cx="100" cy="${y0 - 1.6}" rx="${r0 + 0.5}" ry="${n1(r0 * CURVE)}" fill="none" stroke="${c.lipLight}" stroke-width="1.6" opacity=".7"/>`);
  }
  // Upside down over the dice: the closed base on top, the rolled lip on the table.
  return svg(`<defs>${defs}<stop offset="0%" stop-color="${dark1}"/><stop offset="100%" stop-color="${c.base}"/></linearGradient></defs>
    ${body}
    <ellipse cx="100" cy="${y0}" rx="${r0}" ry="${n1(r0 * CURVE)}" fill="${c.base}"/>
    <ellipse cx="100" cy="${y0}" rx="${r0 - 1}" ry="${n1(r0 * CURVE - 0.6)}" fill="none" stroke="url(#${id}l)" stroke-width="3"/>
    <ellipse cx="100" cy="${y0 + 1.5}" rx="${r0 - 9}" ry="${n1(r0 * CURVE - 3)}" fill="url(#${id}i)"/>
    <path d="${ring('down', 0.955)}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="7"/>
    <path d="${ring('down', 1)}" fill="none" stroke="url(#${id}l)" stroke-width="9.5" stroke-linecap="round"/>
    <path d="${ring('down', 1, -2.6)}" fill="none" stroke="${c.lipLight}" stroke-width="1.8" opacity=".65"/>`);
}

// The cup with its stickers wrapped around it: call paintCup on whatever you put this in.
export function cupHTML(view, style, stickers) {
  const { height } = SHAPES[view];
  return `<span class="cup">${cupSVG(view, style)}${stickers?.list.length ? `<canvas class="cup-stickers" data-view="${view}" width="600" height="${height * 3}"></canvas>` : ''}</span>`;
}
export function paintCup(root, stickers, rough = false) {
  for (const c of root.querySelectorAll('.cup-stickers')) paintStickers(c, c.dataset.view, stickers, rough);
}
