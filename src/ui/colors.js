// Dice colors you can pick in the Menu. Each has the body color, the pip color and the
// darker edge you see between faces. Pips are black or white, whichever stands out more on
// that body, so they're easy to read at arm's length (tests/colors.test.js checks this).

export const DICE = {
  white: { name: 'White', body: '#fbf7ee', pip: '#1f1b2e', edge: '#d9d1bd' },
  red: { name: 'Red', body: '#cf2a31', pip: '#ffffff', edge: '#8f1a20' },
  blue: { name: 'Blue', body: '#2554cc', pip: '#ffffff', edge: '#183a8f' },
  green: { name: 'Green', body: '#17804c', pip: '#ffffff', edge: '#0f5733' },
  orange: { name: 'Orange', body: '#f5891f', pip: '#1f1405', edge: '#b35e0c' },
  black: { name: 'Black', body: '#25242a', pip: '#ffffff', edge: '#0e0d11' },
  purple: { name: 'Purple', body: '#6f35bd', pip: '#ffffff', edge: '#4a2183' },
};

// Dice showing the Joker's number turn this color, whatever color the rest are, with stars for pips.
export const JOKER = { body: '#ffc83d', pip: '#26223f', edge: '#a87400' };

export const COLOR_ORDER = ['red', 'blue', 'green', 'orange', 'black', 'white', 'purple'];

// WCAG contrast ratio between two #rrggbb colors (1 to 21).
export function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
