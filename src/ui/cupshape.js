// The shape of the party cup, shared by the drawing (cups.js) and its stickers (stickers.js), so
// both curve the same way. The cup is a slice of a cone, seen a little from above. Pure maths.
//
// A spot on its side is d (0 to 1, from the top of the drawing to the bottom) and a, the angle
// around the cup from the front, in radians (0 faces you, minus is left, a quarter turn is the edge).

// Two drawings, 200 wide: 'up' (mouth up) and 'down' (upside down). r0 and r1 are how wide the
// cup is at the top and at the bottom, from the middle out.
export const SHAPES = {
  up: { y0: 26, y1: 222, r0: 92, r1: 58, height: 236 },
  down: { y0: 18, y1: 184, r0: 58, r1: 92, height: 206 },
};
export const CURVE = 0.19; // how round the rings look: 0 would be straight on, 1 straight down

// Pressed-in rings near the closed end, as d.
export const RIDGES = { up: [0.63, 0.73, 0.83], down: [0.17, 0.27, 0.37] };

// The glossy streak down the left, where the light hits.
export const SHINE = { a: -0.62, wide: 0.2, strength: 0.42 };

export const radius = (view, d) => SHAPES[view].r0 + (SHAPES[view].r1 - SHAPES[view].r0) * d;

// A spot on the cup to a point on the drawing.
export function toDrawing(view, d, a) {
  const { y0, y1 } = SHAPES[view];
  const r = radius(view, d);
  return { x: 100 + r * Math.sin(a), y: y0 + (y1 - y0) * d + CURVE * r * Math.cos(a) };
}

// And back. A point beside the cup gives the nearest edge.
export function toCup(view, x, y) {
  const { y0, y1 } = SHAPES[view];
  let d = (y - y0) / (y1 - y0); let a = 0;
  for (let i = 0; i < 8; i++) {
    const r = radius(view, Math.min(1, Math.max(0, d)));
    a = Math.asin(Math.min(1, Math.max(-1, (x - 100) / r)));
    d = (y - y0 - CURVE * r * Math.cos(a)) / (y1 - y0);
  }
  return { d, a };
}
