import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createTable, seatName, total, inPlay, round, counts, playersLeft, isOver, winner, starter,
  opponents, endRound, undoRound, restart, restoreTable, canRoll, markRolled, unlockRoll, setFirst, setPlayers, movePlayer, MAX_PLAYERS,
} from '../src/engine/table.js';
import { createGame, startGame, loseChallenge, undoLoseChallenge } from '../src/engine/game.js';

test('a new table: everyone starts with the same dice, round 1, and you start unless someone else is picked', () => {
  const t = createTable({ players: 5, dice: 5 });
  assert.equal(total(t), 25);
  assert.equal(inPlay(t), 25);
  assert.equal(round(t), 1);
  assert.deepEqual(counts(t), [5, 5, 5, 5, 5]);
  assert.equal(starter(t), 0);
  assert.equal(isOver(t), false);
});

test('players stay between 2 and 10', () => {
  assert.equal(createTable({ players: 1 }).players, 2);
  assert.equal(createTable({ players: 40 }).players, MAX_PLAYERS);
});

test('names go clockwise from your left; blanks become Player N, and you are Me until you type your name', () => {
  const t = createTable({ players: 4, names: ['', '  Ana  ', '', 'A very long name indeed'] });
  assert.equal(seatName(t, 0), 'Me');
  const named = createTable({ players: 4, names: [' Scott ', 'Ana'] });
  assert.equal(seatName(named, 0), 'Scott');
  assert.equal(seatName(restoreTable(JSON.parse(JSON.stringify(named))), 0), 'Scott', 'kept in a save');
  assert.equal(seatName(movePlayer(named, 1, 3), 0), 'Scott', 'and when others move');
  assert.equal(seatName(t, 1), 'Ana');
  assert.equal(seatName(t, 2), 'Player 3');
  assert.equal(seatName(t, 3).length, 12);
});

test('each round takes exactly one die: round = dice lost + 1, and the loser starts next', () => {
  let t = createTable({ players: 4, dice: 3 });
  t = endRound(t, 2, 1);
  assert.equal(round(t), 2);
  assert.equal(inPlay(t), 11);
  assert.deepEqual(counts(t), [3, 3, 2, 3]);
  assert.equal(starter(t), 2);
  t = endRound(t, 0, 3);
  assert.equal(round(t), 3);
  assert.equal(starter(t), 0);
});

test('a loser who is out does not start: the next player clockwise who still has dice does', () => {
  let t = createTable({ players: 4, dice: 1 });
  t = endRound(t, 2, 1);
  assert.equal(starter(t), 3, 'clockwise from the loser, whoever won');
  t = endRound(t, 3, 1);
  assert.equal(starter(t), 0, 'round the circle, back to you');
  assert.equal(starter(undoRound(t)), 3, 'undo brings the last starter back');
  let u = endRound(createTable({ players: 4, dice: 1 }), 2, 1);
  u = endRound(u, 1, 0);
  assert.equal(starter(u), 3, 'skips the seat that was already out');
});

test('you can only lose to the player next to you on either side', () => {
  const t = createTable({ players: 5 });
  assert.deepEqual(opponents(t, 0), [1, 4], 'your left, then your right');
  assert.deepEqual(opponents(t, 2), [3, 1]);
  assert.equal(endRound(t, 2, 0), t, 'not next to each other: nothing changes');
  assert.equal(endRound(t, 2, 2), t, 'you cannot beat yourself');
});

test('players who are out are skipped when finding neighbours, and cannot lose again', () => {
  let t = createTable({ players: 4, dice: 1 });
  t = endRound(t, 1, 2); // seat 1 is out
  assert.deepEqual(opponents(t, 0), [2, 3]);
  assert.deepEqual(opponents(t, 1), []);
  assert.equal(endRound(t, 1, 0), t);
});

test('the last player with dice wins', () => {
  let t = createTable({ players: 3, dice: 1 });
  t = endRound(t, 1, 2);
  assert.deepEqual(opponents(t, 0), [2], 'two left: just one opponent');
  t = endRound(t, 0, 2);
  assert.equal(isOver(t), true);
  assert.equal(winner(t), 2);
  assert.equal(playersLeft(t), 1);
  assert.equal(starter(t), -1);
  assert.deepEqual(opponents(t, 2), []);
});

test('undo takes back the last round', () => {
  let t = createTable({ players: 3 });
  t = endRound(t, 1, 2);
  t = endRound(t, 2, 0);
  t = undoRound(t);
  assert.deepEqual(t.lost, [1]);
  assert.equal(starter(t), 1);
  assert.equal(undoRound(undoRound(t)).lost.length, 0);
});

test('a new game keeps the players and names, with full dice', () => {
  let t = createTable({ players: 3, dice: 4, names: ['', 'Ana', 'Ben'] });
  t = endRound(t, 1, 2);
  const r = restart(t, 5);
  assert.equal(r.lost.length, 0);
  assert.equal(r.dice, 5);
  assert.equal(seatName(r, 2), 'Ben');
});

test('saves come back, and a broken save is repaired', () => {
  let t = createTable({ players: 4, dice: 2, names: ['', 'Ana'] });
  t = endRound(t, 1, 0);
  t = endRound(t, 3, 2);
  assert.deepEqual(restoreTable(JSON.parse(JSON.stringify(t))), t);
  assert.equal(restoreTable(null), null);
  const broken = restoreTable({ players: 4, dice: 2, lost: [1, 1, 1, 1], won: [0, 0, 0, 0] });
  assert.deepEqual(broken.lost, [1, 1], 'stops when a player out of dice "loses" again');
  assert.equal(restoreTable({ players: 'x', lost: 'y' }).players, 4);
});

test('undoing your own lost die gives it back, but never more than you lost', () => {
  let g = startGame(createGame({ count: 3 }));
  g = loseChallenge(g);
  g = undoLoseChallenge(g);
  assert.equal(g.count, 3); assert.equal(g.lost, 0); assert.equal(g.values.length, 3);
  assert.equal(undoLoseChallenge(g).count, 3, 'nothing to undo');
  assert.equal(undoLoseChallenge(createGame({ count: 3 })).count, 3, 'not before the game');
});

test('one roll per round: no second roll until someone loses a die', () => {
  let t = createTable({ players: 3, dice: 2 });
  assert.equal(canRoll(t), true);
  t = markRolled(t);
  assert.equal(canRoll(t), false, 'already rolled this round');
  t = endRound(t, 1, 2);
  assert.equal(canRoll(t), true, 'the round ended, so roll again');
  t = markRolled(t);
  t = undoRound(t);
  assert.equal(canRoll(t), false, 'undo does not give you a free roll');
  assert.equal(restoreTable(JSON.parse(JSON.stringify(t))).rolled, t.rolled);
  assert.equal(restoreTable({ players: 3, dice: 2, rolled: 99 }).rolled, 1, 'a broken save is clamped');
  assert.equal(canRoll(restart(t)), true, 'a new game starts unrolled');
});

test('an accidental roll can be unlocked: one more roll this round, and nothing else changes', () => {
  let t = createTable({ players: 3, dice: 2 });
  assert.equal(unlockRoll(t), t, 'nothing to unlock before you roll');
  t = markRolled(endRound(t, 1, 2));
  const u = unlockRoll(t);
  assert.equal(canRoll(u), true, 'roll again in the same round');
  assert.deepEqual({ ...u, rolled: t.rolled }, t, 'the round, dice and starter stay the same');
  assert.equal(canRoll(restoreTable(JSON.parse(JSON.stringify(u)))), true, 'still unlocked after a reload');
  assert.equal(canRoll(markRolled(u)), false, 'the new roll locks again');
  assert.equal(canRoll(undoRound(u)), false, 'undoing the round before does not add a free roll');
  assert.equal(canRoll(endRound(u, 0, 1)), true, 'the next round starts as usual');
  const over = endRound(createTable({ players: 2, dice: 1 }), 1, 0);
  assert.equal(unlockRoll(over), over, 'not once the game is over');
});

test('no rolling once the game is over', () => {
  let t = createTable({ players: 2, dice: 1 });
  t = endRound(t, 1, 0);
  assert.equal(canRoll(t), false);
});

test('pick who starts round 1; after that the loser starts', () => {
  let t = createTable({ players: 4, first: 2 });
  assert.equal(starter(t), 2);
  t = setFirst(t, 3);
  assert.equal(starter(t), 3);
  assert.equal(setFirst(t, 9), t, 'no such seat');
  assert.equal(createTable({ players: 3, first: 7 }).first, 0, 'out of range falls back to you');
  t = endRound(t, 1, 0);
  assert.equal(starter(t), 1, 'the loser starts round 2');
  assert.equal(setFirst(t, 2), t, 'locked once a die is lost');
  t = undoRound(t);
  assert.equal(starter(t), 3, 'undo goes back to the first starter');
  assert.equal(restoreTable(JSON.parse(JSON.stringify(t))).first, 3);
  assert.equal(restart(t).first, 3, 'a new game keeps who you picked');
});

test('changing the number of players keeps your roll, and stops once a die is lost', () => {
  let t = markRolled(createTable({ players: 4, dice: 5, names: ['', 'Jo'], first: 3 }));
  t = setPlayers(t, 6);
  assert.equal(t.players, 6);
  assert.equal(t.names[1], 'Jo');
  assert.equal(t.first, 3);
  assert.equal(canRoll(t), false, 'no second roll in the same round');
  assert.equal(setPlayers(t, 3).first, 0, 'the starter left, so back to you');
  assert.equal(canRoll(setPlayers(createTable({ players: 4 }), 5)), true, 'not rolled yet');
  const lost = endRound(t, 0, 1);
  assert.equal(setPlayers(lost, 3), lost);
});

test('moving a player to another seat takes their name, dice, rounds and turn with them', () => {
  let t = createTable({ players: 5, dice: 3, names: ['', 'Jo', 'Chris', 'Sam', 'Alex'], first: 1 });
  t = markRolled(endRound(t, 1, 2)); // Jo lost to Chris
  const m = movePlayer(t, 1, 4);
  assert.deepEqual(m.names, ['', 'Chris', 'Sam', 'Alex', 'Jo']);
  assert.deepEqual(counts(m), [3, 3, 3, 3, 2]);
  assert.equal(seatName(m, starter(m)), 'Jo', 'Jo lost, so Jo still starts');
  assert.equal(canRoll(m), canRoll(t));
  assert.equal(m.first, 4);
  assert.deepEqual(movePlayer(m, 4, 1), t, 'and back again');
  assert.deepEqual(opponents(m, 4), [0, 3], 'neighbours follow the new seats');
  assert.equal(movePlayer(t, 0, 2), t, 'you stay where you are');
  assert.equal(movePlayer(t, 2, 5), t, 'no such seat');
  assert.equal(movePlayer(t, 2, 2), t);
});

test('a save survives players having moved apart since a round', () => {
  let t = createTable({ players: 5, dice: 3, names: ['', 'Jo', 'Chris', 'Sam', 'Alex'] });
  t = movePlayer(endRound(t, 1, 2), 1, 3); // Jo and Chris no longer sit side by side
  assert.deepEqual(restoreTable(JSON.parse(JSON.stringify(t))), t);
});
