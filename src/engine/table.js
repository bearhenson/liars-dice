// Liar's Dice: keeping track of the whole table. Pure logic: no DOM and no storage.
//
// Every phone keeps its own copy, by hand. The players sit in a circle: seat 0 is you,
// seat 1 is the person on your left, and the last seat is the person on your right, so the
// seats go clockwise, the way play goes. Everyone starts with the same number of dice.
//
// Every round ends with exactly one die lost, so the round number is always the dice lost
// plus one. The challenge is always between two players sitting next to each other (the
// bidder and the next player round, skipping anyone who is out). The loser starts the next
// round, or if that was their last die, the next player clockwise who still has dice.

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const DEFAULT_PLAYERS = 4;
export const MAX_NAME = 12;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const cleanName = (s) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME) : '');

// names: one per seat. Left blank, seat 0 (you) shows as "Me" and the others as "Player 2" and so on.
// first: the seat that starts round 1 (0 is you).
export function createTable({ players = DEFAULT_PLAYERS, dice = 5, names = [], first = 0 } = {}) {
  const n = clamp(Math.round(Number(players) || DEFAULT_PLAYERS), MIN_PLAYERS, MAX_PLAYERS);
  const f = Math.round(Number(first));
  return {
    first: f >= 0 && f < n ? f : 0,
    players: n,
    dice: clamp(Math.round(Number(dice) || 1), 1, 10),
    names: Array.from({ length: n }, (_, i) => cleanName(names[i])),
    lost: [], // the seat that lost each round, in order
    won: [], // the seat that won each round
    rolled: 0, // the round you last rolled in (one roll per round)
  };
}

export const seatName = (t, i) => t.names[i] || (i === 0 ? 'Me' : `Player ${i + 1}`);
export const total = (t) => t.players * t.dice;
export const inPlay = (t) => total(t) - t.lost.length;
export const round = (t) => t.lost.length + 1;
export const counts = (t) => Array.from({ length: t.players }, (_, i) => t.dice - t.lost.filter((s) => s === i).length);
export const playersLeft = (t) => counts(t).filter((c) => c > 0).length;
export const isOver = (t) => playersLeft(t) <= 1;
export const winner = (t) => (isOver(t) ? counts(t).findIndex((c) => c > 0) : -1);

// Who starts this round: the loser of the last one (if they're out, the next player clockwise),
// or in round 1 the player picked before the game.
export function starter(t) {
  if (isOver(t)) return -1;
  if (!t.lost.length) return t.first ?? 0;
  const loser = t.lost[t.lost.length - 1];
  return counts(t)[loser] > 0 ? loser : nextIn(t, loser, 1);
}

// Change who starts round 1. Only before the first die is lost.
export const setFirst = (t, seat) => (t.lost.length || !(seat >= 0 && seat < t.players) ? t : { ...t, first: seat });

// The next seat with dice going one way round (+1 clockwise, -1 the other way), skipping anyone out.
function nextIn(t, seat, dir) {
  const c = counts(t);
  for (let k = 1; k < t.players; k++) {
    const j = (((seat + dir * k) % t.players) + t.players) % t.players;
    if (c[j] > 0) return j;
  }
  return -1;
}

// Who the loser could have lost to: the nearest player still in on each side.
// Clockwise (to their left) first. With two players left it's one person.
export function opponents(t, seat) {
  if (isOver(t) || !(counts(t)[seat] > 0)) return [];
  return [...new Set([nextIn(t, seat, 1), nextIn(t, seat, -1)])].filter((j) => j >= 0 && j !== seat);
}

// The end of a round: the loser puts a die in. `won` is who they lost to.
export function endRound(t, loser, won) {
  if (!opponents(t, loser).includes(won)) return t;
  return { ...t, lost: [...t.lost, loser], won: [...t.won, won] };
}

// Take back the last round (a mis-tap). If you'd already rolled, you stay rolled for that round.
export function undoRound(t) {
  if (!t.lost.length) return t;
  const u = { ...t, lost: t.lost.slice(0, -1), won: t.won.slice(0, -1) };
  return { ...u, rolled: Math.min(t.rolled || 0, round(u)) };
}

// One roll per round: you can roll again only once the round has ended (someone lost a die).
export const canRoll = (t) => !isOver(t) && (t.rolled || 0) < round(t);
export const markRolled = (t) => ({ ...t, rolled: round(t) });
// The exception, for a roll made by accident: take back "I rolled" so you can roll again this round.
// The app asks first and says it's only for mistakes. Nothing changes if you haven't rolled.
export const unlockRoll = (t) => (isOver(t) || canRoll(t) ? t : { ...t, rolled: round(t) - 1 });

// Change how many are playing. Only before the first die is lost. A roll you already made still counts.
export function setPlayers(t, players, names = t.names) {
  if (t.lost.length) return t;
  const u = createTable({ players, dice: t.dice, names, first: t.first });
  return { ...u, rolled: t.rolled || 0 };
}

// Someone was in the wrong seat: move them, and everyone between shifts along by one. You stay put.
// Where the player in seat i sits afterwards.
export function seatAfterMove(i, from, to) {
  if (i === from) return to;
  if (from < i && i <= to) return i - 1;
  if (to <= i && i < from) return i + 1;
  return i;
}

// Players keep their own dice, their rounds and their turn to start when they move seats.
export function movePlayer(t, from, to) {
  const ok = (s) => Number.isInteger(s) && s >= 1 && s < t.players;
  if (!ok(from) || !ok(to) || from === to) return t;
  const at = (i) => seatAfterMove(i, from, to);
  const names = [];
  t.names.forEach((n, i) => { names[at(i)] = n; });
  return { ...t, names, first: at(t.first), lost: t.lost.map(at), won: t.won.map(at) };
}

// The same players and names, everyone back to full dice.
export const restart = (t, dice = t.dice) => createTable({ players: t.players, dice, names: t.names, first: t.first });

// A saved table from storage, checked so a damaged save can't break the app.
export function restoreTable(saved) {
  if (!saved || typeof saved !== 'object') return null;
  let t = createTable({ players: saved.players, dice: saved.dice, names: Array.isArray(saved.names) ? saved.names : [], first: saved.first });
  const lost = Array.isArray(saved.lost) ? saved.lost : [];
  const won = Array.isArray(saved.won) ? saved.won : [];
  for (let k = 0; k < lost.length; k++) {
    // Stop at the first round that doesn't make sense. The two needn't sit side by side now:
    // someone may have been moved to their right seat since.
    const c = counts(t);
    if (isOver(t) || lost[k] === won[k] || !(c[lost[k]] > 0) || !(c[won[k]] > 0)) break;
    t = { ...t, lost: [...t.lost, lost[k]], won: [...t.won, won[k]] };
  }
  const rolled = Math.round(Number(saved.rolled) || 0);
  return { ...t, rolled: Math.max(0, Math.min(rolled, round(t))) };
}
