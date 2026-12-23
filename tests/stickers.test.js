import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanSticker, cleanStickers, placeSticker, stickerAt, stickerRing, firstEmoji, MAX_STICKERS, SIZE } from '../src/ui/stickers.js';
import { cupSVG, cupHTML } from '../src/ui/cups.js';
import { toDrawing, toCup } from '../src/ui/cupshape.js';

const src = 'data:image/png;base64,iVBORw0KGgo=';
const sticker = (more) => cleanSticker({ src, x: 0.4, y: 0.4, size: 60, turn: 15, ...more });

test('stickers turn over with the cup', () => {
  const up = placeSticker(sticker(), 'up');
  const down = placeSticker(sticker(), 'down');
  assert.equal(up.turn, 15);
  assert.equal(down.turn, 195, 'upside down over the dice');
  assert.ok(up.a > 0 && down.a < 0, 'and on the other side');
});

test('stickers can stay right side up on both cups', () => {
  const up = placeSticker(sticker(), 'up', true);
  const down = placeSticker(sticker(), 'down', true);
  assert.equal(up.turn, 15);
  assert.equal(down.turn, 15);
  assert.ok(up.a > 0 && down.a > 0);
});

test('dragging: a point on the cup and back again', () => {
  const s = sticker();
  const on = placeSticker(s, 'up');
  const p = toDrawing('up', on.d, on.a);
  const back = stickerAt(p.x, p.y);
  assert.ok(Math.abs(back.x - s.x) < 1e-6 && Math.abs(back.y - s.y) < 1e-6);
  const off = stickerAt(-500, 900);
  assert.deepEqual(cleanSticker({ ...s, ...off }), { ...s, ...off }, 'a sticker never leaves the cup');
});

test('a damaged save loses only the bad stickers', () => {
  assert.deepEqual(cleanStickers(null), { list: [], upright: false });
  const saved = { upright: true, list: [{ src: 'https://example.com/a.png' }, { src: 'data:image/png;base64,"><script>' }, null, { src, x: 'no', size: 9999, turn: -90 }] };
  const { list, upright } = cleanStickers(saved);
  assert.equal(upright, true);
  assert.equal(list.length, 1);
  assert.equal(list[0].x, 0);
  assert.equal(list[0].size, SIZE.max);
  assert.equal(list[0].turn, 270);
  assert.equal(cleanStickers({ list: Array(20).fill(sticker()) }).list.length, MAX_STICKERS);
});

test('finds a whole emoji, and nothing in plain words', () => {
  assert.equal(firstEmoji('hi 👨‍👩‍👧 there 🎲'), '👨‍👩‍👧');
  assert.equal(firstEmoji('🇺🇸'), '🇺🇸');
  assert.equal(firstEmoji('❤️'), '❤️');
  assert.equal(firstEmoji('1️⃣'), '1️⃣');
  assert.equal(firstEmoji('Room 101!'), null);
  assert.equal(firstEmoji(''), null);
});

test('the cup only gets a sticker layer when it has stickers', () => {
  assert.ok(!cupSVG('down', 'red').includes('canvas'));
  assert.ok(!cupHTML('down', 'red', { list: [], upright: false }).includes('canvas'));
  assert.ok(cupHTML('down', 'red', { list: [sticker()], upright: false }).includes('data-view="down"'));
});

test('a spot on the cup to the drawing and back', () => {
  for (const view of ['up', 'down']) {
    for (const [d, a] of [[0.1, 0], [0.5, -1.2], [0.9, 0.8]]) {
      const p = toDrawing(view, d, a);
      const back = toCup(view, p.x, p.y);
      assert.ok(Math.abs(back.d - d) < 1e-6 && Math.abs(back.a - a) < 1e-6, `${view} ${d} ${a}`);
    }
  }
});

test('stickers bend around the cup: narrower near the edge, and curved like its rings', () => {
  const wide = (x) => { const xs = stickerRing(sticker({ x }), 'up', false, 25).map((p) => p.x); return Math.max(...xs) - Math.min(...xs); };
  assert.ok(wide(0.85) < wide(0) * 0.75);
  const at = (a) => toDrawing('up', 0.5, a).y;
  assert.ok(at(0) > at(0.8) && Math.abs(at(0.8) - at(-0.8)) < 1e-9, 'the front hangs lower than the sides');
});
