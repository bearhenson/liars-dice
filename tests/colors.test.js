import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DICE, JOKER, COLOR_ORDER, contrast } from '../src/ui/colors.js';
import { CUPS } from '../src/ui/cups.js';

test('there are seven dice colors, and cups come in those and three more', () => {
  assert.deepEqual(COLOR_ORDER, ['red', 'blue', 'green', 'orange', 'black', 'white', 'purple']);
  COLOR_ORDER.forEach((c) => { assert.ok(DICE[c], `dice ${c}`); assert.ok(CUPS[c], `cup ${c}`); });
  assert.deepEqual(Object.keys(CUPS), [...COLOR_ORDER, 'teal', 'pink', 'plum']);
});

test('pips are easy to read on every dice color', () => {
  // 4.5:1 is the usual bar for readable text; pips are big dots, so this is plenty.
  for (const [name, d] of Object.entries({ ...DICE, Joker: JOKER })) {
    const c = contrast(d.body, d.pip);
    assert.ok(c >= 4.5, `${name} dice: contrast ${c.toFixed(2)}`);
  }
});
