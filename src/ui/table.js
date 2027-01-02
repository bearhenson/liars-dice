// The dice table: real 3D dice (CSS 3D cubes) that tumble across a felt tray, using the
// throws worked out in physics.js (both come from Pass & Roll). A red party cup shakes the
// dice and pours them out, and later comes down upside down to hide them.
//
// The table never decides a number. It is told what the dice show and animates to it.

import { simulateThrow, restingOrientation, qMatrix, qRotate, qSlerp, FACE_ROT, FACE_NORMAL } from './physics.js';
import { cupHTML, paintCup } from './cups.js';
import { dressTable } from './backgrounds.js';
import { DICE, JOKER } from './colors.js';
import { playThud, playLift } from './sound.js';

export const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const LIGHT = (() => { const v = [-0.35, -0.55, 0.76]; const n = Math.hypot(...v); return v.map((c) => c / n); })();
// Calm motion is the game's own setting (Menu > Calm motion), not the phone's Reduce Motion.
const reducedMotion = () => document.documentElement.classList.contains('calm');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function faceHTML(value) {
  const cells = Array.from({ length: 9 }, (_, k) => `<span class="pip${PIPS[value].includes(k) ? '' : ' off'}"></span>`).join('');
  return `<div class="face" data-v="${value}">${cells}</div>`;
}
const DIE_HTML = `<div class="core cx"></div><div class="core cy"></div><div class="core cz"></div>${[1, 2, 3, 4, 5, 6].map(faceHTML).join('')}`;

// matrix3d() for a rotation plus a move, from our row-major matrix.
function css(q, tx = 0, ty = 0, tz = 0) {
  const m = qMatrix(q);
  return `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,${tx},${ty},${tz},1)`;
}

const PLAYBACK = 0.78; // roll playback speed (1 = as simulated)
const ease = (t) => 1 - (1 - t) ** 3;
const yawOf = (q) => { const ax = qRotate(q, [1, 0, 0]); return Math.atan2(ax[1], ax[0]); };

export class DiceTable {
  /**
   * el: an empty element to draw in.
   * onHit(strength): a die hit something. onFlick(power): the table was flicked upward.
   * onLid(): the cup over the dice was tapped. onPeek(peeking): pressing and holding the cup.
   * onTap(): the uncovered table (the dice) was tapped, not flicked.
   */
  constructor(el, { maxDice = 5, joker = 0, diceColor = 'white', cupColor = 'red', stickers, background = null, onHit = () => {}, onFlick = null, onTap = null, onLid = () => {}, onPeek = () => {} } = {}) {
    this.el = el;
    this.maxDice = maxDice;
    this.joker = joker;
    this.onHit = onHit;
    this.onFlick = onFlick;
    this.busy = false;
    this.covered = false;
    this.anim = null;
    this.dice = [];

    el.classList.add('dice-table');
    el.innerHTML = `
      <div class="stage"><div class="floor">
        <div class="felt"></div>
        <div class="dice-layer"></div>
        <div class="probe"></div>
      </div></div>
      <div class="shaker" aria-hidden="true"></div>
      <button class="lid" type="button" aria-label="Lift the cup. Press and hold to peek." tabindex="-1"></button>`;
    this.floor = el.querySelector('.floor');
    this.layer = el.querySelector('.dice-layer');
    this.probe = el.querySelector('.probe');
    this.shaker = el.querySelector('.shaker');
    this.lid = el.querySelector('.lid');
    for (const k of ['body', 'pip', 'edge']) el.style.setProperty(`--joker-${k}`, JOKER[k]);
    this.setColors({ dice: diceColor, cup: cupColor, stickers, background });

    // The cup over the dice: tap to lift it, press and hold to peek underneath.
    let holdTimer = null; let peeking = false; let downAt = 0;
    const endPeek = () => {
      clearTimeout(holdTimer); holdTimer = null;
      if (peeking) { peeking = false; this.peek(false); onPeek(false); }
    };
    this.lid.addEventListener('pointerdown', (e) => {
      if (!this.covered || this.busy) return;
      e.stopPropagation();
      this.lid.setPointerCapture?.(e.pointerId); // the cup rises out from under your finger, so keep the press
      downAt = performance.now();
      holdTimer = setTimeout(() => { holdTimer = null; peeking = true; this.peek(true); onPeek(true); }, 230);
    });
    this.lid.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      const wasPeeking = peeking;
      endPeek();
      if (!wasPeeking && downAt && this.covered && !this.busy) onLid();
      downAt = 0;
    });
    this.lid.addEventListener('pointerleave', () => { endPeek(); downAt = 0; });
    this.lid.addEventListener('pointercancel', () => { endPeek(); downAt = 0; });
    this.endPeek = endPeek;
    this.lid.addEventListener('contextmenu', (e) => e.preventDefault());
    this.lid.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && this.covered && !this.busy) { e.preventDefault(); onLid(); }
    });

    // Flick to roll: swipe up across the table. A faster swipe throws harder.
    // A plain tap on the dice (no swipe) calls onTap instead.
    if (onFlick || onTap) {
      if (onFlick) el.classList.add('flickable');
      let start = null;
      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.lid')) return;
        start = { x: e.clientX, y: e.clientY, t: performance.now() };
      });
      el.addEventListener('pointerup', (e) => {
        if (!start) return;
        const dy = start.y - e.clientY;
        const dx = Math.abs(e.clientX - start.x);
        const ms = Math.max(16, performance.now() - start.t);
        start = null;
        if (onFlick && dy > 40 && dy > dx && ms < 700) this.onFlick(Math.max(0.75, Math.min(1.45, 0.6 + (dy / ms) * 0.45)));
        else if (onTap && Math.abs(dy) < 12 && dx < 12 && ms < 500 && !this.covered && !this.busy) onTap();
      });
      el.addEventListener('pointercancel', () => { start = null; });
    }

    this.resizeObserver = new ResizeObserver(() => this.layout());
    this.resizeObserver.observe(el);
    // The room can also change with only the window's height.
    this.onResize = () => this.layout();
    window.addEventListener('resize', this.onResize);
    this.layout();
  }

  destroy() { this.resizeObserver.disconnect(); window.removeEventListener('resize', this.onResize); cancelAnimationFrame(this.anim); }

  // Dice and cup colors, the cup's stickers and the table's background (Settings). Dice colors are CSS variables the 3D dice read.
  setColors({ dice = this.diceColor, cup = this.cupColor, stickers = this.stickers, background = this.background } = {}) {
    const d = DICE[dice] ?? DICE.white;
    this.el.style.setProperty('--die-body', d.body);
    this.el.style.setProperty('--die-pip', d.pip);
    this.el.style.setProperty('--die-edge', d.edge);
    this.el.dataset.pips = d.pip === '#ffffff' ? 'light' : 'dark';
    this.diceColor = dice;
    if (background !== this.background) { this.background = background; dressTable(this.el.querySelector('.felt'), background); }
    if (cup !== this.cupColor || stickers !== this.stickers) {
      this.cupColor = cup; this.stickers = stickers;
      this.shaker.innerHTML = cupHTML('up', cup, stickers);
      this.lid.innerHTML = cupHTML('down', cup, stickers);
      if (stickers) { paintCup(this.shaker, stickers); paintCup(this.lid, stickers); }
    }
  }

  setMaxDice(n) { if (n !== this.maxDice) { this.maxDice = n; this.layout(); } }

  // Which number is the Joker (0 for none).
  setJoker(n) { this.joker = n; this.markJokers(); }

  // Dice at rest showing the Joker's number turn gold. Never while they tumble, which would give the roll away.
  markJokers(on = true) {
    this.dice.forEach((d, i) => {
      const joker = on && d.value === this.joker;
      this.dieEls[i].classList.toggle('joker', joker);
      this.shadowEls[i].classList.toggle('joker', joker);
    });
  }

  layout() {
    const w = this.el.clientWidth || 340;
    const oldW = this.w; const oldH = this.trayH;
    this.w = w;
    // Smaller dice when there can be lots of them.
    const m = Math.max(5, this.maxDice);
    let size = Math.round(Math.max(32, Math.min(96, w / (6.6 + (m - 5) * 0.62))));
    let trayH = Math.round(Math.max(size * 3.6, Math.min(w * 0.72, 460)));
    // Never taller than the room the page leaves for it (max-height on .table-wrap in styles.css).
    const cap = parseFloat(getComputedStyle(this.el.parentElement).maxHeight) || 0;
    if (cap) {
      const room = () => Math.floor(Math.min((cap - 22 - size * 1.5) / 0.95, (cap - size * 1.5) / 1.04));
      while (size > 30 && Math.max(size * 3.6, trayH) > room()) {
        size -= 1;
        trayH = Math.min(trayH, room());
      }
      trayH = Math.max(Math.round(size * 3.3), Math.min(trayH, room()));
    }
    this.size = size; this.trayH = trayH;
    this.top = Math.round(size * 1.5); // room above the table for the cups
    this.el.style.setProperty('--die', `${size}px`);
    this.el.style.setProperty('--tray-h', `${trayH}px`);
    this.el.style.setProperty('--top', `${this.top}px`);
    this.el.style.height = `${Math.round(Math.max(trayH * 0.95 + 22, trayH * 1.04) + this.top)}px`;
    if (oldW && oldW !== w) for (const d of this.dice) d.x *= w / oldW;
    if (oldH && oldH !== trayH) for (const d of this.dice) d.y *= trayH / oldH;
    // The shaking cup sits front and center.
    const cw = size * (1.75 + Math.max(0, this.dice.length - 5) * 0.08); const ch = cw * 1.18;
    Object.assign(this.shaker.style, { left: `${w / 2 - cw / 2}px`, top: `${this.top + trayH * 0.93 - ch * 0.92}px`, width: `${cw}px`, height: `${ch}px` });
    if (this.covered) this.dice.forEach((d, i) => Object.assign(d, this.clusterSpot(i)));
    this.draw();
    if (this.covered) this.placeLid();
  }

  // ---------- the dice ----------

  // Make the table show `n` dice, keeping the ones already there where they are.
  build(n) {
    while (this.dice.length > n) this.dice.pop();
    while (this.dice.length < n) {
      const i = this.dice.length;
      const value = (i % 6) + 1;
      const spot = this.freeSpot({ x: this.w * (0.2 + Math.random() * 0.6), y: this.trayH * (0.3 + Math.random() * 0.45) }, this.dice);
      const yaw = (Math.random() - 0.5) * 1.2;
      this.dice.push({ value, x: spot.x, y: spot.y, z: 0, yaw, q: restingOrientation(value, yaw) });
    }
    this.layer.innerHTML = this.dice.map((_, i) => `<div class="shadow" data-i="${i}"></div><div class="die3d" data-i="${i}">${DIE_HTML}</div>`).join('');
    this.dieEls = [...this.layer.querySelectorAll('.die3d')];
    this.shadowEls = [...this.layer.querySelectorAll('.shadow')];
    this.dieEls.forEach((_, i) => this.placeFaces(i));
    this.markJokers();
    this.layout();
  }

  placeFaces(i) {
    const h = this.size / 2;
    this.dieEls[i].querySelectorAll('.face').forEach((f) => {
      const v = Number(f.dataset.v);
      const n = FACE_NORMAL[v];
      f.style.transform = css(FACE_ROT[v], n[0] * h, n[1] * h, n[2] * h);
    });
    this.dieEls[i].dataset.size = String(this.size);
  }

  draw() {
    const s = this.size;
    this.dice.forEach((d, i) => {
      const el = this.dieEls?.[i];
      if (!el) return;
      if (el.dataset.size !== String(s)) this.placeFaces(i);
      el.style.transform = `translate3d(${d.x - s / 2}px, ${d.y - s / 2}px, ${d.z + s / 2}px) ${css(d.q)}`;
      el.querySelectorAll('.face').forEach((f) => {
        const n = qRotate(d.q, FACE_NORMAL[f.dataset.v]);
        const lit = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
        f.style.setProperty('--shade', (0.42 * (1 - Math.max(0, lit))).toFixed(3));
      });
      const sh = this.shadowEls[i];
      const lift = Math.min(1, d.z / (s * 2));
      sh.style.transform = `translate3d(${d.x - s / 2 + d.z * 0.25}px, ${d.y - s / 2 + d.z * 0.35}px, 0.5px) scale(${1 + lift * 0.5})`;
      sh.style.opacity = (0.55 * (1 - lift * 0.7)).toFixed(2);
    });
  }

  // A resting spot near `want` that doesn't touch any of `others`.
  freeSpot(want, others) {
    const need = this.size * 1.32;
    const clear = (p) => others.every((o) => Math.hypot(o.x - p.x, o.y - p.y) >= need);
    const m = this.size * 0.75 + 6;
    const inTray = (p) => ({ x: Math.min(this.w - m, Math.max(m, p.x)), y: Math.min(this.trayH - m, Math.max(m, p.y)) });
    const start = inTray(want);
    if (clear(start)) return start;
    let best = null; let bestD = Infinity;
    const step = this.size * 0.25;
    for (let x = m; x <= this.w - m + 0.1; x += step) {
      for (let y = m; y <= this.trayH - m + 0.1; y += step) {
        const d = Math.hypot(x - start.x, y - start.y);
        if (d < bestD && clear({ x, y })) { best = { x, y }; bestD = d; }
      }
    }
    return best ?? start;
  }

  // Show these values with no animation (used when the page loads).
  sync(values, { covered = false } = {}) {
    cancelAnimationFrame(this.anim);
    this.busy = false;
    this.el.classList.remove('cup-on', 'cup-shake', 'cup-toss');
    if (values.length !== this.dice.length) this.build(values.length);
    values.forEach((v, i) => { const d = this.dice[i]; d.value = v; d.z = 0; d.q = restingOrientation(v, d.yaw ?? 0); });
    this.markJokers();
    this.covered = covered && values.length > 0;
    if (this.covered) this.dice.forEach((d, i) => Object.assign(d, this.clusterSpot(i)));
    this.el.classList.toggle('covered', this.covered);
    this.el.classList.remove('lid-lift', 'peek');
    this.lid.tabIndex = this.covered ? 0 : -1;
    this.draw();
    if (this.covered) this.placeLid();
  }

  // Before the game: add or take away dice. Added dice drop onto the table.
  async setCount(n, values) {
    const before = this.dice.length;
    if (n === before) return;
    if (n < before) {
      const gone = this.dice.slice(n);
      await this.tween(this.dice.map((d, i) => (i >= n ? { x: d.x, y: d.y - this.size * 0.4, z: this.size * 2.2, q: d.q } : null)), 220, false, gone.map((_, k) => n + k));
      this.build(n);
      return;
    }
    this.build(n);
    for (let i = before; i < n; i++) {
      const d = this.dice[i];
      d.value = values[i];
      d.q = restingOrientation(d.value, d.yaw);
      d.z = this.size * 2.5;
    }
    this.markJokers();
    this.draw();
    await this.tween(this.dice.map((d, i) => (i >= before ? { x: d.x, y: d.y, z: 0, q: d.q } : null)), 300);
    this.onHit(0.4);
  }

  // Lost a challenge: one die hops off the side of the table.
  async loseDie() {
    const n = this.dice.length - 1;
    if (n < 0) return;
    if (this.covered || reducedMotion()) { this.build(n); if (this.covered) this.placeLid(); return; }
    this.busy = true;
    const d = this.dice[n];
    const target = { x: this.w + this.size * 1.5, y: d.y - this.size, z: this.size * 1.5, q: restingOrientation(d.value, d.yaw + 2) };
    await this.tween(this.dice.map((_, i) => (i === n ? target : null)), 520, false, [n], true);
    this.build(n);
    this.busy = false;
    if (n === 0) this.covered = false;
  }

  // Move dice to targets (null = stay put). fadeIdx: dice that fade out on the way.
  tween(targets, ms, hop = false, fadeIdx = [], arc = false) {
    cancelAnimationFrame(this.anim);
    const from = this.dice.map((d) => ({ x: d.x, y: d.y, z: d.z, q: d.q }));
    if (reducedMotion()) {
      targets.forEach((t, i) => { if (t) Object.assign(this.dice[i], t); });
      this.draw();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const start = performance.now();
      const frame = (now) => {
        const p = Math.min(1, Math.max(0, now - start) / ms);
        const e = ease(p);
        targets.forEach((t, i) => {
          if (!t) return;
          const a = from[i]; const d = this.dice[i];
          d.x = a.x + (t.x - a.x) * e;
          d.y = a.y + (t.y - a.y) * e;
          d.z = hop ? Math.sin(Math.PI * p) * this.size * 0.6 + t.z * e : arc ? Math.sin(Math.PI * p) * this.size * 2 : a.z + (t.z - a.z) * e;
          d.q = qSlerp(a.q, t.q, e);
        });
        fadeIdx.forEach((i) => { if (this.dieEls[i]) { this.dieEls[i].style.opacity = String(1 - p); this.shadowEls[i].style.opacity = '0'; } });
        this.draw();
        if (p < 1) this.anim = requestAnimationFrame(frame);
        else { if (hop) this.onHit(0.25); resolve(); }
      };
      this.anim = requestAnimationFrame(frame);
    });
  }

  // ---------- rolling ----------

  /** Throw all the dice, landing on `values`. Resolves when they have settled. */
  async roll(values, power = 1) {
    cancelAnimationFrame(this.anim);
    if (values.length !== this.dice.length) this.build(values.length);
    if (!values.length) return;
    this.busy = true;
    this.markJokers(false);
    if (this.covered) await this.uncover(true);
    this.busy = true;
    this.dice.forEach((d, i) => { d.value = values[i]; });
    if (reducedMotion()) {
      // No flying dice, but the roll still takes a real moment: the cup rattles, then the dice appear.
      this.layer.classList.add('in-cup');
      this.el.classList.add('cup-on');
      let n = 0;
      const rattle = setInterval(() => { this.onHit(0.12 + Math.random() * 0.25); if (++n >= 18) clearInterval(rattle); }, 90);
      await wait(1900);
      this.el.classList.remove('cup-on');
      return this.throwDice(values, power, null);
    }
    const cup = await this.shakeCup();
    return this.throwDice(values, power, cup);
  }

  // The cup rises at the front of the table, the dice hop in, it rattles,
  // then tips forward and the dice pour out across the felt.
  async shakeCup() {
    const cup = { x: this.w / 2, y: this.trayH - this.size * 0.3 };
    this.el.classList.remove('cup-toss');
    this.el.classList.add('cup-on');
    await this.tween(this.dice.map((d) => ({ x: cup.x, y: cup.y, z: this.size * 1.2, q: d.q })), 300, true);
    this.layer.classList.add('in-cup');
    this.el.classList.add('cup-shake');
    let n = 0;
    const rattle = setInterval(() => { this.onHit(0.12 + Math.random() * 0.25); if (++n >= 12) clearInterval(rattle); }, 85);
    await wait(1050);
    this.el.classList.remove('cup-shake');
    this.el.classList.add('cup-toss');
    setTimeout(() => this.el.classList.remove('cup-on', 'cup-toss'), 520);
    return cup;
  }

  // The cup comes out and keeps shaking until endShake. Shaking the phone makes its own noise, one
  // rattle() per jolt; with `steady` (holding Roll) the dice clatter by themselves.
  beginShake({ steady = false } = {}) {
    cancelAnimationFrame(this.anim);
    this.busy = true;
    this.shaking = true;
    this.markJokers(false);
    this.shakeReady = (async () => {
      if (this.covered) await this.uncover(true);
      this.busy = true;
      this.shakeAt = { x: this.w / 2, y: this.trayH - this.size * 0.3 };
      this.el.classList.remove('cup-toss');
      this.el.classList.add('cup-on');
      if (!reducedMotion()) {
        const at = this.shakeAt;
        await this.tween(this.dice.map((d) => ({ x: at.x, y: at.y, z: this.size * 1.2, q: d.q })), 300, true);
      }
      this.layer.classList.add('in-cup');
      if (this.shaking) this.el.classList.add('cup-shake');
      if (steady && this.shaking) {
        // Louder at each end of the cup's swing, so a long shake has a beat instead of a buzz.
        let n = 0;
        this.steady = setInterval(() => this.rattle((n++ % 2 ? 0.1 : 0.6) + Math.random() * 0.35), 80);
      }
    })();
    return this.shakeReady;
  }

  // One jolt of the phone: the dice clatter in the cup. strength: 0 to 1.
  rattle(strength = 0.5) {
    if (this.shaking) this.onHit(0.12 + 0.35 * Math.min(1, strength));
  }

  // The shaking stopped: the cup tips and the dice pour out, landing on `values`.
  async endShake(values, power = 1) {
    await this.shakeReady;
    clearInterval(this.steady);
    this.shaking = false;
    this.dice.forEach((d, i) => { d.value = values[i]; });
    this.el.classList.remove('cup-shake');
    if (reducedMotion()) {
      this.el.classList.remove('cup-on');
      return this.throwDice(values, power, null);
    }
    this.el.classList.add('cup-toss');
    setTimeout(() => this.el.classList.remove('cup-on', 'cup-toss'), 520);
    return this.throwDice(values, power, this.shakeAt);
  }

  throwDice(values, power, cup) {
    const { frames, hits } = simulateThrow({
      dice: values.map((value, i) => ({ value, from: { q: this.dice[i].q } })),
      tray: { width: this.w, height: this.trayH, inset: 10 },
      size: this.size,
      power,
      originX: cup?.x,
    });
    const reveal = () => this.layer.classList.remove('in-cup');
    const finish = () => {
      this.dice.forEach((d) => { d.yaw = yawOf(d.q); d.z = 0; });
      this.markJokers();
      this.draw();
      this.busy = false;
    };
    const end = frames[frames.length - 1];
    if (reducedMotion()) {
      this.dice.forEach((d, k) => Object.assign(d, { x: end[k].x, y: end[k].y, z: 0, q: end[k].q }));
      reveal(); finish(); this.onHit(0.5);
      return Promise.resolve();
    }
    // The dice start in the cup's mouth: swing them into the throw over the first frames.
    const start = this.dice.map((d) => (cup ? { x: cup.x, y: cup.y } : { x: d.x, y: d.y }));
    const blendFrames = cup ? 12 : 8;
    return new Promise((resolve) => {
      const t0 = performance.now();
      let nextHit = 0;
      const frame = (now) => {
        // Played a little slower than simulated so a roll lasts as long as a real one.
        const t = (Math.max(0, now - t0) / 1000) * PLAYBACK;
        const f = Math.min(frames.length - 1, Math.floor(t * 60));
        this.dice.forEach((d, k) => {
          const p = frames[f][k];
          const blend = Math.min(1, f / blendFrames);
          d.x = start[k].x + (p.x - start[k].x) * blend;
          d.y = start[k].y + (p.y - start[k].y) * blend;
          d.z = p.z; d.q = p.q;
        });
        while (nextHit < hits.length && hits[nextHit].t <= t) this.onHit(hits[nextHit++].strength);
        reveal();
        this.draw();
        if (f === frames.length - 1) { finish(); resolve(); return; }
        this.anim = requestAnimationFrame(frame);
      };
      this.anim = requestAnimationFrame(frame);
    });
  }

  // ---------- the cup over the dice ----------

  // Where die i sits in the tidy huddle under the cup.
  clusterSpot(i) {
    const n = this.dice.length;
    const rows = n <= 3 ? 1 : n <= 8 ? 2 : 3;
    const perRow = Math.ceil(n / rows);
    const row = Math.floor(i / perRow);
    const inRow = row === rows - 1 ? n - perRow * (rows - 1) : perRow;
    const col = i - row * perRow;
    const gap = this.size * 1.3;
    const d = this.dice[i];
    // A little wobble so it looks like real dice, not a grid. Fixed per die so it doesn't jitter.
    const wob = Math.sin((i + 1) * 12.9898) * 0.5;
    return {
      x: this.w / 2 + (col - (inRow - 1) / 2) * gap + wob * this.size * 0.12,
      y: this.trayH * 0.56 + (row - (rows - 1) / 2) * gap + wob * this.size * 0.1,
      z: 0,
      q: restingOrientation(d.value, wob * 0.5),
      yaw: wob * 0.5,
    };
  }

  // Screen position (relative to the table element) of a point on the felt.
  project(x, y, z = 0) {
    this.probe.style.transform = `translate3d(${x}px, ${y}px, ${z}px)`;
    const r = this.probe.getBoundingClientRect(); const b = this.el.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top };
  }

  // Size and place the upside-down cup over the huddled dice.
  placeLid() {
    const n = this.dice.length;
    if (!n) return;
    const spots = this.dice.map((_, i) => this.clusterSpot(i));
    const pad = this.size * 0.75;
    const xs = spots.map((p) => p.x); const ys = spots.map((p) => p.y);
    const minX = Math.min(...xs) - pad; const maxX = Math.max(...xs) + pad;
    const minY = Math.min(...ys) - pad; const maxY = Math.max(...ys) + pad;
    const fl = this.project(minX, maxY); const fr = this.project(maxX, maxY);
    const bl = this.project(minX, minY, this.size); const br = this.project(maxX, minY, this.size);
    const left = Math.min(fl.x, bl.x); const right = Math.max(fr.x, br.x);
    const width = Math.max(this.size * 2.6, (right - left) * 1.06);
    const height = width * (206 / 200);
    const cx = (left + right) / 2;
    // In front of the dice, but on a small table never down over the hint below it.
    const bottom = Math.max(fl.y, Math.min(fl.y + this.size * 0.3, this.el.clientHeight - 2));
    Object.assign(this.lid.style, { left: `${cx - width / 2}px`, top: `${bottom - height}px`, width: `${width}px`, height: `${height}px` });
    // Peeking lifts the cup until its rim clears the back row of dice.
    this.lid.style.setProperty('--peek', `${Math.min(0, Math.round(Math.min(bl.y, br.y) - bottom - this.size * 0.35))}px`);
  }

  async cover() {
    if (this.covered || !this.dice.length) return;
    this.busy = true;
    // The dice huddle together, then the cup comes down over them.
    const targets = this.dice.map((_, i) => this.clusterSpot(i));
    const moved = this.dice.some((d, i) => Math.hypot(d.x - targets[i].x, d.y - targets[i].y) > 2);
    if (moved) await this.tween(targets, 380, true);
    this.dice.forEach((d, i) => { d.yaw = targets[i].yaw; });
    this.placeLid();
    this.covered = true;
    this.el.classList.remove('lid-lift', 'peek');
    this.el.classList.add('covered');
    this.lid.tabIndex = 0;
    if (!reducedMotion()) await wait(230);
    playThud();
    this.onHit(0.9);
    this.busy = false;
  }

  async uncover(quick = false) {
    if (!this.covered) return;
    this.busy = true;
    playLift();
    this.el.classList.remove('peek');
    this.el.classList.add('lid-lift');
    this.covered = false;
    this.el.classList.remove('covered');
    this.lid.tabIndex = -1;
    if (!reducedMotion()) await wait(quick ? 260 : 330);
    this.el.classList.remove('lid-lift');
    this.busy = false;
  }

  // Press and hold the cup: it rises clear of the dice while you hold.
  peek(on) { if (this.covered) this.el.classList.toggle('peek', !!on); }
}
