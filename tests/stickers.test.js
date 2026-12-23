import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanSticker, cleanStickers, placeSticker, stickerAt, firstEmoji, MAX_STICKERS, SIZE } from '../src/ui/stickers.js';
import { cupSVG } from '../src/ui/cups.js';

const src = 'data:image/png;base64,iVBORw0KGgo=';
const sticker = (more) => cleanSticker({ src, x: 0.4, y: 0.4, size: 60, turn: 15, ...more });

test('stickers turn over with the cup', () => {
  const up = placeSticker(sticker(), 'up');
  const down = placeSticker(sticker(), 'down');
  assert.equal(up.turn, 15);
  assert.equal(down.turn, 195, 'upside down over the dice');
  assert.ok(up.x > 100 && down.x < 100, 'and on the other side');
});

test('stickers can stay right side up on both cups', () => {
  const up = placeSticker(sticker(), 'up', true);
  const down = placeSticker(sticker(), 'down', true);
  assert.equal(up.turn, 15);
  assert.equal(down.turn, 15);
  assert.ok(up.x > 100 && down.x > 100);
});

test('dragging: a point on the cup and back again', () => {
  const s = sticker();
  const p = placeSticker(s, 'up');
  const back = stickerAt(p.x, p.y);
  assert.ok(Math.abs(back.x - s.x) < 1e-9 && Math.abs(back.y - s.y) < 1e-9);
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

test('the cup draws its stickers, and none by default', () => {
  assert.ok(!cupSVG('down', 'red').includes('<image'));
  assert.ok(cupSVG('down', 'red', { list: [sticker()], upright: false }).includes('rotate(195)'));
  assert.ok(cupSVG('down', 'red', { list: [sticker()], upright: true }).includes('rotate(15)'));
});
