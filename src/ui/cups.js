// The party cup, drawn as SVG so it stays crisp at any size and needs no image files.
// Two views: 'up' (mouth up, for shaking the dice) and 'down' (upside down, covering them).
//
// Cup styles live in CUPS so new ones can be added later (see docs/ROADMAP.md:
// customizable cups). Each style only needs its colors.

export const CUPS = {
  red: {
    name: 'Red party cup',
    shade: ['#7c0a10', '#c8161e', '#ef3a40', '#d21d25', '#8e0c13'], // left to right across the cup
    lip: '#e3262d',
    lipLight: '#ff6a6e',
    inside: ['#ffffff', '#ece6e6', '#c9c0c0'], // the white inside, seen when the cup is upright
    base: '#a5121a',
    ridge: 'rgba(80, 0, 4, .45)',
    ridgeLight: 'rgba(255, 170, 170, .35)',
  },
};

let uid = 0;

function gradient(id, stops) {
  return `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops
    .map((c, i) => `<stop offset="${((i / (stops.length - 1)) * 100).toFixed(0)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

export function cupSVG(view = 'up', style = 'red') {
  const c = CUPS[style] ?? CUPS.red;
  const id = `cup${++uid}`;
  if (view === 'up') {
    // Mouth up. Seen a little from above, so the white inside shows.
    return `<svg class="cup-svg" viewBox="0 0 200 236" aria-hidden="true">
      <defs>${gradient(`${id}b`, c.shade)}
        <radialGradient id="${id}i" cx="50%" cy="80%" r="70%">
          <stop offset="0%" stop-color="${c.inside[0]}"/><stop offset="60%" stop-color="${c.inside[1]}"/><stop offset="100%" stop-color="${c.inside[2]}"/>
        </radialGradient></defs>
      <path d="M8 26 L42 222 Q100 240 158 222 L192 26 Z" fill="url(#${id}b)"/>
      ${[150, 170, 190].map((y) => {
        const k = (y - 26) / 196; const l = 8 + 34 * k; const r = 192 - 34 * k;
        return `<path d="M${l + 2} ${y} Q100 ${y + 14} ${r - 2} ${y}" fill="none" stroke="${c.ridge}" stroke-width="3"/>
          <path d="M${l + 3} ${y + 3} Q100 ${y + 17} ${r - 3} ${y + 3}" fill="none" stroke="${c.ridgeLight}" stroke-width="1.5"/>`;
      }).join('')}
      <path d="M38 40 L58 205" stroke="rgba(255,255,255,.28)" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="100" cy="26" rx="92" ry="20" fill="url(#${id}i)"/>
      <ellipse cx="100" cy="26" rx="92" ry="20" fill="none" stroke="${c.lip}" stroke-width="7"/>
      <path d="M12 24 Q100 2 188 24" fill="none" stroke="${c.lipLight}" stroke-width="2" opacity=".8"/>
    </svg>`;
  }
  // Upside down over the dice: the closed base on top, the rolled lip on the table.
  return `<svg class="cup-svg" viewBox="0 0 200 206" aria-hidden="true">
    <defs>${gradient(`${id}b`, c.shade)}</defs>
    <path d="M42 18 L8 184 Q100 210 192 184 L158 18 Z" fill="url(#${id}b)"/>
    <ellipse cx="100" cy="18" rx="58" ry="12" fill="${c.base}"/>
    <ellipse cx="100" cy="18" rx="46" ry="8" fill="none" stroke="${c.ridge}" stroke-width="2"/>
    <path d="M42 18 Q100 34 158 18" fill="none" stroke="${c.lipLight}" stroke-width="1.5" opacity=".6"/>
    ${[46, 64, 82].map((y) => {
      const k = (y - 18) / 166; const l = 42 - 34 * k; const r = 158 + 34 * k;
      return `<path d="M${l + 2} ${y} Q100 ${y + 14} ${r - 2} ${y}" fill="none" stroke="${c.ridge}" stroke-width="3"/>
        <path d="M${l + 3} ${y + 3} Q100 ${y + 17} ${r - 3} ${y + 3}" fill="none" stroke="${c.ridgeLight}" stroke-width="1.5"/>`;
    }).join('')}
    <path d="M52 34 L28 172" stroke="rgba(255,255,255,.26)" stroke-width="10" stroke-linecap="round"/>
    <path d="M8 184 Q100 210 192 184" fill="none" stroke="${c.lip}" stroke-width="9" stroke-linecap="round"/>
    <path d="M10 180 Q100 205 190 180" fill="none" stroke="${c.lipLight}" stroke-width="2" opacity=".7"/>
  </svg>`;
}
