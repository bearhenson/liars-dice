# Liar's Dice architecture

How the game is put together, as of 31 December 2026. The README describes every feature and CLAUDE.md has the file map; this page is how the parts fit. Big choices and why we made them are in `docs/adr/`.

## The big picture

Each player's phone is their own dice and cup. There is no shared table, server or network: bidding happens out loud, and each phone only knows its own dice. Each phone also keeps its own copy of the whole table by hand (who lost and who won each round), so everyone can see the round and the dice left; see `docs/adr/0004-track-the-table-by-hand.md`. The game is a static web app (plain HTML, CSS and JavaScript ES modules, no build step), served by GitHub Pages from `main` at https://bearhenson.github.io/liars-dice/, and it works offline once opened.

## Layers

| Layer | Files | Rules |
| --- | --- | --- |
| Engine | `src/engine/game.js`, `src/engine/table.js` | Pure: your dice count, max dice, start, roll, cover, lose a challenge, restore a save; and the table: players, names, who lost and won each round, round, dice in play, who starts. No DOM, no storage, and randomness only through an `rng` parameter, so tests can repeat a roll |
| Pure helpers | `src/ui/physics.js`, `src/ui/shake.js`, `src/ui/colors.js` | Dice physics, turning phone motion into start / rattle / pour, and the dice colors. No DOM, so they're tested too |
| Drawing and sound | `src/ui/table.js`, `src/ui/cups.js`, `src/ui/confetti.js`, `src/ui/sound.js` | The 3D dice table, the SVG party cup, the winner's shower of dice, and Web Audio sounds made as they play |
| App | `src/ui/app.js`, `index.html`, `styles.css` | Screens, buttons and Settings; wires taps, flicks and shakes to the engine and saves to `localStorage` |
| Offline shell | `sw.js`, `manifest.webmanifest`, `icons/` | The service worker caches every file in `FILES` under the name in `CACHE`; the manifest makes it a home-screen app |

## A roll, start to finish

1. A tap on Roll, holding Roll (via `RollHold` in `shake.js`), an upward flick (off for now: `FLICK_TO_ROLL` in `app.js`), or a shake (via `shake.js`) asks the engine to roll, but only once per round: `canRoll` in `table.js` says no until someone loses a die, and `markRolled` stores the round you rolled in as `rolled`. While it's locked the Roll button is hidden and the flick and shake do nothing. Changing the number of players (`setPlayers`) keeps the roll. The one exception is Rolled by mistake?: after its question, `unlockRoll` sets `rolled` back a round so you can roll once more. See `docs/adr/0006-unlock-an-accidental-roll.md`.
2. The engine picks each die's value with `rng` and returns the new state.
3. For a hold or a shake, the cup rattles until the finger lifts and the phone is still (`startShake` and `finishShake` in `app.js`). The dice were already picked and saved when it began, so closing the game mid-shake can't get a new roll.
4. `physics.js` throws the dice so they tumble and land showing those values, inside the tray, without overlapping; `table.js` draws it and `sound.js` plays the clacks.
5. Cover, or a tap on the dice, brings the cup down; a tap on the cup lifts it, and holding the cup or the Hold to peek button peeks. `table.js` works out how far the cup must rise to clear the dice (`--peek`).
6. `app.js` saves the game and settings to `localStorage` (`liarsdice.game.v1`, `liarsdice.table.v1`, `liarsdice.settings.v1`, which also holds the players and names for the next game), so a reload picks up where you were. Cup stickers and the table's background are saved on their own, in `liarsdice.stickers.v1` and `liarsdice.background.v1`, because pictures are big.

## The wild number

The wild number is part of your dice (`wild` in `game.js`, 0 for none), so it's saved with them and a new game keeps it. Version 1.13 called it the Joker, so `restore` still reads a saved `joker`. `setWild` only works before the game starts. `markWild` in `table.js` turns dice showing that number gold, and takes the gold off while they tumble. The number is only shown, never used in a rule, because bidding is out loud. See `docs/adr/0011-a-joker-for-the-whole-game.md`.

## Cup stickers

`stickers.js` turns an emoji, a photo or a pasted picture into a small picture with a white edge, and works out where it goes on each cup (`placeSticker`): turned over with the cup, or the same way up on both. `cups.js` draws the cup as SVG and puts a canvas over it for the stickers (`cupHTML`, then `paintCup`), so the shaking cup and the cup over the dice both show them. The cup's shape, a slice of a cone, lives in `cupshape.js`: the drawing and the stickers both use it, so they curve the same way. `paintStickers` works out, for each dot of the canvas, which spot on the cup it is and which part of the sticker is there. It runs only when the cup or its stickers change, not while the cup moves. The Emoji button opens the picker in `emojipicker.js`, copied from Rattle: a native dialog with its own list of emoji, so it needs no keyboard and works offline. The Stickers button is really a typing box in a small frame (`mountStickerBox` in `app.js`, also from Rattle), because a phone's own stickers can only come from its keyboard. See `docs/adr/0005-stickers-stay-on-the-phone.md`.

## The table's background

`backgrounds.js` holds the felt colors and the names of the pictures in `backgrounds/`, and shrinks a photo until it fits in storage. A background is one string: a felt, a picture's name, or the photo itself. `dressTable` puts it on the felt under the dice and on the middle of the table view, where a dark disc keeps the totals readable over a picture. See `docs/adr/0008-table-backgrounds.md`.

## A game on the table

1. **Before the game:** Dice each (1 to 10) and Players (2 to 10, including you) sit side by side, then optional names (yours, "Me" if blank, then the others clockwise from your left), then who starts round 1 (`first` in the table, you by default). Start game locks the dice count; the first roll waits for the player, like every round.
2. **The end of a round:** tap who lost, then who won. Only the loser's two nearest players still in can have won (`opponents`), and that second tap is the confirmation. `endRound` records both: the loser puts a die in, the round goes up (round = dice lost + 1), the loser, or the next player clockwise if they're out, starts the next round (`starter`), and rolling unlocks. It's the same round whether you end it on the table or with Round over on the dice screen. `callRound` in `app.js` then shows who starts in `#round-call`, above everything else, or hands over to `celebrate` when someone has won.
3. **Undo:** `undoRound` takes back the last round, giving your die back if it was yours.
4. **New game:** the + button, left of the Settings gear, always asks "Start a new game?" first. `restart` keeps the players, names and who starts. Players and who starts can change until the first die is lost; names can change any time.
5. **Rearranging players:** `movePlayer` in `table.js` moves someone to another seat and carries their name, dice, past rounds and turn to start with them; you stay in seat 0. While you drag, `app.js` only slides the rows and the circle; the move is made and saved when you let go. Because players can move after a round, `restoreTable` no longer needs a past round's two players to sit side by side.

## Sheets and the table view

Settings, the New game question and the table are drawn in `#layer`. While one is open, `renderMenu` makes the game underneath `inert`, moves focus into the sheet, keeps your place when it redraws, and puts focus back when it closes.

## Fitting the screen

`styles.css` says how much height everything but the table needs (`--others`, set for each layout), which gives `.table-wrap` its `max-height`. `layout` in `table.js` reads that and picks the biggest tray and dice that fit. If you add a row to the dice screen, raise `--others` to match.

## Outside services

None. No network calls, accounts, analytics or CDNs.

## Dependencies

None to run it. Node's built-in test runner runs the tests (`npm test`), and Python's `http.server` serves it locally (`npm start`).

## Borrowed from Pass & Roll

The dice physics, dice sounds and game-night look are copied from Pass & Roll, a separate project. Copy changes across by hand; don't change Pass & Roll from here.

## Hosting

Tier 0: GitHub Pages from `main`. Every change bumps `CACHE` in `sw.js` so phones pick it up.
