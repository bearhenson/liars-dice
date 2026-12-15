// Liar's Dice: the screen, the buttons and the menu. The rules for your dice live in
// src/engine/game.js; the 3D table and cup live in table.js.

import {
  createGame, addDie, removeDie, setMaxDice, startGame, roll, setCovered, loseChallenge, newGame, restore,
  canAdd, canRemove, isOut, MIN_MAX_DICE, MAX_MAX_DICE, DEFAULT_DICE,
} from '../engine/game.js';
import { DiceTable } from './table.js';
import { DICE, COLOR_ORDER } from './colors.js';
import { CUPS, cupSVG } from './cups.js';
import { playHit, playTap, playLose, setMuted } from './sound.js';
import { ShakeDetector, motionForce } from './shake.js';

const SAVE_KEY = 'liarsdice.game.v1';
const SETTINGS_KEY = 'liarsdice.settings.v1';

const app = document.getElementById('app');
const layer = document.getElementById('layer');

// ---------- saving (works offline; wrapped because storage can be unavailable) ----------
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

const settings = { muted: false, calm: false, autoCover: false, maxDice: DEFAULT_DICE, diceColor: 'white', cupColor: 'red', shake: 'off', ...load(SETTINGS_KEY) };
if (!DICE[settings.diceColor]) settings.diceColor = 'white';
if (!CUPS[settings.cupColor]) settings.cupColor = 'red';
// The little dice above the table use the dice color too.
const applyColors = () => document.documentElement.style.setProperty('--die-body', DICE[settings.diceColor].body);
applyColors();
setMuted(settings.muted);
const applyMotion = () => document.documentElement.classList.toggle('calm', !!settings.calm);
applyMotion();
const buzz = (pattern) => { try { navigator.vibrate?.(pattern); } catch { /* ignore */ } };

let game = restore(load(SAVE_KEY)) ?? createGame({ maxDice: settings.maxDice });
const ui = { busy: false, menu: false, confirmLose: false, confirmNew: false, peeking: false, shaking: false };
let table = null;
let confirmTimer = null;

const setGame = (g) => { game = g; save(SAVE_KEY, g); };
const saveSettings = () => save(SETTINGS_KEY, settings);

// ================================================================== drawing
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function skeleton() {
  return `
    <div class="game">
      <header class="top">
        <h1 class="wordmark">Liar's <em>?</em> Dice</h1>
        <button class="round-btn" data-action="menu" aria-label="Menu"><span></span><span></span><span></span></button>
      </header>
      <div class="table-col">
        <div class="my-dice" id="my-dice"></div>
        <div class="table-wrap"><div id="table"></div></div>
        <p class="table-hint" id="hint" aria-live="polite"></p>
      </div>
      <div class="side" id="side"></div>
    </div>`;
}

function myDice() {
  const pips = Array.from({ length: game.maxDice }, (_, i) => `<i class="mini${i < game.count ? '' : ' gone'}"></i>`).join('');
  return `<span class="pips" aria-hidden="true">${pips}</span><span><b>${game.count}</b> ${game.count === 1 ? 'die' : 'dice'}</span>`;
}

function hint() {
  if (!game.started) return 'Pick how many dice everyone starts with.';
  if (isOut(game)) return '';
  if (ui.shaking) return 'Keep shaking… stop to pour them out!';
  if (ui.busy) return '';
  if (ui.peeking) return 'Peeking… let go to cover them again.';
  if (game.covered) return 'Hidden. Tap the cup to lift it, or hold to peek.';
  if (game.rolls === 0) return settings.shake !== 'off' ? 'Shake your phone to roll, or tap Roll.' : 'Tap Roll, or flick the table upward.';
  return 'Cover your dice before anyone sees them!';
}

function side() {
  if (!game.started) {
    return `
      <section class="panel">
        <h2>How many dice?</h2>
        <div class="stepper">
          <button data-action="minus" aria-label="One less die" ${canRemove(game) ? '' : 'disabled'}>−</button>
          <output aria-live="polite">${game.count}</output>
          <button data-action="plus" aria-label="One more die" ${canAdd(game) ? '' : 'disabled'}>+</button>
        </div>
        <p class="note">Up to ${plural(game.maxDice, 'die', 'dice')} (change Max dice in the Menu). Once the game starts you can only lose dice.</p>
      </section>
      <button class="cta" data-action="start" ${ui.busy ? 'disabled' : ''}>Start game and roll 🎲</button>`;
  }
  if (isOut(game)) {
    return `
      <section class="panel out">
        <div class="big">🫗</div>
        <h2>You're out of dice!</h2>
        <p>Good game. Stick around and watch the others bluff.</p>
      </section>
      <button class="cta" data-action="newgame">New game</button>`;
  }
  const lidLabel = game.covered ? 'Lift cup' : 'Cover';
  return `
    <div class="controls">
      <button class="cta roll" data-action="roll" ${ui.busy ? 'disabled' : ''}>🎲 Roll</button>
      <button class="cta cup-btn${game.covered ? ' lifted' : ''}" data-action="cup" ${ui.busy ? 'disabled' : ''}>${lidLabel}</button>
    </div>
    <button class="ghost lose-btn${ui.confirmLose ? ' confirm' : ''}" data-action="lose" ${ui.busy ? 'disabled' : ''}>
      ${ui.confirmLose ? 'Tap again to put a die in' : 'Lost a challenge? Put a die in (−1)'}
    </button>`;
}

let mounted = false;
function render() {
  if (!mounted) {
    app.innerHTML = skeleton();
    table = new DiceTable(document.getElementById('table'), {
      maxDice: game.maxDice,
      diceColor: settings.diceColor,
      cupColor: settings.cupColor,
      onHit: (s) => { playHit(s); if (s > 0.5) buzz(8); },
      onFlick: (power) => act('roll', power),
      onLid: () => act('cup'),
      onPeek: (on) => { ui.peeking = on; if (on) playTap(); update(); },
    });
    table.sync(game.values, { covered: game.covered });
    mounted = true;
  }
  update();
  renderMenu();
}

function update() {
  document.getElementById('my-dice').innerHTML = myDice();
  document.getElementById('hint').textContent = hint();
  document.getElementById('side').innerHTML = side();
}

function renderMenu() {
  if (!ui.menu) { layer.innerHTML = ''; return; }
  const sw = (on) => `<span class="switch ${on ? 'on' : ''}"><i></i></span>`;
  const locked = game.started;
  layer.innerHTML = `
    <div class="scrim" data-action="closemenu"></div>
    <div class="sheet${layer.querySelector('.sheet') ? '' : ' enter'}" role="dialog" aria-label="Menu">
      <div class="grabber"></div>
      <h2>Menu</h2>
      <div class="row-btn">
        <span>🎲 Max dice<small>${locked ? 'Locked while a game is on.' : 'How many dice a game can start with.'}</small></span>
        <span class="stepper small">
          <button data-action="maxminus" aria-label="Lower max dice" ${locked || game.maxDice <= MIN_MAX_DICE ? 'disabled' : ''}>−</button>
          <output>${game.maxDice}</output>
          <button data-action="maxplus" aria-label="Raise max dice" ${locked || game.maxDice >= MAX_MAX_DICE ? 'disabled' : ''}>+</button>
        </span>
      </div>
      <div class="row-btn colors">
        <span>🎲 Dice color</span>
        <span class="swatches" role="radiogroup" aria-label="Dice color">${COLOR_ORDER.map((c) => `
          <button role="radio" aria-checked="${settings.diceColor === c}" aria-label="${DICE[c].name} dice" data-action="dicecolor" data-v="${c}">
            <span class="swatch-die" style="--b:${DICE[c].body};--p:${DICE[c].pip}">${[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on) => `<i${on ? '' : ' class="off"'}></i>`).join('')}</span>
          </button>`).join('')}
        </span>
      </div>
      <div class="row-btn colors">
        <span>🥤 Cup color</span>
        <span class="swatches" role="radiogroup" aria-label="Cup color">${COLOR_ORDER.map((c) => `
          <button role="radio" aria-checked="${settings.cupColor === c}" aria-label="${CUPS[c].name} cup" data-action="cupcolor" data-v="${c}">
            <span class="swatch-cup">${cupSVG('up', c)}</span>
          </button>`).join('')}
        </span>
      </div>
      <div class="row-btn seg-row">
        <span>📳 Shake to roll<small>Shake your phone like the cup. The dice pour out when you stop.</small></span>
        <span class="seg" role="radiogroup" aria-label="Shake to roll">
          ${[['off', 'Off'], ['light', 'Light'], ['hard', 'Hard']].map(([v, l]) =>
            `<button role="radio" aria-checked="${settings.shake === v}" data-action="shake" data-v="${v}">${l}</button>`).join('')}
        </span>
      </div>
      <button class="row-btn" data-action="autocover" role="switch" aria-checked="${!!settings.autoCover}">
        <span>🥤 Cover after every roll<small>The cup comes down as soon as the dice stop.</small></span>${sw(settings.autoCover)}
      </button>
      <button class="row-btn" data-action="mute" role="switch" aria-checked="${!settings.muted}">
        <span>🔊 Sound</span>${sw(!settings.muted)}
      </button>
      <button class="row-btn" data-action="calm" role="switch" aria-checked="${!!settings.calm}">
        <span>🌙 Calm motion<small>Less flying around.</small></span>${sw(settings.calm)}
      </button>
      <details class="rules">
        <summary class="row-btn"><span>📖 How to play</span><span class="chev">›</span></summary>
        <div class="rules-body">
          <p>Everyone starts with the same number of dice. Each round, everyone rolls and covers their dice with their cup. Peek at your own, but don't let anyone else see.</p>
          <p>Take turns bidding on how many dice <b>around the whole table</b> show a number, like "three twos". Each bid must raise the count, the number, or both: after "three twos" you could say "three fives" or "four ones".</p>
          <p>Don't believe the last bid? Call it! Everyone lifts their cup. If there are at least that many, the caller loses a die. If not, the bidder does.</p>
          <p>Lose all your dice and you're out. The last player with dice wins.</p>
        </div>
      </details>
      ${game.started ? `<button class="danger" data-action="newgame">${ui.confirmNew ? 'Tap again to start over' : 'New game'}</button>` : ''}
      <button class="cta" data-action="closemenu">Done</button>
    </div>`;
}

// ================================================================== actions
async function animate(fn) {
  ui.busy = true; update();
  try { await fn(); } finally { ui.busy = false; update(); }
}

const actions = {
  plus: async () => {
    if (!canAdd(game) || table.busy) return;
    setGame(addDie(game)); playTap(); update();
    await table.setCount(game.count, game.values);
  },
  minus: async () => {
    if (!canRemove(game) || game.started || table.busy) return;
    setGame(removeDie(game)); playTap(); update();
    await table.setCount(game.count, game.values);
  },
  start: () => {
    if (game.started) return;
    setGame(startGame(game));
    return actions.roll();
  },
  roll: (power = 1) => {
    if (!game.started || ui.busy || table.busy || isOut(game) || ui.menu) return;
    clearConfirm();
    setGame(roll(game));
    return animate(async () => {
      await table.roll(game.values, typeof power === 'number' ? power : 1);
      if (settings.autoCover) { await table.cover(); setGame(setCovered(game, true)); }
    });
  },
  cup: () => {
    if (!game.started || ui.busy || table.busy || isOut(game)) return;
    clearConfirm();
    const cover = !game.covered;
    setGame(setCovered(game, cover));
    return animate(() => (cover ? table.cover() : table.uncover()));
  },
  lose: () => {
    if (!game.started || ui.busy || table.busy || isOut(game)) return;
    if (!ui.confirmLose) {
      // Two taps, so a mis-tap doesn't cost you a die.
      ui.confirmLose = true; playTap(); update();
      clearTimeout(confirmTimer);
      confirmTimer = setTimeout(() => { ui.confirmLose = false; update(); }, 3500);
      return;
    }
    clearConfirm();
    setGame(loseChallenge(game));
    playLose(); buzz([40, 60, 40]);
    return animate(async () => {
      await table.loseDie();
      table.sync(game.values, { covered: game.covered });
    });
  },
  menu: () => { ui.menu = true; ui.confirmNew = false; renderMenu(); },
  closemenu: () => { ui.menu = false; ui.confirmNew = false; renderMenu(); },
  maxplus: () => changeMax(1),
  maxminus: () => changeMax(-1),
  dicecolor: (el) => {
    settings.diceColor = el.dataset.v; saveSettings(); applyColors();
    table.setColors({ dice: settings.diceColor }); playTap(); update(); renderMenu();
  },
  cupcolor: (el) => {
    settings.cupColor = el.dataset.v; saveSettings();
    table.setColors({ cup: settings.cupColor }); playTap(); renderMenu();
  },
  shake: (el) => {
    const v = el.dataset.v;
    const apply = () => { settings.shake = v; saveSettings(); shaker.setLevel(v); playTap(); update(); renderMenu(); };
    // iPhones ask permission before a page can feel the phone move.
    if (v !== 'off' && typeof DeviceMotionEvent?.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then((r) => { if (r === 'granted') apply(); }).catch(() => {});
      return;
    }
    apply();
  },
  autocover: () => { settings.autoCover = !settings.autoCover; saveSettings(); playTap(); renderMenu(); },
  mute: () => { settings.muted = !settings.muted; setMuted(settings.muted); saveSettings(); playTap(); renderMenu(); },
  calm: () => { settings.calm = !settings.calm; saveSettings(); applyMotion(); playTap(); renderMenu(); },
  newgame: () => {
    if (game.started && !isOut(game) && !ui.confirmNew) { ui.confirmNew = true; playTap(); renderMenu(); return; }
    clearConfirm();
    ui.menu = false; ui.confirmNew = false;
    setGame(newGame(game));
    table.setMaxDice(game.maxDice);
    table.sync(game.values, { covered: false });
    playTap();
    render();
  },
};

function changeMax(step) {
  if (game.started) return;
  setGame(setMaxDice(game, game.maxDice + step));
  // Raising the max also gives you that many dice: everyone usually starts with the max.
  if (step > 0) while (canAdd(game)) setGame(addDie(game));
  settings.maxDice = game.maxDice; saveSettings();
  table.setMaxDice(game.maxDice);
  table.sync(game.values, { covered: false });
  playTap();
  update(); renderMenu();
}

function clearConfirm() { clearTimeout(confirmTimer); ui.confirmLose = false; }

function act(name, arg) { return actions[name]?.(arg); }

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !(app.contains(el) || layer.contains(el)) || el.disabled) return;
  act(el.dataset.action, el);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.menu) act('closemenu'); });

render();

// ================================================================== shake to roll
// Shake the phone like the cup: it rattles for as long as you shake, then pours when you stop.
const shaker = new ShakeDetector(settings.shake);
const canShake = () => game.started && !isOut(game) && !ui.menu && !ui.busy && !table.busy;

window.addEventListener('devicemotion', (e) => {
  if (settings.shake === 'off' || (!ui.shaking && !canShake())) return;
  const force = motionForce(e);
  const ev = shaker.feed(force, performance.now());
  if (ev === 'start') startShake();
  else if (ev === 'rattle') table.rattle(force / 40);
});

setInterval(() => { if (shaker.tick(performance.now()) && ui.shaking) finishShake(); }, 40);

function startShake() {
  if (!canShake()) { shaker.reset(); return; }
  clearConfirm();
  setGame(roll(game));
  ui.shaking = true; ui.busy = true;
  buzz(15);
  update();
  table.beginShake();
}

function finishShake() {
  ui.shaking = false;
  animate(async () => {
    await table.endShake(game.values, shaker.power());
    if (settings.autoCover) { await table.cover(); setGame(setCovered(game, true)); }
  });
}

// iPhones forget the motion permission when Safari restarts: ask again on the first tap.
if (typeof DeviceMotionEvent?.requestPermission === 'function') {
  window.addEventListener('pointerdown', () => {
    if (settings.shake !== 'off') DeviceMotionEvent.requestPermission().catch(() => {});
  }, { once: true, capture: true });
}

// Offline support: once loaded, the game keeps working without internet.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
