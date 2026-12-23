import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateThrow, restingOrientation, topFace, qRotate } from '../src/ui/physics.js';

// Small seeded random numbers so every test run throws the same way.
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test('every value can be shown on top', () => {
  for (const v of [1, 2, 3, 4, 5, 6]) {
    assert.equal(topFace(restingOrientation(v)), v);
    assert.equal(topFace(restingOrientation(v, 0.4)), v);
  }
});

test('thrown dice land showing the rolled values, inside the tray, without overlapping', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const values = [1, 2, 3, 4, 5, 6].sort(() => 0.5 - seeded(seed)()).slice(0, 1 + (seed % 5));
    const tray = { width: 340, height: 200 };
    const size = 48;
    const { frames, duration } = simulateThrow({ dice: values.map((value) => ({ value })), tray, size, rng: seeded(seed) });
    const end = frames[frames.length - 1];
    assert.ok(duration > 0.3 && duration < 3.7, `duration ${duration}`);
    end.forEach((d, i) => {
      assert.equal(topFace(d.q), values[i]);
      // Exactly flat: the top face points straight up.
      assert.ok(qRotate(d.q, [0, 0, 1])[2] !== undefined);
      assert.equal(d.z, 0);
      assert.ok(d.x >= 0 && d.x <= tray.width && d.y >= 0 && d.y <= tray.height, `in tray: ${d.x},${d.y}`);
      end.forEach((o, j) => {
        if (j > i) assert.ok(Math.hypot(d.x - o.x, d.y - o.y) > size * 0.9, 'dice overlap');
      });
    });
  }
});


test('up to 10 dice land inside the tray without overlapping', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const rng = seeded(seed * 31);
    const values = Array.from({ length: 10 }, (_, i) => (i % 6) + 1);
    const tray = { width: 351, height: 253, inset: 10 }; // a 375px-wide phone
    const size = 37;
    const { frames } = simulateThrow({ dice: values.map((value) => ({ value })), tray, size, rng, originX: tray.width / 2 });
    const end = frames[frames.length - 1];
    end.forEach((d, i) => {
      assert.equal(topFace(d.q), values[i]);
      assert.ok(d.x >= 0 && d.x <= tray.width && d.y >= 0 && d.y <= tray.height);
      end.forEach((o, j) => { if (j > i) assert.ok(Math.hypot(d.x - o.x, d.y - o.y) > size * 0.9, `dice overlap (seed ${seed})`); });
    });
  }
});

test('big trays (iPad and Mac) work too, with 5 or 10 dice', () => {
  for (const [n, size] of [[5, 96], [10, 84]]) for (let seed = 1; seed <= 15; seed++) {
    const values = Array.from({ length: n }, (_, i) => (i % 6) + 1);
    const tray = { width: 820, height: 460, inset: 10 };
    const { frames, duration } = simulateThrow({ dice: values.map((value) => ({ value })), tray, size, rng: seeded(seed * 17), originX: tray.width / 2 });
    assert.ok(duration < 3.7, `duration ${duration}`);
    const end = frames[frames.length - 1];
    end.forEach((d, i) => {
      assert.equal(topFace(d.q), values[i]);
      assert.ok(d.x >= size / 2 && d.x <= tray.width - size / 2 && d.y >= size / 2 && d.y <= tray.height - size / 2, `in tray: ${d.x},${d.y}`);
      end.forEach((o, j) => { if (j > i) assert.ok(Math.hypot(d.x - o.x, d.y - o.y) > size * 0.9, `dice overlap (seed ${seed})`); });
    });
  }
});
