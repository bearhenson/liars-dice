# Liar's Dice architecture

How the game is put together, as of 18 December 2026. The README describes every feature and CLAUDE.md has the file map; this page is how the parts fit. Big choices and why we made them are in `docs/adr/`.

## The big picture

Each player's phone is their own dice and cup. There is no shared table, server or network: bidding happens out loud, and each phone only knows its own dice. Each phone also keeps its own copy of the whole table by hand (who lost and who won each round), so everyone can see the round and the dice left; see `docs/adr/0004-track-the-table-by-hand.md`. The game is a static web app (plain HTML, CSS and JavaScript ES modules, no build step), served by GitHub Pages from `main` at https://bearhenson.github.io/liars-dice/, and it works offline once opened.

## Layers

| Layer | Files | Rules |
| --- | --- | --- |
| Engine | `src/engine/game.js`, `src/engine/table.js` | Pure: your dice count, max dice, start, roll, cover, lose a challenge, restore a save; and the table: players, names, who lost and won each round, round, dice in play, who starts. No DOM, no storage, and randomness only through an `rng` parameter, so tests can repeat a roll |
| Pure helpers | `src/ui/physics.js`, `src/ui/shake.js`, `src/ui/colors.js` | Dice physics, turning phone motion into start / rattle / pour, and the dice colors. No DOM, so they're tested too |
| Drawing and sound | `src/ui/table.js`, `src/ui/cups.js`, `src/ui/sound.js` | The 3D dice table, the SVG party cup, and Web Audio sounds made as they play |
| App | `src/ui/app.js`, `index.html`, `styles.css` | Screens, buttons and the Menu; wires taps, flicks and shakes to the engine and saves to `localStorage` |
| Offline shell | `sw.js`, `manifest.webmanifest`, `icons/` | The service worker caches every file in `FILES` under the name in `CACHE`; the manifest makes it a home-screen app |

## A roll, start to finish

1. A tap on Roll, an upward flick, or a shake (via `shake.js`) asks the engine to roll.
2. The engine picks each die's value with `rng` and returns the new state.
3. `physics.js` throws the dice so they tumble and land showing those values, inside the tray, without overlapping; `table.js` draws it and `sound.js` plays the clacks.
4. Cover brings the cup down; tap lifts it and press-and-hold peeks.
5. `app.js` saves the game and settings to `localStorage` (`liarsdice.game.v1`, `liarsdice.table.v1`, `liarsdice.settings.v1`, which also holds the players and names for the next game), so a reload picks up where you were.

## Outside services

None. No network calls, accounts, analytics or CDNs.

## Dependencies

None to run it. Node's built-in test runner runs the tests (`npm test`), and Python's `http.server` serves it locally (`npm start`).

## Borrowed from Pass & Roll

The dice physics, dice sounds and game-night look are copied from Pass & Roll, a separate project. Copy changes across by hand; don't change Pass & Roll from here.

## Hosting

Tier 0: GitHub Pages from `main`. Every change bumps `CACHE` in `sw.js` so phones pick it up.
