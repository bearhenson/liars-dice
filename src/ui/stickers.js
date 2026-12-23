// Stickers on the party cup: an emoji, a photo, or a sticker from the phone's own keyboard.
// Each one becomes a small picture with a white edge, kept on this phone and never sent anywhere.
//
// A sticker is { src, x, y, size, turn }: src is a picture as a data: URL. x (-1 to 1) goes left to
// right across the cup, y (0 to 1) goes top to bottom with the cup upright (mouth up), size is how
// wide it is in cup units (the cup is 200 wide), and turn is in degrees.

export const MAX_STICKERS = 5;
export const SIZE = { min: 34, max: 112, start: 78, step: 10 };
export const TURN = 15;
const EDGE = { x: 0.8, top: 0.24, bottom: 0.86 }; // keeps the middle of a sticker on the cup

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const number = (n, fallback) => (Number.isFinite(n) ? n : fallback);

// Tidy one sticker, so moving or resizing can't lose it off the cup. Null if it isn't a picture.
export function cleanSticker(s) {
  if (!s || typeof s.src !== 'string' || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.src)) return null;
  return {
    src: s.src,
    x: clamp(number(s.x, 0), -EDGE.x, EDGE.x),
    y: clamp(number(s.y, 0.55), EDGE.top, EDGE.bottom),
    size: clamp(number(s.size, SIZE.start), SIZE.min, SIZE.max),
    turn: ((number(s.turn, 0) % 360) + 360) % 360,
  };
}

// Stickers from storage, checked so a damaged save can't break the cup.
export function cleanStickers(saved) {
  const list = Array.isArray(saved?.list) ? saved.list : [];
  return { list: list.map(cleanSticker).filter(Boolean).slice(0, MAX_STICKERS), upright: !!saved?.upright };
}

// The part of the cup you can stick things on, in each drawing in cups.js: left and right edges
// at the top and at the bottom.
const BODY = {
  up: { y0: 26, y1: 222, half0: 92, half1: 58 },
  down: { y0: 18, y1: 184, half0: 58, half1: 92 },
};

// Where a sticker goes on the drawing. Turning the cup over turns its stickers over with it,
// unless they're set to stay right side up: then they look the same on both.
export function placeSticker(s, view, upright = false) {
  const b = BODY[view];
  const over = view === 'down' && !upright;
  const down = over ? 1 - s.y : s.y;
  return {
    x: 100 + (over ? -s.x : s.x) * (b.half0 + (b.half1 - b.half0) * down),
    y: b.y0 + (b.y1 - b.y0) * down,
    size: s.size * ((b.y1 - b.y0) / 196),
    turn: (s.turn + (over ? 180 : 0)) % 360,
  };
}

// The other way round, for dragging on the upright cup: a point on the drawing to a sticker's x and y.
export function stickerAt(px, py) {
  const b = BODY.up;
  const y = clamp((py - b.y0) / (b.y1 - b.y0), EDGE.top, EDGE.bottom);
  return { x: clamp((px - 100) / (b.half0 + (b.half1 - b.half0) * y), -EDGE.x, EDGE.x), y };
}

// The first emoji in some text, whole (👨‍👩‍👧 and 🏳️‍🌈 are several characters), or null.
export function firstEmoji(text) {
  const parts = typeof Intl !== 'undefined' && Intl.Segmenter
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((p) => p.segment)
    : [text.trim()];
  return parts.find((p) => /\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|^[0-9#*]\uFE0F?\u20E3$/u.test(p)) ?? null;
}

// ---------- making the picture (browser only) ----------
const PICTURE = 288; // big enough to stay sharp on the largest cup, small enough to save
const RIM = 9; // the white edge

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d', { willReadFrequently: true })];
}

// The box around everything that isn't see-through, and whether there is anything see-through.
function inked(c, ctx) {
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1, clear = 0;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (data[(y * c.width + x) * 4 + 3] < 16) { clear++; continue; }
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, cutout: clear > c.width * c.height * 0.02 };
}

function finish(source, w, h) {
  const box0 = Math.min(1, 512 / Math.max(w, h));
  const [a, actx] = canvas(w * box0, h * box0);
  actx.drawImage(source, 0, 0, a.width, a.height);
  const box = inked(a, actx);
  if (!box) return null; // nothing to see
  const k = (PICTURE - RIM * 2) / Math.max(box.w, box.h);
  const bw = box.w * k; const bh = box.h * k;
  // The picture alone, trimmed. Photos get rounded corners; cut-outs keep their shape.
  const [pic, p] = canvas(bw + RIM * 2, bh + RIM * 2);
  if (!box.cutout) { p.beginPath(); p.roundRect ? p.roundRect(RIM, RIM, bw, bh, 26) : p.rect(RIM, RIM, bw, bh); p.clip(); }
  p.drawImage(a, box.x, box.y, box.w, box.h, RIM, RIM, bw, bh);
  // Its shape in white, nudged all the way around, makes the edge.
  const [shape, s] = canvas(pic.width, pic.height);
  s.drawImage(pic, 0, 0);
  s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, shape.width, shape.height);
  const [out, o] = canvas(pic.width, pic.height);
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * Math.PI * 2;
    o.drawImage(shape, Math.cos(t) * (RIM - 1), Math.sin(t) * (RIM - 1));
  }
  o.drawImage(pic, 0, 0);
  return out.toDataURL('image/png');
}

export function emojiPicture(emoji) {
  const [c, ctx] = canvas(420, 420);
  ctx.font = '256px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 210, 210);
  return finish(c, 420, 420);
}

// url: a blob: or data: picture already on this device. Resolves to null if it can't be read.
export async function picturePicture(url) {
  const img = new Image();
  img.src = url;
  try { await img.decode(); return finish(img, img.naturalWidth || PICTURE, img.naturalHeight || PICTURE); } catch { return null; }
}

export async function filePicture(file) {
  const url = URL.createObjectURL(file);
  try { return await picturePicture(url); } finally { URL.revokeObjectURL(url); }
}
