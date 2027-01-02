// Liar's Dice: one player's own dice. Pure logic: no DOM, no storage, and no randomness
// except through the `rng` passed in, so it can be tested in Node.
//
// The dice count can go up or down freely before the game starts (up to the Max dice
// setting). Once the game starts it can only go down: one die each time you lose a challenge.

export const DEFAULT_DICE = 5;
export const MIN_MAX_DICE = 1;
export const MAX_MAX_DICE = 10;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// The number (1 to 6) that is wild for the whole game, or 0 for none.
const cleanWild = (n) => (Number.isInteger(n) && n >= 1 && n <= 6 ? n : 0);
const face = (rng) => 1 + Math.floor(rng() * 6);

export function createGame({ maxDice = DEFAULT_DICE, count = maxDice, wild = 0, rng = Math.random } = {}) {
  const max = clamp(Math.round(maxDice), MIN_MAX_DICE, MAX_MAX_DICE);
  const n = clamp(Math.round(count), 1, max);
  return {
    maxDice: max,
    started: false,
    count: n,
    values: Array.from({ length: n }, () => face(rng)),
    rolls: 0, // rolls since the game started
    covered: false,
    lost: 0, // dice lost to challenges
    wild: cleanWild(wild),
  };
}

export const canAdd = (g) => !g.started && g.count < g.maxDice;
export const canRemove = (g) => (g.started ? g.count > 0 : g.count > 1);
export const isOut = (g) => g.started && g.count === 0;

// Before the game starts: add a die (up to the max).
export function addDie(g, rng = Math.random) {
  if (!canAdd(g)) return g;
  return { ...g, count: g.count + 1, values: [...g.values, face(rng)] };
}

// Before the game starts: take a die away (at least one stays).
// After it starts, use loseChallenge instead.
export function removeDie(g) {
  if (g.started || g.count <= 1) return g;
  return { ...g, count: g.count - 1, values: g.values.slice(0, -1) };
}

// Change the Max dice setting. Only before the game starts; the count follows it down.
export function setMaxDice(g, maxDice) {
  if (g.started) return g;
  const max = clamp(Math.round(maxDice), MIN_MAX_DICE, MAX_MAX_DICE);
  const count = Math.min(g.count, max);
  return { ...g, maxDice: max, count, values: g.values.slice(0, count) };
}

// Pick the wild number, or 0 for none. Only before the game starts: it stays wild until the game is over.
export const setWild = (g, n) => (g.started ? g : { ...g, wild: cleanWild(n) });

export function startGame(g) {
  if (g.started) return g;
  return { ...g, started: true, rolls: 0, lost: 0 };
}

// Roll every die you still have. The cup comes off to roll.
export function roll(g, rng = Math.random) {
  if (g.count === 0) return g;
  return {
    ...g,
    values: Array.from({ length: g.count }, () => face(rng)),
    rolls: g.started ? g.rolls + 1 : g.rolls,
    covered: false,
  };
}

export function setCovered(g, covered) {
  if (g.count === 0) return { ...g, covered: false };
  return { ...g, covered: !!covered };
}

// You lost a challenge: put one die in. Which die goes doesn't matter, since you roll again
// for the next round, so the last one is removed.
export function loseChallenge(g) {
  if (!g.started || g.count === 0) return g;
  const count = g.count - 1;
  return { ...g, count, values: g.values.slice(0, count), lost: g.lost + 1, covered: count ? g.covered : false };
}

// Undo a lost challenge (a mis-tap on the table): the die comes back, never above where you started.
export function undoLoseChallenge(g, rng = Math.random) {
  if (!g.started || g.lost === 0) return g;
  return { ...g, count: g.count + 1, values: [...g.values, face(rng)], lost: g.lost - 1 };
}

// Back to the start, keeping the Max dice setting and the wild number. Everyone starts with the max.
export function newGame(g, rng = Math.random) {
  return createGame({ maxDice: g.maxDice, count: g.maxDice, wild: g.wild, rng });
}

// A saved game from storage, checked so a damaged save can't break the app. Version 1.13 saved `wild` as `joker`.
export function restore(saved, rng = Math.random) {
  if (!saved || typeof saved !== 'object') return null;
  const g = createGame({ maxDice: saved.maxDice, count: Math.max(1, saved.count ?? 1), wild: saved.wild ?? saved.joker, rng });
  const count = clamp(Math.round(saved.count ?? g.count), saved.started ? 0 : 1, g.maxDice);
  const values = Array.isArray(saved.values) ? saved.values : [];
  return {
    ...g,
    started: !!saved.started,
    count,
    values: Array.from({ length: count }, (_, i) => (Number.isInteger(values[i]) && values[i] >= 1 && values[i] <= 6 ? values[i] : face(rng))),
    rolls: Math.max(0, Number(saved.rolls) || 0),
    covered: count > 0 && !!saved.covered,
    lost: Math.max(0, Number(saved.lost) || 0),
  };
}
