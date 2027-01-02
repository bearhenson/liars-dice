import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { contrast } from '../src/ui/colors.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const css = read('styles.css');
const color = (name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];

test('small grey text is easy to read on every paper color', () => {
  for (const paper of [color('paper'), color('paper-2'), '#ffffff']) {
    const c = contrast(color('muted'), paper);
    assert.ok(c >= 4.5, `muted on ${paper}: contrast ${c.toFixed(2)}`);
  }
});

test('the keyboard focus ring shows up on paper and on the night sky', () => {
  assert.ok(contrast(color('ink'), color('paper')) >= 3);
  assert.ok(contrast(color('sun'), color('night-1')) >= 3);
});

test('every letter grows with Settings > Text size', () => {
  const sizes = [...css.matchAll(/(?:font-size|font):\s*([^;]+);/g)].map((m) => m[1]);
  assert.ok(sizes.length > 50);
  for (const s of sizes) assert.ok(!/\d+px/.test(s) || /rem|var\(--w\)/.test(s), `"${s}" is a fixed size; use rem`);
  const grow = ['large', 'largest'].map((v) => Number(css.match(new RegExp(`data-text="${v}"\\] \\{ font-size: (\\d+)%`))[1]));
  assert.ok(grow[0] > 100 && grow[1] > grow[0]);
});

test('every script the game uses is saved for playing offline', () => {
  const sw = read('sw.js');
  for (const dir of ['src/ui', 'src/engine']) {
    for (const f of readdirSync(new URL(`../${dir}`, import.meta.url))) assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f} is missing from sw.js`);
  }
});
