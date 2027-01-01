import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FELTS, PICTURES, backgroundKind, backgroundCSS } from '../src/ui/backgrounds.js';
import { contrast } from '../src/ui/colors.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('a background is a felt color, a picture from the game, or a photo; anything else is the classic felt', () => {
  assert.equal(backgroundKind('red'), 'felt');
  assert.equal(backgroundKind('space-stars'), 'space');
  assert.equal(backgroundKind('nature-lake'), 'nature');
  assert.equal(backgroundKind('data:image/jpeg;base64,/9j/4AAQ=='), 'mine');
  for (const bad of [null, undefined, '', 7, 'toString', 'https://example.com/a.jpg', 'data:image/jpeg;base64,") center, url(x']) {
    assert.equal(backgroundKind(bad), null);
    assert.equal(backgroundCSS(bad), '');
  }
  assert.deepEqual(Object.values(FELTS).map((f) => f.name), ['Dark red', 'Dark green', 'Black', 'Dark blue', 'Purple']);
});

test('every picture is in the game, works offline and is credited', () => {
  const names = Object.values(PICTURES).flatMap((p) => Object.keys(p)).map((n) => `${n}.jpg`).sort();
  assert.deepEqual(readdirSync(new URL('../backgrounds/', import.meta.url)).sort(), names);
  for (const n of names) {
    assert.ok(read('sw.js').includes(`'backgrounds/${n}'`), `${n} is missing from sw.js`);
    assert.ok(read('CREDITS.md').includes(n), `${n} is missing from CREDITS.md`);
  }
});

test('the totals in the middle of the table are easy to read on every felt', () => {
  const colors = ['small', 'span', 'em'].map((t) => read('styles.css').match(new RegExp(`^\\.hub ${t} \\{[^}]*color: (#[0-9a-f]{6})`, 'm'))[1]);
  for (const { name, cloth } of Object.values(FELTS)) {
    for (const c of colors) assert.ok(contrast(c, cloth[0]) >= 4.5, `${c} on ${name}: ${contrast(c, cloth[0]).toFixed(2)}`);
  }
});
