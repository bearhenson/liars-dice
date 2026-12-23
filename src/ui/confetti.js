// Winning the game: a shower of little dice in every color. It sits over the screen and never
// blocks a tap. With Calm motion a few dice just fade in and out where they are.

import { DICE, COLOR_ORDER } from './colors.js';

const FACES = [[4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const pips = (on) => Array.from({ length: 9 }, (_, k) => `<i${on.includes(k) ? '' : ' class="off"'}></i>`).join('');
const between = (lo, hi) => lo + Math.random() * (hi - lo);

let box = null;
let timer = 0;

export function stopConfetti() {
  clearTimeout(timer);
  box?.remove();
  box = null;
}

export function throwConfetti({ calm = false } = {}) {
  stopConfetti();
  box = document.createElement('div');
  box.className = `confetti${calm ? ' still' : ''}`;
  box.setAttribute('aria-hidden', 'true');
  const n = calm ? 14 : 48;
  box.innerHTML = Array.from({ length: n }, (_, k) => {
    const d = DICE[COLOR_ORDER[k % COLOR_ORDER.length]];
    const look = `--b:${d.body};--p:${d.pip};--s:${Math.round(between(18, 36))}px;left:${((k + Math.random()) / n * 100).toFixed(1)}%`;
    const move = calm
      ? `top:${(k % 2 ? between(6, 26) : between(70, 90)).toFixed(1)}%;--turn:${Math.round(between(-30, 30))}deg`
      : `--wait:${between(0, 1.4).toFixed(2)}s;--fall:${between(2, 3.4).toFixed(2)}s;--drift:${Math.round(between(-70, 70))}px;--turn:${Math.round(between(-900, 900))}deg`;
    return `<span class="swatch-die" style="${look};${move}">${pips(FACES[Math.floor(Math.random() * 6)])}</span>`;
  }).join('');
  document.body.append(box);
  timer = setTimeout(stopConfetti, calm ? 3200 : 5000);
}
