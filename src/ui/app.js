// Liar's Dice: the screen, the buttons and the menu. The rules for your dice live in
// src/engine/game.js; the 3D table and cup live in table.js.

import {
  createGame, addDie, removeDie, setMaxDice, startGame, roll, setCovered, loseChallenge, undoLoseChallenge, newGame, restore, setJoker,
  canAdd, canRemove, isOut, MAX_MAX_DICE, DEFAULT_DICE,
} from '../engine/game.js';
import {
  createTable, restoreTable, seatName, total, inPlay, round, counts, isOver, winner, starter,
  opponents, endRound, undoRound, canRoll, markRolled, unlockRoll, setFirst, setPlayers as setTablePlayers, movePlayer, seatAfterMove, MIN_PLAYERS, MAX_PLAYERS, DEFAULT_PLAYERS, MAX_NAME,
} from '../engine/table.js';
import { DiceTable, PIPS } from './table.js';
import { DICE, COLOR_ORDER } from './colors.js';
import { FELTS, PICTURES, backgroundKind, backgroundCSS, backgroundPhoto, dressTable } from './backgrounds.js';
import { CUPS, cupSVG, cupHTML, paintCup } from './cups.js';
import { toDrawing } from './cupshape.js';
import { MAX_STICKERS, SIZE, TURN, cleanSticker, cleanStickers, stickerAt, stickerRing, placeSticker, firstEmoji, emojiPicture, filePicture, picturePicture } from './stickers.js';
import { EmojiPicker } from './emojipicker.js';
import { audioContext, playHit, playTap, playLose, playLead, playFanfare, playFireworks, setMuted } from './sound.js';
import { throwConfetti, stopConfetti } from './confetti.js';
import { ShakeDetector, RollHold, motionForce } from './shake.js';

const SAVE_KEY = 'liarsdice.game.v1';
const SETTINGS_KEY = 'liarsdice.settings.v1';
const TABLE_KEY = 'liarsdice.table.v1';
// Swiping up on the table to roll. Off for now: too easy to do by accident on a phone.
const FLICK_TO_ROLL = false;
const STICKERS_KEY = 'liarsdice.stickers.v1';
const BACKGROUND_KEY = 'liarsdice.background.v1';

const app = document.getElementById('app');
const layer = document.getElementById('layer');

// ---------- saving (works offline; wrapped because storage can be unavailable) ----------
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

const savedSettings = load(SETTINGS_KEY);
const settings = { muted: false, calm: false, textSize: 'normal', autoCover: true, maxDice: DEFAULT_DICE, diceColor: 'white', cupColor: 'red', shake: 'off', players: DEFAULT_PLAYERS, names: [], ...savedSettings };
// Cover after every roll used to start off, and got saved that way along with everything else.
// Turn it on once for phones that played before; after that, whatever you pick is kept.
if (savedSettings && !savedSettings.coverOn) settings.autoCover = true;
settings.coverOn = true;
settings.players = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(Number(settings.players)) || DEFAULT_PLAYERS));
if (!Array.isArray(settings.names)) settings.names = [];
settings.first = Number.isInteger(settings.first) && settings.first < settings.players ? settings.first : 0;
if (!DICE[settings.diceColor]) settings.diceColor = 'white';
if (!CUPS[settings.cupColor]) settings.cupColor = 'red';
// The little dice above the table use the dice color too.
const applyColors = () => document.documentElement.style.setProperty('--die-body', DICE[settings.diceColor].body);
applyColors();
setMuted(settings.muted);
const applyMotion = () => document.documentElement.classList.toggle('calm', !!settings.calm);
applyMotion();
// Bigger text: every size in styles.css is in rem, so this grows all of it.
const TEXT_SIZES = { normal: 'Normal', large: 'Large', largest: 'Largest' };
if (!TEXT_SIZES[settings.textSize]) settings.textSize = 'normal';
const applyTextSize = () => { document.documentElement.dataset.text = settings.textSize; };
applyTextSize();
const buzz = (pattern) => { try { navigator.vibrate?.(pattern); } catch { /* ignore */ } };

// Stickers on your cup, kept apart from the settings because pictures are big.
let stickers = cleanStickers(load(STICKERS_KEY));
// What the table is covered with (backgrounds.js). Also on its own, because it can be a photo.
let background = load(BACKGROUND_KEY);
if (!backgroundKind(background)) background = null;

let game = restore(load(SAVE_KEY)) ?? createGame({ maxDice: settings.maxDice });
// The whole table: everyone's dice, kept by hand on this phone (src/engine/table.js). Only during a game.
let tbl = game.started ? restoreTable(load(TABLE_KEY)) : null;
if (game.started && !tbl) {
  // A game saved before the table existed: you plus three others, with your lost dice so far.
  tbl = createTable({ players: DEFAULT_PLAYERS, dice: game.count + game.lost });
  for (let i = 0; i < game.lost; i++) tbl = endRound(tbl, 0, 1);
}
const ui = { busy: false, menu: false, view: 'dice', pick: null, ending: false, loser: null, askNew: false, askUnlock: false, unlocked: 0, peeking: false, shaking: false, namesOpen: false, jokerOpen: false, shakeBlocked: false };
let table = null;
let returnTo = null; // what to focus when a sheet or the table closes

const setGame = (g) => { game = g; save(SAVE_KEY, g); };
const setTable = (t) => { tbl = t; save(TABLE_KEY, t); };
// One roll per round: after you roll, rolling waits until the round ends (someone loses a die).
const rollLocked = () => game.started && !!tbl && !canRoll(tbl);
// A sheet or the table is open over your dice, so nothing underneath may change.
const overlayOpen = () => ui.menu || ui.askNew || ui.askUnlock || ui.view === 'table';
const saveSettings = () => save(SETTINGS_KEY, settings);

// ================================================================== drawing
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function skeleton() {
  return `
    <div class="game">
      <header class="top">
        <h1 class="wordmark">Liar's <em>?</em> Dice</h1>
        <button class="round-btn" id="newgame-btn" data-action="asknew" aria-label="New game">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
        </button>
        <button class="round-btn gear" data-action="menu" aria-label="Settings">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
      </header>
      <div class="status">
        <div id="strip"></div>
        <div class="my-dice" id="my-dice"></div>
      </div>
      <div class="table-col">
        <div class="table-wrap"><div id="table"></div></div>
        <p class="table-hint" id="hint" aria-live="polite"></p>
      </div>
      <div class="side" id="side"></div>
    </div>`;
}

function myDice() {
  const pips = Array.from({ length: game.maxDice }, (_, i) => `<i class="mini${i < game.count ? '' : ' gone'}"></i>`).join('');
  return `<span class="pips" aria-hidden="true">${pips}</span><span><b>${game.count}</b> ${game.count === 1 ? 'die' : 'dice'}</span>
    ${game.joker ? `<span class="joker-badge" role="img" aria-label="${jokerText()}"><b>Joker</b>${jokerDie(game.joker)}</span>` : ''}`;
}

// The Joker's number as a little gold die with stars, the same as on the table.
const jokerDie = (v) => `<span class="swatch-die joker" aria-hidden="true">${Array.from({ length: 9 }, (_, k) => `<i${PIPS[v].includes(k) ? '' : ' class="off"'}></i>`).join('')}</span>`;
const jokerText = () => (game.joker ? `Joker: ${game.joker}s are wild` : 'No Joker');

// Before the game: play with a Joker or not, and which number it is.
function jokerPicker() {
  const choice = (v, label, face) => `<button role="radio" aria-checked="${game.joker === v}" aria-label="${label}" data-action="joker" data-v="${v}">${face}</button>`;
  return `
      <details class="who-row"${ui.jokerOpen ? ' open' : ''}>
        <summary class="ghost" data-action="togglejoker"><span>🃏 Joker<small>${game.joker ? `${game.joker}s are wild all game` : 'Off. Tap to pick a wild number'}</small></span></summary>
        <section class="panel">
          <div class="swatches joker-pick" role="radiogroup" aria-label="Joker">
            ${choice(0, 'No Joker', 'No Joker')}${[1, 2, 3, 4, 5, 6].map((v) => choice(v, `${v}s are wild`, jokerDie(v))).join('')}
          </div>
          <p class="note">The Joker counts as any number, for the whole game. Everyone picks the same one on their phone.</p>
        </section>
      </details>`;
}

function hint() {
  if (!game.started) return 'Pick the dice and the players, then start.';
  if (isOut(game) || (tbl && isOver(tbl))) return '';
  if (ui.shaking && rollHold.pressed) return 'Keep holding… let go to pour them out!';
  if (ui.shaking) return shaker.active ? 'Keep shaking… stop to pour them out!' : '';
  if (ui.busy) return '';
  if (ui.peeking) return 'Peeking… let go to cover them again.';
  const how = settings.shake !== 'off' && !ui.shakeBlocked ? 'Shake your phone, or hold Roll.' : FLICK_TO_ROLL ? 'Hold Roll to shake, or flick the table upward.' : 'Tap Roll, or hold it to shake.';
  if (game.rolls === 0) return how;
  if (!rollLocked() && tbl && ui.unlocked === round(tbl)) return `Roll unlocked. ${how}`;
  if (!rollLocked()) return tbl ? `Round ${round(tbl)}: ${how[0].toLowerCase()}${how.slice(1)}` : how;
  if (game.covered) return 'Hidden. Hold the button or the cup to peek.';
  return 'Tap your dice to cover them up!';
}

function side() {
  if (!game.started) {
    return `
      <section class="panel setup">
        <div class="pair">
          <div>
            <h2>Dice each</h2>
            <div class="stepper small">
              <button data-action="minus" aria-label="One less die" ${canRemove(game) ? '' : 'disabled'}>−</button>
              <output aria-live="polite">${game.count}</output>
              <button data-action="plus" aria-label="One more die" ${game.count < MAX_MAX_DICE ? '' : 'disabled'}>+</button>
            </div>
          </div>
          <div>
            <h2>Players</h2>
            ${playersStepper(settings.players, true)}
          </div>
        </div>
        <p class="note">Including you: <b>${settings.players * game.count} dice</b> on the table.</p>
      </section>
      <button class="cta start" data-action="start" ${ui.busy ? 'disabled' : ''}>Start game 🎲</button>${jokerPicker()}
      <details class="who-row"${ui.namesOpen ? ' open' : ''}>
        <summary class="ghost" data-action="togglenames"><span>Names and who starts<small>${namesLine()}</small></span></summary>
        <section class="panel">
          ${namesEditor(settings.players, settings.names)}
          ${whoStarts(settings.players, settings.names, settings.first)}
        </section>
      </details>`;
  }
  if (tbl && isOver(tbl)) {
    const w = winner(tbl);
    return `
      <section class="panel out">
        <div class="big">🏆</div>
        <h2>${w === 0 ? 'You win!' : `${name(w)} wins!`}</h2>
        <p>${plural(tbl.lost.length, 'round')} played.</p>
      </section>
      <button class="cta" data-action="playagain">Play again</button>`;
  }
  if (isOut(game)) {
    return `
      <section class="panel out">
        <div class="big">🫗</div>
        <h2>You're out of dice!</h2>
        <p>Good game. Keep tapping Round over for the others until someone wins.</p>
      </section>
      ${ui.ending ? roundOver() : `
      <button class="cta" data-action="roundover">Round over</button>
      <button class="ghost" data-action="opentable">See the table</button>`}`;
  }
  const locked = rollLocked();
  const roll = `<button class="cta roll" data-action="roll" ${ui.busy ? 'disabled' : ''}>🎲 Roll</button>`;
  // Holding this lifts the cup without your finger in the way of the dice (see the pointer events below).
  const peek = `<button class="cta peek-btn" data-peek ${ui.busy ? 'disabled' : ''}>Hold to peek</button>`;
  return `
    <div class="controls">
      ${!locked ? roll : game.covered ? peek : ''}
      ${game.rolls === 0 ? '' : `<button class="cta cup-btn${game.covered ? ' lifted' : ''}" data-action="cup" ${ui.busy ? 'disabled' : ''}>${game.covered ? 'Lift cup' : 'Cover'}</button>`}
    </div>
    ${ui.ending ? roundOver() : `
    <div class="round-row">
      <button class="ghost lose-btn" data-action="roundover" ${ui.busy ? 'disabled' : ''}>Round over</button>
      ${locked ? `<button class="mistake-btn" data-action="askunlock" ${ui.busy ? 'disabled' : ''}>Rolled by mistake?</button>` : ''}
    </div>`}`;
}

// The end of a round, on the dice screen: who lost a die, then who won. The second tap confirms.
function roundOver() {
  if (ui.loser !== null) return whoWon(ui.loser, `${iOr(ui.loser)} lost. Who won?`);
  const c = counts(tbl);
  return `
    <section class="who-won" aria-label="Who lost">
      <h2>Who lost a die?</h2>
      <div class="first-pick">${c.map((n, i) => (n ? `<button data-action="lost" data-seat="${i}">${i === 0 ? 'I lost' : name(i)}</button>` : '')).join('')}</div>
      <button class="text-btn" data-action="cancelwon">Cancel</button>
    </section>`;
}

// What the folded "Names and who starts" row says: the names you used last time, and who starts.
function namesLine() {
  const typed = settings.names.slice(0, settings.players).map((v) => v?.trim()).filter(Boolean);
  const f = settings.first;
  const mine = settings.names[f]?.trim();
  const starts = mine ? `${mine} starts` : f === 0 ? 'I start' : `Player ${f + 1} starts`;
  return esc(`${starts} · ${typed.length ? typed.join(', ') : 'Names are optional'}`);
}

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const name = (i) => esc(seatName(tbl, i));

function playersStepper(n, enabled) {
  return `<div class="stepper small">
    <button data-action="pminus" aria-label="One less player" ${enabled && n > MIN_PLAYERS ? '' : 'disabled'}>−</button>
    <output aria-live="polite">${n}</output>
    <button data-action="pplus" aria-label="One more player" ${enabled && n < MAX_PLAYERS ? '' : 'disabled'}>+</button>
  </div>`;
}

// In a sentence, you're your name if you typed one, or "I".
const iOr = (i) => (i === 0 && !tbl.names[0] ? 'I' : name(i));
const startsText = (i) => (iOr(i) === 'I' ? 'I start' : `${name(i)} starts`);
const seatPlace = (i, n) => (n === 2 ? 'Across' : i === 1 ? 'Your left' : i === n - 1 ? 'Your right' : 'Next');
// Where seat i sits in the circle: you at the bottom, then clockwise.
function seatSpot(i, n) {
  const a = Math.PI / 2 + (i * 2 * Math.PI) / n;
  return { left: `${(50 + 39 * Math.cos(a)).toFixed(2)}%`, top: `${(50 + 39 * Math.sin(a)).toFixed(2)}%` };
}

// A name under a seat. Two words can take two lines; one long word gets smaller letters (see .who).
const longest = (v) => Math.max(...v.split(/\s+/).map((w) => [...w].length));
function setWho(seat, v) {
  const el = seat.querySelector('.who');
  el.textContent = v;
  el.style.setProperty('--len', longest(v));
}

// Names, going clockwise: seat 1 is the person on your left, the last seat the person on your right.
function namesEditor(n, names) {
  return `
    <h3>Names <small>(optional)</small></h3>
    <div class="name-row my-name${n > 2 ? ' lined-up' : ''}"><span>Me</span><input aria-label="My name" data-seat="0" value="${esc(names[0] ?? '')}" placeholder="Your name" maxlength="${MAX_NAME}" autocomplete="off" autocapitalize="words" enterkeyhint="next"></div>
    <p class="note left">Then go clockwise. Start with the person on your left and end with the person on your right.${n > 2 ? ' Drag the handles to rearrange.' : ''}</p>
    <div class="names">${Array.from({ length: n - 1 }, (_, k) => {
      const i = k + 1;
      const who = esc(names[i] || `Player ${i + 1}`);
      return `<div class="name-row" data-row="${i}"><span>${seatPlace(i, n)}</span><input aria-label="${seatPlace(i, n)}"  data-seat="${i}" value="${esc(names[i] ?? '')}" placeholder="Player ${i + 1}" maxlength="${MAX_NAME}" autocomplete="off" autocapitalize="words" enterkeyhint="next">${n > 2 ? `
        <button class="grip" data-grip="${i}" aria-label="Move ${who}, ${seatPlace(i, n)}. Drag, or use the up and down arrow keys.">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg>
        </button>` : ''}</div>`;
    }).join('')}</div>`;
}

// Who starts round 1: picked before the game (after that, the loser of each round starts).
function whoStarts(n, names, first) {
  const label = (i) => esc(names[i]?.trim() || (i === 0 ? 'Me' : `Player ${i + 1}`));
  return `
    <h3>Who starts round 1?</h3>
    <div class="first-pick" role="radiogroup" aria-label="Who starts round 1">${Array.from({ length: n }, (_, i) =>
      `<button role="radio" aria-checked="${i === first}" data-action="first" data-first="${i}">${label(i)}</button>`).join('')}</div>`;
}

// Who did the loser lose to? Always one of the two players next to them, so it's one tap.
// Choosing also confirms, so a mis-tap on "lost" never costs a die by itself.
function whoWon(loser, title) {
  const opts = tbl ? opponents(tbl, loser) : [];
  return `
    <section class="who-won" aria-label="Who won">
      <h2>${title}</h2>
      <div class="who-btns">${opts.map((j) => `<button class="cta" data-action="won" data-loser="${loser}" data-won="${j}">${j === 0 ? 'I won' : `${name(j)} won`}</button>`).join('')
        || `<button class="cta" data-action="won" data-loser="${loser}" data-won="-1">Put a die in</button>`}</div>
      <button class="text-btn" data-action="cancelwon">Cancel</button>
    </section>`;
}

// The strip above your dice: the round and how many dice are left around the table. Tap to open it.
function strip() {
  if (!game.started || !tbl) return '';
  const over = isOver(tbl);
  return `<button class="strip" data-action="opentable" aria-label="Open the table">
    ${over ? `<span class="tag">Game over</span><span class="what"><b>${winner(tbl) === 0 ? 'You win!' : `${name(winner(tbl))} wins!`}</b></span>`
      : `<span class="tag">Round ${round(tbl)}</span><span class="what"><b>${inPlay(tbl)}</b> dice <span>in play</span> <span class="dim">· ${tbl.players} players</span></span>`}
    <span class="chev" aria-hidden="true">›</span></button>`;
}

// The table view: everyone in a circle with their dice above their head, the totals in the middle.
function tableView() {
  const c = counts(tbl);
  const over = isOver(tbl);
  const first = starter(tbl);
  const cup = CUPS[settings.cupColor]?.swatch || '#d21d25';
  const seats = c.map((n, i) => {
    const spot = seatSpot(i, tbl.players);
    const out = n === 0;
    const label = `${seatName(tbl, i)}: ${out ? 'out' : plural(n, 'die', 'dice')}${i === first ? ', starts' : ''}`;
    return `<button class="seat${i === 0 ? ' me' : ''}${out ? ' out' : ''}${ui.pick === i ? ' picked' : ''}" style="left:${spot.left};top:${spot.top}"
        data-action="pickseat" data-seat="${i}" aria-label="${esc(label)}" ${out || over ? 'disabled' : ''}>
      <span class="count">${out ? 'Out' : n}</span>
      <svg class="person" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="12" r="7.5"/><path d="M4 34c0-8.5 6.3-13.5 14-13.5S32 25.5 32 34z"/></svg>
      <span class="who" style="--len:${longest(seatName(tbl, i))}">${name(i)}</span>
      ${i === first ? '<span class="starts">Starts</span>' : ''}
    </button>`;
  }).join('');
  const last = tbl.lost[tbl.lost.length - 1];
  const w = winner(tbl);
  const picked = ui.pick !== null && !over;
  return `
    <div class="tview${ui.editOpen ? ' editing' : ''}${layer.querySelector('.tview') ? '' : ' enter'}" role="dialog" aria-modal="true" aria-label="The table" tabindex="-1" style="--you:${cup}">
      <header class="top">
        <button class="pill" data-action="closetable"><span aria-hidden="true">‹</span> My dice</button>
        <h2>The table</h2>
      </header>
      <div class="ring${tbl.players > 7 ? ' many' : ''}">
        <div class="hub">${over
          ? `<small>Game over</small><strong class="win">${w === 0 ? 'You win!' : `${name(w)} wins!`}</strong><span>${plural(tbl.lost.length, 'round')}</span>`
          : `<small>Round ${round(tbl)}</small><strong>${inPlay(tbl)}</strong><span>dice in play</span><em>${tbl.lost.length} lost of ${total(tbl)}</em>`}</div>
        ${seats}
      </div>
      <div class="below">
        ${picked ? whoWon(ui.pick, `${iOr(ui.pick)} lost round ${round(tbl)}. Who won?`) : ''}
        ${!picked && !over ? `<p class="t-hint"><b>${startsText(first)}</b>, then clockwise.
          End of a round? Tap whoever lost a die. Every phone should say Round ${round(tbl)}, ${inPlay(tbl)} dice${game.joker ? `, Joker ${game.joker}` : ''}.</p>` : ''}
        ${over ? '<button class="cta" data-action="playagain">Play again</button>' : ''}
        ${tbl.lost.length ? `<div class="history">
          <div class="log" role="group" aria-label="Who lost each round">${tbl.lost.map((s, k) => `<span>R${k + 1} ${name(s)}</span>`).join('')}</div>
          <button class="undo" data-action="undoround" aria-label="Undo round ${tbl.lost.length}: give ${last === 0 ? 'your' : `${name(last)}’s`} die back">Undo R${tbl.lost.length}</button>
        </div>` : ''}
        <details class="edit-players"${ui.editOpen ? ' open' : ''}>
          <summary class="ghost" data-action="toggleedit">Players and names</summary>
          <div class="panel">
            <h2>Players</h2>
            ${playersStepper(tbl.players, !tbl.lost.length)}
            <p class="note">${tbl.lost.length ? 'The number of players is set once a die has been lost. To change it, start a new game with + on your dice screen.' : `Including you: <b>${total(tbl)} dice</b> on the table.`}</p>
            ${namesEditor(tbl.players, tbl.names)}
            ${tbl.lost.length ? '' : whoStarts(tbl.players, tbl.names, tbl.first)}
          </div>
        </details>
      </div>
    </div>`;
}

const sw = (on) => `<span class="switch ${on ? 'on' : ''}"><i></i></span>`;

let mounted = false;
function render() {
  if (!mounted) {
    app.innerHTML = skeleton();
    table = new DiceTable(document.getElementById('table'), {
      maxDice: game.maxDice,
      joker: game.joker,
      diceColor: settings.diceColor,
      cupColor: settings.cupColor,
      stickers,
      background,
      onHit: (s) => { playHit(s); if (s > 0.5) buzz(8); },
      onFlick: FLICK_TO_ROLL ? (power) => act('roll', power) : null,
      onTap: () => { if (game.started && !game.covered && !isOut(game) && !(tbl && isOver(tbl))) act('cup'); }, // tap the dice to cover them
      onLid: () => act('cup'),
      onPeek: showPeek,
    });
    table.sync(game.values, { covered: game.covered });
    mounted = true;
  }
  update();
  renderMenu();
}

// Redraw without losing the keyboard's place: find the same button again afterwards.
function focusKey(el) {
  if (!el?.dataset || !Object.keys(el.dataset).length) return null;
  return Object.entries(el.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('');
}
function keepFocus(root, draw) {
  const key = root.contains(document.activeElement) ? focusKey(document.activeElement) : null;
  draw();
  if (key) root.querySelector(key)?.focus({ preventScroll: true });
}

function update() {
  keepFocus(app, drawGame);
}

function drawGame() {
  document.getElementById('newgame-btn').disabled = !game.started || ui.busy; // nothing to start over before the game, or mid-roll
  const setup = app.querySelector('.game').classList;
  if (setup.contains('setting-up') === game.started) {
    // The buttons need a different amount of room now, so the table takes what's left.
    setup.toggle('setting-up', !game.started);
    table.layout();
  }
  document.getElementById('strip').innerHTML = strip();
  document.getElementById('my-dice').innerHTML = myDice();
  document.getElementById('hint').textContent = hint();
  // While Roll is held, leave the buttons alone: replacing the button would lose the press.
  if (!(ui.shaking && rollHold.pressed)) document.getElementById('side').innerHTML = side();
}

// Sheets and the table. While one is open the game underneath is switched off (inert), focus
// moves into it, and it goes back where it was when it closes. Redrawing keeps your place.
function renderMenu() {
  const kind = () => layer.lastElementChild?.getAttribute('aria-label') ?? layer.lastElementChild?.className ?? null;
  const before = kind();
  const scrolled = layer.lastElementChild?.scrollTop ?? 0;
  if (!before) returnTo = focusKey(document.activeElement);
  keepFocus(layer, drawLayer);
  const now = kind();
  app.inert = !!now;
  if (now && now === before) layer.lastElementChild.scrollTop = scrolled;
  else if (now) { if (!layer.contains(document.activeElement)) layer.lastElementChild.focus({ preventScroll: true }); }
  else if (before && returnTo) app.querySelector(returnTo)?.focus({ preventScroll: true });
}

// The stickers on the big cup in the sticker sheet can be picked and dragged.
function readyStickers() {
  paintCup(layer, stickers);
  const svg = layer.querySelector('.sticker-cup svg');
  svg.removeAttribute('aria-hidden');
  svg.insertAdjacentHTML('beforeend', stickers.list.map((s, i) => `
    <g data-sticker="${i}" tabindex="0" role="button" aria-pressed="${ui.sticker === i}" aria-label="Sticker ${i + 1}. Drag, or use the arrow keys to move it."><path class="hit" d="${ringPath(s)}"/></g>`).join(''));
  mountStickerBox();
}

function drawLayer() {
  if (ui.askNew) {
    layer.innerHTML = `
      <div class="scrim" data-action="cancelnew"></div>
      <div class="sheet confirm-new enter" role="alertdialog" aria-modal="true" aria-label="Start a new game?" tabindex="-1">
        <div class="grabber"></div>
        <h2 id="ask-new-title">Start a new game?</h2>
        <p>Everyone's dice go back to the start and the round goes back to 1. Your players and names are kept.</p>
        <button class="danger" data-action="confirmnew">New game</button>
        <button class="cta" data-action="cancelnew">Cancel</button>
      </div>`;
    layer.querySelector('[data-action=cancelnew].cta')?.focus();
    return;
  }
  if (ui.askUnlock) {
    layer.innerHTML = `
      <div class="scrim" data-action="cancelunlock"></div>
      <div class="sheet confirm-new enter" role="alertdialog" aria-modal="true" aria-label="Unlock your roll?" aria-describedby="ask-unlock-why" tabindex="-1">
        <div class="grabber"></div>
        <h2>Unlock your roll?</h2>
        <div id="ask-unlock-why">
          <p class="only-mistakes"><b>Only for mistakes.</b> Everyone gets one roll per round. Use this only if you rolled by accident.</p>
          <p>Tell the table first. Then roll again: your new dice replace these.</p>
        </div>
        <button class="danger" data-action="confirmunlock">It was a mistake, unlock</button>
        <button class="cta" data-action="cancelunlock">Keep my roll</button>
      </div>`;
    layer.querySelector('[data-action=cancelunlock].cta')?.focus();
    return;
  }
  if (ui.view === 'table' && tbl) { layer.innerHTML = tableView(); dressTable(layer.querySelector('.hub'), background); return; }
  if (!ui.menu) { layer.innerHTML = ''; return; }
  if (ui.stickers) { layer.innerHTML = stickerSheet(); readyStickers(); return; }
  layer.innerHTML = `
    <div class="scrim" data-action="closemenu"></div>
    <div class="sheet${layer.querySelector('.sheet') ? '' : ' enter'}" role="dialog" aria-modal="true" aria-label="Settings" tabindex="-1">
      <div class="grabber"></div>
      <h2>Settings</h2>
      <div class="row-btn seg-row text-size">
        <span>🔎 Text size</span>
        <span class="seg" role="radiogroup" aria-label="Text size">
          ${Object.entries(TEXT_SIZES).map(([v, l]) =>
            `<button role="radio" aria-checked="${settings.textSize === v}" data-action="textsize" data-v="${v}">${l}</button>`).join('')}
        </span>
      </div>
      <div class="cols"><div>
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
        <span class="swatches" role="radiogroup" aria-label="Cup color">${Object.keys(CUPS).map((c) => `
          <button role="radio" aria-checked="${settings.cupColor === c}" aria-label="${CUPS[c].name} cup" data-action="cupcolor" data-v="${c}">
            <span class="swatch-cup">${cupSVG('up', c)}</span>
          </button>`).join('')}
        </span>
      </div>
      ${backgroundChoices()}
      <button class="row-btn" data-action="stickers">
        <span>✨ Cup stickers<small>${stickers.list.length ? `${plural(stickers.list.length, 'sticker')} on your cup.` : 'Add an emoji, a photo or a sticker.'}</small></span><span class="chev">›</span>
      </button>
      ${stickers.list.length ? uprightSwitch() : ''}
      </div><div>
      <div class="row-btn seg-row">
        <span>📳 Shake to roll<small role="status">${ui.shakeBlocked ? SHAKE_BLOCKED : 'Shake your phone like the cup, for as long as you like. The dice pour out when you stop.'}</small></span>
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
          <p>Don't believe the last bid? Call it! Everyone lifts their cup. If there are at least that many, the caller loses a die. If not, the bidder does. The loser starts the next round, and play goes clockwise.</p>
          <p><b>Joker</b> (if you like): before the game, everyone picks the same number on their phone. It's wild until the game is over, so it counts as any number: if 4 is the Joker, "three fives" counts every five and every four. Your Jokers turn gold, with stars.</p>
          <p>Lose all your dice and you're out: you can't roll, and the next player clockwise starts instead. You can keep track of the table until the end. The last player with dice wins.</p>
          <p><b>The table</b> (tap the Round strip) keeps track of everyone's dice. Before the game, set the players and, if you like, their names going clockwise from your left. At the end of each round, tap whoever lost and then who won. Every phone keeps its own count, so call out the round and the dice left now and then to check they match.</p>
        </div>
      </details>
      </div></div>
      <div class="sheet-foot"><button class="cta" data-action="closemenu">Done</button></div>
    </div>`;
  const mine = layer.querySelector('.my-photo');
  if (mine) dressTable(mine, background);
}

// ================================================================== actions
async function animate(fn) {
  ui.busy = true; update();
  try { await fn(); } finally { ui.busy = false; update(); }
}

// A new round: whoever starts it comes up big on the screen, then fades away. It never blocks a
// tap; touching anything (or a key) sends it off early. Resolves when it starts to fade.
const CALL_MS = 2000;
const WIN_MS = 3200;
const callEl = document.getElementById('round-call');
let endCall = null;
function callRound() {
  endCall?.();
  if (!tbl) return Promise.resolve();
  if (isOver(tbl)) return celebrate();
  const s = starter(tbl);
  const mine = iOr(s) === 'I';
  return showCall(`<small>Round ${round(tbl)}</small> <strong>${mine ? 'I start' : name(s)}</strong>${mine ? '' : ' <span>starts</span>'}${game.joker ? `<div class="call-joker">${jokerDie(game.joker)} ${jokerText()}</div>` : ''}`, CALL_MS);
}
// The last round: the winner's name instead, with dice confetti and a cheer.
function celebrate() {
  const w = winner(tbl);
  if (game.covered) { setGame(setCovered(game, false)); table.uncover().then(update); } // nothing left to hide
  throwConfetti({ calm: settings.calm });
  if (settings.calm) playLead(); else if (w === 0) playFireworks(); else playFanfare();
  buzz([30, 60, 30, 60, 80]);
  return showCall(`<small>Game over</small> <strong>${w === 0 ? 'You win!' : name(w)}</strong>${w === 0 ? '' : ' <span>wins!</span>'}`, WIN_MS);
}
function showCall(html, ms) {
  callEl.innerHTML = `<div>${html}</div>`;
  callEl.classList.add('show');
  return new Promise((done) => {
    const timer = setTimeout(() => endCall?.(), ms);
    endCall = () => { clearTimeout(timer); endCall = null; callEl.classList.remove('show'); done(); };
  });
}
document.addEventListener('pointerdown', () => endCall?.(), true);
document.addEventListener('keydown', (e) => { if (!e.repeat) endCall?.(); }, true);

const actions = {
  // Before the game: 1 to 10 dice each. The game's max follows the count, and is remembered for the next game.
  plus: async () => {
    if (game.started || game.count >= MAX_MAX_DICE || table.busy) return;
    if (!canAdd(game)) setGame(setMaxDice(game, game.count + 1));
    setGame(addDie(game)); rememberCount(); playTap(); update();
    await table.setCount(game.count, game.values);
  },
  minus: async () => {
    if (!canRemove(game) || game.started || table.busy) return;
    setGame(removeDie(game)); setGame(setMaxDice(game, game.count)); rememberCount(); playTap(); update();
    await table.setCount(game.count, game.values);
    table.setMaxDice(game.maxDice);
  },
  start: () => {
    if (game.started) return;
    setGame(startGame(game));
    setTable(createTable({ players: settings.players, dice: game.count, names: settings.names, first: settings.first }));
    ui.editOpen = false;
    // Everyone rolls or shakes for themselves, round 1 too.
    update();
    callRound();
  },
  roll: (power = 1) => {
    if (!game.started || ui.busy || table.busy || isOut(game) || overlayOpen() || rollLocked()) return;
    clearConfirm();
    setGame(roll(game));
    if (tbl) setTable(markRolled(tbl));
    return animate(async () => {
      await table.roll(game.values, typeof power === 'number' ? power : 1);
      if (settings.autoCover) { await table.cover(); setGame(setCovered(game, true)); }
    });
  },
  cup: () => {
    if (!game.started || game.rolls === 0 || ui.busy || table.busy || isOut(game) || overlayOpen()) return;
    clearConfirm();
    const cover = !game.covered;
    setGame(setCovered(game, cover));
    return animate(() => (cover ? table.cover() : table.uncover()));
  },
  // The round ended: who lost, then who won (that answer is the confirm), so a mis-tap never costs a die.
  roundover: () => {
    if (!tbl || isOver(tbl) || ui.busy || table.busy) return;
    ui.ending = true; ui.loser = null; playTap(); update();
    app.querySelector('.who-won')?.scrollIntoView({ block: 'nearest' });
  },
  lost: (el) => {
    ui.loser = Number(el.dataset.seat); playTap(); update();
    app.querySelector('.who-won')?.scrollIntoView({ block: 'nearest' });
  },
  cancelwon: () => {
    clearConfirm(); ui.pick = null; playTap(); update(); renderMenu();
  },
  // The end of a round: data-loser lost a die to data-won.
  won: (el) => {
    const loser = Number(el.dataset.loser), w = Number(el.dataset.won);
    if (loser === 0 && (ui.busy || table.busy)) return; // your own dice are still moving
    clearConfirm(); ui.pick = null;
    if (tbl && w >= 0) setTable(endRound(tbl, loser, w));
    if (loser !== 0) { playTap(); buzz(20); update(); renderMenu(); callRound(); return; }
    if (isOut(game)) { update(); renderMenu(); callRound(); return; }
    setGame(loseChallenge(game));
    playLose(); buzz([40, 60, 40]);
    renderMenu();
    return animate(async () => {
      await table.loseDie();
      table.sync(game.values, { covered: game.covered });
    }).then(() => { renderMenu(); callRound(); });
  },
  opentable: () => { if (!tbl) return; clearConfirm(); ui.view = 'table'; ui.pick = null; playTap(); renderMenu(); },
  closetable: () => { ui.view = 'dice'; ui.pick = null; playTap(); update(); renderMenu(); },
  pickseat: (el) => {
    const i = Number(el.dataset.seat);
    if (!tbl || isOver(tbl) || !(counts(tbl)[i] > 0)) return;
    ui.pick = ui.pick === i ? null : i; playTap(); renderMenu();
  },
  undoround: () => {
    if (!tbl?.lost.length) return;
    const last = tbl.lost[tbl.lost.length - 1];
    if (last === 0 && (ui.busy || table.busy)) return;
    setTable(undoRound(tbl));
    if (last === 0) {
      setGame(undoLoseChallenge(game));
      table.sync(game.values, { covered: game.covered });
    }
    ui.pick = null; playTap(); update(); renderMenu();
  },
  // Not while your dice are moving: starting over then would leave the game stuck as busy.
  playagain: () => { if (!ui.busy && !table.busy) actions.newgame(); },
  togglenames: (el) => toggleRow(el, 'namesOpen'),
  togglejoker: (el) => toggleRow(el, 'jokerOpen'),
  joker: (el) => { setGame(setJoker(game, Number(el.dataset.v))); table.setJoker(game.joker); playTap(); update(); },
  toggleedit: (el) => { ui.editOpen = !el.parentElement.open; el.closest('.tview').classList.toggle('editing', ui.editOpen); },
  first: (el) => {
    const i = Number(el.dataset.first);
    if (game.started) { if (!tbl || tbl.lost.length) return; setTable(setFirst(tbl, i)); }
    settings.first = i; saveSettings(); playTap(); update(); renderMenu();
  },
  pplus: () => setPlayers(1),
  pminus: () => setPlayers(-1),
  menu: () => { ui.menu = true; ui.stickers = false; renderMenu(); },
  closemenu: () => { ui.menu = false; ui.stickers = false; ui.backgroundNote = ''; renderMenu(); },
  stickers: () => { ui.stickers = true; ui.sticker = null; ui.stickerNote = ''; playTap(); renderMenu(); },
  closestickers: () => { ui.stickers = false; playTap(); renderMenu(); layer.querySelector('[data-action=stickers]')?.focus({ preventScroll: true }); },
  uprightstickers: () => { playTap(); setStickers({ ...stickers, upright: !stickers.upright }); },
  emojisticker: (el) => { playTap(); emojiPicker.open(el, (emoji) => addSticker(Promise.resolve().then(() => emojiPicture(emoji)))); },
  photosticker: () => pickStickerPhoto(),
  smallersticker: () => changeSticker((s) => ({ size: s.size - SIZE.step })),
  biggersticker: () => changeSticker((s) => ({ size: s.size + SIZE.step })),
  turnsticker: () => changeSticker((s) => ({ turn: s.turn + TURN })),
  removesticker: () => {
    const i = ui.sticker;
    if (!stickers.list[i]) return;
    ui.sticker = null; ui.stickerNote = ''; playTap();
    setStickers({ ...stickers, list: stickers.list.filter((_, k) => k !== i) });
    layer.querySelector('[data-sticker]')?.focus({ preventScroll: true });
  },
  dicecolor: (el) => {
    settings.diceColor = el.dataset.v; saveSettings(); applyColors();
    table.setColors({ dice: settings.diceColor }); playTap(); update(); renderMenu();
  },
  cupcolor: (el) => {
    settings.cupColor = el.dataset.v; saveSettings();
    table.setColors({ cup: settings.cupColor }); playTap(); renderMenu();
  },
  background: (el) => { playTap(); setBackground(el.dataset.v || null); },
  // Space or Nature: start with its first picture.
  backgroundkind: (el) => {
    playTap();
    if (backgroundKind(background) !== el.dataset.v) setBackground(Object.keys(PICTURES[el.dataset.v])[0]);
  },
  backgroundphoto: () => pickBackgroundPhoto(),
  shake: (el) => {
    const v = el.dataset.v;
    const apply = () => { ui.shakeBlocked = false; settings.shake = v; saveSettings(); shaker.setLevel(v); playTap(); update(); renderMenu(); };
    // iPhones ask permission before a page can feel the phone move.
    if (v !== 'off' && typeof DeviceMotionEvent?.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then((r) => { if (r === 'granted') apply(); else shakeRefused(); }).catch(shakeRefused);
      return;
    }
    apply();
  },
  textsize: (el) => { settings.textSize = el.dataset.v; saveSettings(); applyTextSize(); playTap(); table.layout(); renderMenu(); },
  autocover: () => { settings.autoCover = !settings.autoCover; saveSettings(); playTap(); renderMenu(); },
  mute: () => { settings.muted = !settings.muted; setMuted(settings.muted); saveSettings(); playTap(); renderMenu(); },
  calm: () => { settings.calm = !settings.calm; saveSettings(); applyMotion(); playTap(); renderMenu(); },
  // New game always asks first, so a stray tap never wipes a game.
  asknew: () => { if (!game.started || ui.busy || table.busy) return; clearConfirm(); ui.askNew = true; ui.menu = false; playTap(); renderMenu(); },
  cancelnew: () => { ui.askNew = false; playTap(); renderMenu(); },
  confirmnew: () => actions.newgame(),
  // An accidental roll: the one way to roll twice in a round. It always asks, and says it's only for mistakes.
  askunlock: () => {
    if (!rollLocked() || isOut(game) || ui.busy || table.busy || overlayOpen()) return;
    clearConfirm(); ui.askUnlock = true; playTap(); renderMenu();
  },
  cancelunlock: () => { ui.askUnlock = false; playTap(); renderMenu(); },
  confirmunlock: () => {
    ui.askUnlock = false;
    setTable(unlockRoll(tbl)); ui.unlocked = round(tbl);
    playTap(); update(); renderMenu();
    app.querySelector('[data-action=roll]')?.focus({ preventScroll: true });
  },
  newgame: () => {
    clearConfirm(); endCall?.(); stopConfetti();
    ui.menu = false; ui.askNew = false; ui.view = 'dice'; ui.pick = null;
    setGame(newGame(game));
    setTable(null); ui.editOpen = false;
    table.setMaxDice(game.maxDice);
    table.sync(game.values, { covered: false });
    playTap();
    render();
  },
};

// The folded rows under Start game.
function toggleRow(el, key) {
  const row = el.parentElement;
  ui[key] = !row.open;
  if (ui[key]) requestAnimationFrame(() => row.scrollIntoView({ block: 'nearest', behavior: settings.calm ? 'auto' : 'smooth' }));
}

function rememberCount() {
  settings.maxDice = game.maxDice; saveSettings();
  table.setMaxDice(game.maxDice);
}

// Players can change before the game, and on the table until the first die is lost.
function setPlayers(step) {
  const now = game.started ? tbl?.players : settings.players;
  if (!now || (game.started && tbl.lost.length)) return;
  settings.players = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, now + step));
  if (settings.first >= settings.players) settings.first = 0;
  saveSettings(); playTap();
  if (game.started) setTable(setTablePlayers(tbl, settings.players, settings.names));
  update(); renderMenu();
}

// iPhones remember a "no" until the game is closed, so say how to change it.
const SHAKE_BLOCKED = "Your phone isn't sharing its motion. Close the game, open it again and choose Allow.";
function shakeRefused() { ui.shakeBlocked = true; update(); renderMenu(); }

function clearConfirm() { ui.ending = false; ui.loser = null; }

function act(name, arg) { return actions[name]?.(arg); }

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !(app.contains(el) || layer.contains(el)) || el.disabled) return;
  if (ui.shaking) return; // the dice are in the cup: nothing else happens until they pour out
  act(el.dataset.action, el);
});
// Hold to peek: the dice show only while the button is held, by finger, mouse, Space or Enter.
// Only the hint is redrawn, because replacing the button would lose the press.
function showPeek(on) {
  if (ui.peeking === on) return;
  ui.peeking = on; if (on) playTap();
  document.getElementById('hint').textContent = hint();
}
function buttonPeek(on) {
  if (on && (!game.covered || ui.busy || table.busy || overlayOpen())) return;
  if (!on && !ui.peeking) return;
  table.peek(on); showPeek(on);
}
document.addEventListener('pointerdown', (e) => { if (e.target.closest?.('[data-peek]:not(:disabled)')) buttonPeek(true); });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => buttonPeek(false));
document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[data-peek]')) e.preventDefault(); });
document.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('[data-peek]')) { e.preventDefault(); if (!e.repeat) buttonPeek(true); }
});
document.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') buttonPeek(false); });
// Leaving the app or window drops the cup, so nobody sees your dice.
window.addEventListener('blur', () => { table?.endPeek(); buttonPeek(false); });

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || emojiPicker.dialog.open) return; // the picker closes itself
  if (ui.ending && !overlayOpen()) { act('cancelwon'); return; }
  if (ui.askNew) act('cancelnew');
  else if (ui.askUnlock) act('cancelunlock');
  else if (ui.stickers) act('closestickers');
  else if (ui.menu) act('closemenu');
  else if (ui.view === 'table') act('closetable');
});
// ================================================================== drag names to rearrange
// Before the game and on the table. The other rows make room and the circle follows as you drag;
// letting go saves the new order.
function moveSeat(from, to) {
  const names = Array.from({ length: MAX_PLAYERS }, (_, i) => settings.names[i] ?? '');
  names.splice(to, 0, names.splice(from, 1)[0]);
  settings.names = names;
  settings.first = seatAfterMove(settings.first, from, to);
  saveSettings();
  if (game.started && tbl) setTable(movePlayer(tbl, from, to));
  if (ui.pick !== null) ui.pick = seatAfterMove(ui.pick, from, to);
  if (ui.loser !== null) ui.loser = seatAfterMove(ui.loser, from, to);
  update(); renderMenu();
}

let drag = null;

function startDrag(e, grip) {
  const list = grip.closest('.names');
  const rows = [...list.children];
  const from = Number(grip.dataset.grip);
  const box = (r) => r.getBoundingClientRect();
  let scroller = list.parentElement;
  while (scroller !== document.body && !(scroller.scrollHeight > scroller.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
  if (scroller === document.body) scroller = document.scrollingElement;
  drag = {
    id: e.pointerId, list, rows, from, to: from, scroller, y: e.clientY, startY: e.clientY, startScroll: scroller.scrollTop,
    pitch: rows.length > 1 ? box(rows[1]).top - box(rows[0]).top : box(rows[0]).height,
    ring: layer.querySelector('.ring') ?? app.querySelector('.start'), // what stays put above the list
    typed: rows.map((r) => r.querySelector('input').value.trim()),
  };
  grip.setPointerCapture?.(e.pointerId);
  document.activeElement?.blur?.(); // put the keyboard away
  list.classList.add('dragging');
  rows[from - 1].classList.add('held');
  playTap(); buzz(10);
  drag.frame = requestAnimationFrame(dragFrame);
}

function dragFrame() {
  const d = drag;
  if (!d) return;
  // Near the top or bottom edge the list scrolls by itself. On a phone the circle is the top edge.
  const page = d.scroller === document.scrollingElement;
  const view = page ? { top: 0, bottom: innerHeight } : d.scroller.getBoundingClientRect();
  const ring = d.ring?.getBoundingClientRect();
  const list = d.list.getBoundingClientRect();
  const top = ring && ring.left < list.right && ring.right > list.left ? Math.max(view.top, ring.bottom) : view.top;
  const last = d.rows.length;
  if (d.y < top + 36 && d.to > 1) d.scroller.scrollTop -= 7;
  else if (d.y > Math.min(view.bottom, innerHeight) - 36 && d.to < last) d.scroller.scrollTop += 7;
  const lo = (1 - d.from) * d.pitch; const hi = (last - d.from) * d.pitch;
  const dy = Math.max(lo, Math.min(hi, d.y - d.startY + d.scroller.scrollTop - d.startScroll));
  d.rows[d.from - 1].style.transform = `translateY(${dy}px)`;
  const to = d.from + Math.round(dy / d.pitch);
  if (to !== d.to) { d.to = to; previewOrder(d); playTap(); buzz(5); }
  d.frame = requestAnimationFrame(dragFrame);
}

// Show the order you'd get by letting go now: the rows, their labels and the circle.
function previewOrder(d) {
  const n = d.rows.length + 1;
  d.rows.forEach((row, k) => {
    const i = k + 1; const at = seatAfterMove(i, d.from, d.to);
    if (i !== d.from) row.style.transform = `translateY(${(at - i) * d.pitch}px)`;
    row.querySelector('span').textContent = seatPlace(at, n);
    row.querySelector('input').placeholder = `Player ${at + 1}`;
    const seat = d.ring?.querySelector(`.seat[data-seat="${i}"]`);
    if (!seat) return;
    Object.assign(seat.style, seatSpot(at, n));
    setWho(seat, d.typed[k] || `Player ${at + 1}`);
  });
}

function endDrag(keep) {
  const d = drag;
  if (!d) return;
  drag = null;
  cancelAnimationFrame(d.frame);
  if (keep && d.to !== d.from) { moveSeat(d.from, d.to); return; }
  update(); renderMenu();
}

document.addEventListener('pointerdown', (e) => {
  const grip = e.target.closest?.('[data-grip]');
  if (!grip || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  startDrag(e, grip);
});
document.addEventListener('pointermove', (e) => { if (drag?.id === e.pointerId) drag.y = e.clientY; });
document.addEventListener('pointerup', (e) => { if (drag?.id === e.pointerId) { drag.y = e.clientY; endDrag(true); } });
document.addEventListener('pointercancel', (e) => { if (drag?.id === e.pointerId) endDrag(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drag) { e.stopImmediatePropagation(); endDrag(false); return; }
  const grip = e.target.closest?.('[data-grip]');
  const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!grip || !step || drag) return;
  e.preventDefault();
  const from = Number(grip.dataset.grip); const to = from + step;
  const root = layer.contains(grip) ? layer : app;
  if (!root.querySelector(`[data-grip="${to}"]`)) return;
  moveSeat(from, to); playTap();
  root.querySelector(`[data-grip="${to}"]`)?.focus();
}, true);

// ================================================================== the table's background
// The felts, then Mine, Space and Nature, then the pictures of whichever is picked.
function backgroundChoices() {
  const kind = backgroundKind(background);
  const choice = (v, label) => `<button role="radio" aria-checked="${(background ?? '') === v}" aria-label="${label}" title="${label}" data-action="background" data-v="${v}"><span class="swatch-table" style='background:${backgroundCSS(v)}'></span></button>`;
  const source = (k, label, action) => `<button aria-pressed="${kind === k}" data-action="${action}" data-v="${k}">${label}</button>`;
  return `
      <div class="row-btn colors">
        <span>🟢 Table background</span>
        <span class="swatches" role="radiogroup" aria-label="Table felt">${choice('', 'Classic green')}${Object.entries(FELTS).map(([v, f]) => choice(v, `${f.name} felt`)).join('')}</span>
        <span class="bg-sources" role="group" aria-label="Table picture">${source('mine', '🖼️ My photo', 'backgroundphoto')}${source('space', '🚀 Space', 'backgroundkind')}${source('nature', '🌿 Nature', 'backgroundkind')}</span>
        ${PICTURES[kind] ? `<span class="swatches pictures" role="radiogroup" aria-label="Choose a picture">${Object.entries(PICTURES[kind]).map(([v, label]) => choice(v, label)).join('')}</span>` : ''}
        ${kind === 'mine' ? '<span class="my-photo" role="img" aria-label="Your photo on the table"></span>' : ''}
        <small role="status">${ui.backgroundNote ?? ''}</small>
      </div>`;
}

// Save first: if the phone has no room, the table stays as it was.
function setBackground(next) {
  ui.backgroundNote = '';
  try { next ? localStorage.setItem(BACKGROUND_KEY, JSON.stringify(next)) : localStorage.removeItem(BACKGROUND_KEY); } catch {
    ui.backgroundNote = "There's no room to save that on this device.";
    renderMenu();
    return;
  }
  background = next;
  table.setColors({ background });
  renderMenu();
}

// ================================================================== stickers on the cup
const uprightSwitch = () => `
      <button class="row-btn" data-action="uprightstickers" role="switch" aria-checked="${stickers.upright}">
        <span>🙃 Keep stickers right side up<small>${stickers.upright ? 'They stay right side up when the cup covers your dice.' : 'They turn upside down with the cup.'}</small></span>${sw(stickers.upright)}
      </button>`;

function stickerSheet() {
  const s = stickers.list[ui.sticker];
  const full = stickers.list.length >= MAX_STICKERS;
  return `
    <div class="scrim" data-action="closemenu"></div>
    <div class="sheet stickers" role="dialog" aria-modal="true" aria-label="Cup stickers" tabindex="-1">
      <div class="grabber"></div>
      <div class="sheet-top">
        <button class="back" data-action="closestickers" aria-label="Back to Settings">‹</button>
        <h2>Cup stickers</h2>
      </div>
      <div class="sticker-stage${stickers.list.length ? ' has' : ''}">
        <figure class="sticker-cup">${cupHTML('up', settings.cupColor, stickers)}<figcaption>${stickers.list.length ? 'Drag to move' : 'Your cup'}</figcaption></figure>
        <figure class="sticker-down" aria-hidden="true">${cupHTML('down', settings.cupColor, stickers)}<figcaption>Over your dice</figcaption></figure>
      </div>
      ${stickers.list.length ? `<div class="sticker-tools" role="group" aria-label="Change the picked sticker">
        <button data-action="smallersticker" ${s && s.size > SIZE.min ? '' : 'disabled'}>Smaller</button>
        <button data-action="biggersticker" ${s && s.size < SIZE.max ? '' : 'disabled'}>Bigger</button>
        <button data-action="turnsticker" ${s ? '' : 'disabled'}>Turn</button>
        <button class="remove" data-action="removesticker" ${s ? '' : 'disabled'}>Remove</button>
      </div>` : ''}
      <p class="note sticker-note" role="status">${ui.stickerNote || (full ? `That's all ${MAX_STICKERS}. Remove one to add another.` : '')}</p>
      ${full ? '' : `
      <div class="sticker-add">
        <button class="emoji-btn" data-action="emojisticker" aria-haspopup="dialog">😀 Emoji</button>
        <button class="photo-btn" data-action="photosticker">🖼️ Photo</button>
        <span class="sticker-slot"></span>
      </div>
      ${CAN_PASTE ? '<p class="note left">You can also paste an emoji or sticker, or drop a picture.</p>' : ''}`}
      ${stickers.list.length ? uprightSwitch() : ''}
      <div class="sheet-foot"><button class="cta" data-action="closemenu">Done</button></div>
    </div>`;
}

// A phone has no way to paste without a text box, so don't suggest it there.
const CAN_PASTE = matchMedia('(any-pointer: fine)').matches;

// Save first: if the phone has no room, the cup stays as it was.
function setStickers(next) {
  try { localStorage.setItem(STICKERS_KEY, JSON.stringify(next)); } catch {
    ui.stickerNote = "There's no room to save that on this device.";
    renderMenu();
    return false;
  }
  stickers = next;
  table.setColors({ stickers });
  renderMenu();
  return true;
}

function changeSticker(change) {
  const s = stickers.list[ui.sticker];
  if (!s) return;
  playTap(); ui.stickerNote = '';
  setStickers({ ...stickers, list: stickers.list.map((o, i) => (i === ui.sticker ? cleanSticker({ ...o, ...change(o) }) : o)) });
}

// making: a picture on its way (see stickers.js), or null if there was nothing to use.
async function addSticker(making, sorry = "That picture couldn't be used. Try another one.") {
  if (ui.addingSticker) return;
  ui.addingSticker = true;
  let src = null;
  try { src = await making; } catch { /* sorry, below */ }
  ui.addingSticker = false;
  if (!ui.stickers) return; // closed while the picture loaded
  const n = stickers.list.length;
  // Each new one lands a little off the last, so it never hides it.
  const s = n < MAX_STICKERS ? cleanSticker({ src, x: [0, -0.4, 0.4, -0.35, 0.35][n], y: [0.55, 0.4, 0.4, 0.75, 0.75][n], size: n ? SIZE.start - 20 : SIZE.start }) : null;
  if (!s) { ui.stickerNote = sorry; renderMenu(); return; }
  const picked = ui.sticker;
  ui.sticker = n; ui.stickerNote = '';
  if (setStickers({ ...stickers, list: [...stickers.list, s] })) {
    playTap(); buzz(10);
    layer.querySelector('.sticker-stage')?.scrollIntoView({ block: 'nearest' });
  } else { ui.sticker = picked; renderMenu(); }
}

const emojiPicker = new EmojiPicker();

// Photos come from the phone's own picker. It lives outside the sheet so a redraw can't lose the answer.
// Returns what opens the picker.
function photoPicker(use) {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
  document.body.append(input);
  input.addEventListener('change', () => { if (input.files[0]) use(input.files[0]); });
  return () => { input.value = ''; input.click(); };
}
const pickStickerPhoto = photoPicker((file) => addSticker(filePicture(file)));
const pickBackgroundPhoto = photoPicker(async (file) => {
  const src = await backgroundPhoto(file).catch(() => null);
  if (src) { setBackground(src); return; }
  ui.backgroundNote = "That picture couldn't be used. Try another one.";
  renderMenu();
});

// No web page may open the sticker drawer itself, only the keyboard it lives in, so say where to tap next.
const stickerHelp = () => (matchMedia('(pointer: coarse)').matches
  ? 'On the keyboard, tap 😀 and then your stickers.'
  : /Mac/.test(navigator.platform)
    ? 'Press Control-Command-Space, then pick a sticker.'
    : 'Paste a sticker, or drop a picture on the cup.');

// Stickers looks like a button but is a typing box, because the phone's own sticker picker is part
// of its keyboard (copied from Rattle). It lives in its own little frame, so shaking an iPhone to
// roll never brings up "Undo Typing". A sticker arrives as a picture, an emoji as text. Safari
// doesn't always send an input event for a sticker, so watch the box itself.
function mountStickerBox() {
  const slot = layer.querySelector('.sticker-slot');
  if (!slot) return;
  const frame = document.createElement('iframe');
  frame.className = 'sticker-frame';
  frame.title = 'Stickers';
  const font = getComputedStyle(document.body).fontFamily.replace(/"/g, "'");
  const textPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
  frame.srcdoc = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
    html,body{margin:0;background:transparent;overflow:hidden}
    div{box-sizing:border-box;height:54px;display:grid;place-items:center;overflow:hidden;white-space:nowrap;cursor:pointer;caret-color:transparent;
      font-family:${font};font-size:16px;font-weight:800;color:#26223f;background:#fff;border-radius:14px;border:1.5px solid #ebe3d0}
    div:empty::before{content:'✨ Stickers';font-size:clamp(13px,15.5vw,${textPx}px);pointer-events:none}
    div:focus{outline:none;border:3px solid #26223f}
    img{max-height:40px}
  </style></head><body><div contenteditable="true" role="textbox" aria-label="Stickers. Add one from the keyboard" autocorrect="off" spellcheck="false"></div></body></html>`;
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    const box = doc?.querySelector('div');
    if (!box) return;
    let composing = false;
    const take = () => {
      if (composing || !box.childNodes.length) return;
      const img = box.querySelector('img');
      const src = img?.getAttribute('src') ?? '';
      if (img && !src) return; // still arriving
      const typed = box.textContent.trim();
      const emoji = firstEmoji(typed);
      // Only pictures already on this device, never one from the web.
      const making = /^(blob:|data:image\/)/.test(src) ? picturePicture(src) : emoji ? Promise.resolve(emojiPicture(emoji)) : null;
      box.textContent = '';
      if (making) { box.blur(); addSticker(making); } else if (src || typed) sayStickerNote(stickerHelp());
    };
    new frame.contentWindow.MutationObserver(take).observe(box, { childList: true, characterData: true, subtree: true, attributeFilter: ['src'] });
    box.addEventListener('compositionstart', () => { composing = true; });
    box.addEventListener('compositionend', () => { composing = false; take(); });
    box.addEventListener('focus', () => { playTap(); sayStickerNote(stickerHelp()); });
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape') act('closestickers'); }); // keys in here don't reach the page
    listenForPastes(doc);
  });
  slot.replaceWith(frame);
}

// Only the words change, preserving the active control.
function sayStickerNote(text) {
  ui.stickerNote = text;
  const note = layer.querySelector('.sticker-note');
  if (note) note.textContent = text;
}

// Pasting or dropping a picture or an emoji. Nothing is ever fetched from the web.
function takeTransfer(e, data) {
  if (!layer.querySelector('.sheet.stickers') || e.target.closest?.('.emoji-picker')) return;
  e.preventDefault();
  if (stickers.list.length >= MAX_STICKERS) return;
  const file = [...(data?.files ?? [])].find((f) => f.type.startsWith('image/'));
  const emoji = firstEmoji(data?.getData('text/plain') ?? '');
  if (file) addSticker(filePicture(file));
  else if (emoji) addSticker(Promise.resolve(emojiPicture(emoji)));
  else sayStickerNote('Only an emoji or a picture can go on your cup.');
}
function listenForPastes(doc) {
  doc.addEventListener('paste', (e) => takeTransfer(e, e.clipboardData));
  doc.addEventListener('dragover', (e) => { if (layer.querySelector('.sheet.stickers')) e.preventDefault(); });
  doc.addEventListener('drop', (e) => takeTransfer(e, e.dataTransfer));
}
listenForPastes(document);

// Drag a sticker around the upright cup. Both cups follow; letting go saves.
let moving = null;
const cupPoint = (e) => {
  const svg = layer.querySelector('.sticker-cup svg');
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
};
// The dashed ring around a sticker, which is also where you can grab it.
const ringPath = (s) => `M${stickerRing(s, 'up', stickers.upright, Math.max(24, s.size / 2 + 3)).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} Z`;
// Mid-drag: at most once a frame, however fast the moves come in.
function showMoving() {
  if (!moving || moving.frame) return;
  moving.frame = requestAnimationFrame(() => {
    if (!moving) return;
    moving.frame = 0;
    const { i, s } = moving;
    layer.querySelector(`.sticker-cup [data-sticker="${i}"] .hit`)?.setAttribute('d', ringPath(s));
    paintCup(layer, { ...stickers, list: stickers.list.map((o, k) => (k === i ? s : o)) }, true);
  });
}
function pickSticker(i) {
  ui.sticker = i; ui.stickerNote = ''; renderMenu();
}
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('.sticker-cup [data-sticker]');
  if (!el || moving || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  const i = Number(el.dataset.sticker);
  // Mark it without redrawing: replacing what's under your finger would end the drag.
  ui.sticker = i; ui.stickerNote = '';
  layer.querySelectorAll('.sticker-cup [data-sticker]').forEach((g, k) => g.setAttribute('aria-pressed', k === i));
  const at = cupPoint(e); const on = placeSticker(stickers.list[i], 'up'); const mid = toDrawing('up', on.d, on.a);
  moving = { id: e.pointerId, i, dx: mid.x - at.x, dy: mid.y - at.y, s: stickers.list[i] };
  playTap();
});
document.addEventListener('pointermove', (e) => {
  if (moving?.id !== e.pointerId) return;
  const at = cupPoint(e);
  moving.s = { ...moving.s, ...stickerAt(at.x + moving.dx, at.y + moving.dy) };
  showMoving();
});
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, (e) => {
  if (moving?.id !== e.pointerId) return;
  const { i, s } = moving;
  moving = null;
  if (ev === 'pointerup') setStickers({ ...stickers, list: stickers.list.map((o, k) => (k === i ? s : o)) });
  else renderMenu();
});
// Without dragging: Tab to a sticker, move it with the arrow keys, Delete takes it off.
document.addEventListener('keydown', (e) => {
  const el = e.target.closest?.('.sticker-cup [data-sticker]');
  if (!el) return;
  const step = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key];
  if (step) { e.preventDefault(); ui.sticker = Number(el.dataset.sticker); changeSticker((s) => ({ x: s.x + step[0], y: s.y + step[1] })); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickSticker(Number(el.dataset.sticker)); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); ui.sticker = Number(el.dataset.sticker); act('removesticker'); }
});

// Names typed before the game (seat 0 is you, seat 1 is on your left, going clockwise). Saved as you type.
document.addEventListener('input', (e) => {
  const seat = Number(e.target?.dataset?.seat);
  if (!Number.isInteger(seat)) return;
  const v = e.target.value.slice(0, MAX_NAME);
  settings.names[seat] = v;
  saveSettings();
  for (const chip of document.querySelectorAll(`[data-first="${seat}"]`)) chip.textContent = v.trim() || (seat === 0 ? 'Me' : `Player ${seat + 1}`);
  const line = app.querySelector('[data-action=togglenames] small');
  if (line) line.innerHTML = namesLine();
  if (game.started && tbl && seat < tbl.players) {
    // Rename on the table too, without redrawing the form you're typing in.
    setTable({ ...tbl, names: tbl.names.map((n, i) => (i === seat ? v.replace(/\s+/g, ' ').trim() : n)) });
    const spot = layer.querySelector(`.seat[data-seat="${seat}"]`);
    if (spot) setWho(spot, seatName(tbl, seat));
    const starts = layer.querySelector('.t-hint b');
    if (starts && starter(tbl) === seat) starts.innerHTML = startsText(seat);
  }
});

render();

// ================================================================== shake to roll
// Shake the phone like the cup, or hold the Roll button: it rattles for as long as you keep going,
// then pours when you stop. Do both and it pours when both have stopped.
const shaker = new ShakeDetector(settings.shake);
const rollHold = new RollHold();
const canShake = () => game.started && !isOut(game) && !overlayOpen() && !ui.busy && !table.busy && !rollLocked();

window.addEventListener('devicemotion', (e) => {
  if (settings.shake === 'off' || (!ui.shaking && !canShake())) return;
  const force = motionForce(e);
  const ev = shaker.feed(force, performance.now());
  if (ev === 'start' && !ui.shaking) startShake();
  else if (ev) table.rattle(force / 40);
});

setInterval(() => {
  const t = performance.now();
  if (rollHold.tick(t)) startShake(true);
  shaker.tick(t);
  if (ui.shaking && !shaker.active && !rollHold.shaking(t)) finishShake();
}, 40);

function startShake(holding = false) {
  if (!canShake()) { shaker.reset(); rollHold.reset(); return; }
  if (holding) shaker.reset(); else rollHold.reset();
  endCall?.();
  clearConfirm();
  setGame(roll(game));
  if (tbl) setTable(markRolled(tbl));
  ui.shaking = true; ui.busy = true;
  buzz(15);
  update();
  if (holding) app.querySelector('[data-action=roll]')?.classList.add('held'); // stays pressed in
  table.beginShake({ steady: holding });
}

function finishShake() {
  ui.shaking = false;
  rollHold.reset();
  const power = shaker.peak ? shaker.power() : 1; // no peak: the phone itself was never shaken
  animate(async () => {
    await table.endShake(game.values, power);
    if (settings.autoCover) { await table.cover(); setGame(setCovered(game, true)); }
  });
}

// Hold Roll to keep shaking, by finger, mouse, Space or Enter. A quick tap is left to the button's
// own click, which rolls the usual way.
const ROLL_BTN = '[data-action=roll]:not(:disabled)';
let holdBy = null; // the finger (or 'key') holding Roll, so another finger lifting doesn't pour
function pressRoll(by) {
  if (rollHold.pressed || !canShake()) return;
  holdBy = by; rollHold.press(performance.now());
}
function releaseRoll(by) {
  if (!rollHold.pressed || (by !== undefined && by !== holdBy)) return;
  rollHold.release();
  audioContext(); // iPhones only let sound start when a finger lifts
  if (ui.shaking) update();
}
document.addEventListener('pointerdown', (e) => { if (e.button === 0 && e.target.closest?.(ROLL_BTN)) pressRoll(e.pointerId); });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, (e) => releaseRoll(e.pointerId));
document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[data-action=roll]')) e.preventDefault(); });
document.addEventListener('keydown', (e) => {
  if ((e.key !== ' ' && e.key !== 'Enter') || !e.target.closest?.(ROLL_BTN)) return;
  e.preventDefault(); // or Enter would click right away
  if (!e.repeat) pressRoll('key');
});
document.addEventListener('keyup', (e) => {
  if ((e.key !== ' ' && e.key !== 'Enter') || holdBy !== 'key' || !rollHold.pressed) return;
  e.preventDefault();
  const tap = !rollHold.held;
  releaseRoll('key');
  if (tap) act('roll');
});
// Leaving the app or window lets go.
window.addEventListener('blur', () => releaseRoll());
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseRoll(); });

// iPhones forget the motion permission when Safari restarts: ask again on the first tap.
if (typeof DeviceMotionEvent?.requestPermission === 'function') {
  window.addEventListener('pointerdown', () => {
    if (settings.shake !== 'off') DeviceMotionEvent.requestPermission().then((r) => { if (r !== 'granted') shakeRefused(); }).catch(() => {});
  }, { once: true, capture: true });
}

// Offline support: once loaded, the game keeps working without internet.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
