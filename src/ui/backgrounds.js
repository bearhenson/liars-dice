// What the dice table is covered with: felt, a picture that comes with the game, or a photo of your
// own. Copied from Rattle's boards.js. Saved as one string: a key of FELTS, a picture's name, or the
// photo itself as a data: address. Null is the classic green felt in styles.css.

export const FELTS = {
  red: { name: 'Dark red', cloth: ['#8c1f2b', '#560d17'] },
  green: { name: 'Dark green', cloth: ['#1c6b45', '#0b3d26'] },
  black: { name: 'Black', cloth: ['#35333d', '#131217'] },
  blue: { name: 'Dark blue', cloth: ['#24478f', '#0e2354'] },
  purple: { name: 'Purple', cloth: ['#5f3a9e', '#341b62'] },
};

// Each one is backgrounds/<key>.jpg, listed in sw.js and credited in CREDITS.md.
export const PICTURES = {
  space: { 'space-nebula': 'Nebula', 'space-stars': 'Star clusters', 'space-aurora': 'Aurora', 'space-earthrise': 'Earthrise' },
  nature: { 'nature-lake': 'Lake', 'nature-forest': 'Forest', 'nature-beach': 'Beach', 'nature-mountains': 'Mountains' },
};

const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

// 'felt', 'space', 'nature' or 'mine'. Null for the classic felt, or anything a damaged save left.
export function backgroundKind(bg) {
  if (typeof bg !== 'string') return null;
  if (Object.hasOwn(FELTS, bg)) return 'felt';
  return Object.keys(PICTURES).find((k) => Object.hasOwn(PICTURES[k], bg)) ?? (PHOTO.test(bg) ? 'mine' : null);
}

export function backgroundCSS(bg) {
  const kind = backgroundKind(bg);
  if (!kind) return '';
  if (kind !== 'felt') return `#211b43 url("${kind === 'mine' ? bg : `backgrounds/${bg}.jpg`}") center / cover`;
  const [light, dark] = FELTS[bg].cloth;
  return `radial-gradient(120% 90% at 50% 20%, ${light}, ${dark})`;
}

export function dressTable(el, bg) {
  el.style.background = backgroundCSS(bg);
  el.classList.toggle('pictured', !!bg && backgroundKind(bg) !== 'felt');
}

const WIDE = 1400; // sharp on an iPad's or Mac's table
const MOST = 600_000; // characters, so it fits in the browser's storage beside the cup's stickers

// A photo from the device, made small enough to save. Throws if it can't be read.
export async function backgroundPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    for (let k = Math.min(1, WIDE / Math.max(img.naturalWidth, img.naturalHeight)); ; k *= 0.8) {
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const src = c.toDataURL('image/jpeg', 0.75);
      if (src.length <= MOST) return src;
    }
  } finally { URL.revokeObjectURL(url); }
}
