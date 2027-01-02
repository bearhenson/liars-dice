import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame, addDie, removeDie, setMaxDice, startGame, roll, setCovered, loseChallenge, newGame, restore,
  canAdd, canRemove, isOut, MAX_MAX_DICE, setWild, undoLoseChallenge,
} from '../src/engine/game.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test('a new game starts with the max number of dice, 5 by default', () => {
  const g = createGame();
  assert.equal(g.count, 5);
  assert.equal(g.maxDice, 5);
  assert.equal(g.values.length, 5);
  assert.equal(g.started, false);
  assert.equal(createGame({ maxDice: 7 }).count, 7);
});

test('before the game starts the count goes up and down, between 1 and the max', () => {
  let g = createGame({ maxDice: 6, count: 5 });
  g = addDie(g); assert.equal(g.count, 6); assert.equal(g.values.length, 6);
  assert.equal(canAdd(g), false);
  assert.equal(addDie(g).count, 6, 'never above the max');
  for (let i = 0; i < 10; i++) g = removeDie(g);
  assert.equal(g.count, 1, 'at least one die before the game');
  assert.equal(canRemove(g), false);
});

test('after the game starts the count can never go up', () => {
  let g = startGame(createGame({ maxDice: 6, count: 4 }));
  assert.equal(canAdd(g), false);
  assert.equal(addDie(g).count, 4);
  assert.equal(removeDie(g).count, 4, 'plain remove is for setup only');
  assert.equal(setMaxDice(g, 10).maxDice, 6, 'max is locked during a game');
});

test('losing a challenge takes away one die, down to zero, and then you are out', () => {
  let g = startGame(createGame({ count: 2 }));
  g = loseChallenge(g);
  assert.equal(g.count, 1); assert.equal(g.lost, 1); assert.equal(g.values.length, 1);
  assert.equal(isOut(g), false);
  g = loseChallenge(g);
  assert.equal(g.count, 0); assert.equal(isOut(g), true);
  assert.equal(loseChallenge(g).count, 0);
  assert.equal(roll(g).values.length, 0);
});

test('losing a challenge only counts once the game has started', () => {
  const g = createGame({ count: 3 });
  assert.equal(loseChallenge(g).count, 3);
});

test('rolling gives every die a value from 1 to 6 and takes the cup off', () => {
  const rng = seeded(7);
  let g = setCovered(startGame(createGame({ maxDice: 10, count: 10 })), true);
  assert.equal(g.covered, true);
  const seen = new Set();
  for (let k = 0; k < 50; k++) {
    g = roll(g, rng);
    assert.equal(g.covered, false);
    assert.equal(g.values.length, 10);
    g.values.forEach((v) => { assert.ok(Number.isInteger(v) && v >= 1 && v <= 6); seen.add(v); });
  }
  assert.equal(seen.size, 6);
  assert.equal(g.rolls, 50);
});

test('the max dice setting is kept between 1 and 10 and pulls the count down', () => {
  let g = createGame({ count: 5 });
  g = setMaxDice(g, 3); assert.equal(g.maxDice, 3); assert.equal(g.count, 3); assert.equal(g.values.length, 3);
  g = setMaxDice(g, 99); assert.equal(g.maxDice, MAX_MAX_DICE); assert.equal(g.count, 3);
  g = setMaxDice(g, 0); assert.equal(g.maxDice, 1); assert.equal(g.count, 1);
});

test('a new game goes back to the max and unlocks the count', () => {
  let g = startGame(createGame({ maxDice: 6 }));
  g = loseChallenge(loseChallenge(g));
  g = newGame(g);
  assert.equal(g.started, false); assert.equal(g.count, 6); assert.equal(g.lost, 0);
});

test('a saved game comes back as it was, and a broken save is repaired', () => {
  const g = setCovered(loseChallenge(startGame(createGame({ maxDice: 6 }))), true);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(g))), g);
  assert.equal(restore(null), null);
  const fixed = restore({ maxDice: 50, count: 99, values: ['x'], started: true });
  assert.equal(fixed.maxDice, 10); assert.equal(fixed.count, 10);
  fixed.values.forEach((v) => assert.ok(v >= 1 && v <= 6));
  assert.equal(restore({ started: true, count: 0, covered: true }).covered, false);
});

test('the wild number is off unless picked, and stays wild for the whole game', () => {
  let g = createGame({ count: 5 });
  assert.equal(g.wild, 0);
  g = setWild(g, 4); assert.equal(g.wild, 4);
  assert.equal(setWild(g, 7).wild, 0);
  g = startGame(g);
  assert.equal(setWild(g, 2).wild, 4); // can't change once the game starts
  g = undoLoseChallenge(loseChallenge(roll(g)));
  assert.equal(g.wild, 4);
  assert.equal(restore(JSON.parse(JSON.stringify(g))).wild, 4);
  assert.equal(newGame(g).wild, 4); // kept for the next game, like the dice count
  assert.equal(setWild(newGame(g), 0).wild, 0);
  assert.equal(restore({ wild: '4' }).wild, 0);
  assert.equal(restore({ started: true, count: 3 }).wild, 0); // a save from before wild numbers
  assert.equal(restore({ joker: 4 }).wild, 4); // version 1.13 called it the Joker
});
