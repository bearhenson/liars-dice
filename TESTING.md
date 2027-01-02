# Testing Liar's Dice

How to check a change before it goes live. Anything merged to `main` is live for the whole family within minutes, so test first.

## Automatic tests

Run `npm test` (Node 18 or later, nothing to install). It uses Node's built-in test runner on `tests/*.test.js`:

| File | What it checks |
| --- | --- |
| `tests/game.test.js` | The dice count rules: start at the max, up and down only before the game starts, only down after, one die per lost challenge, out at zero; rolls give 1 to 6; Max dice stays between 1 and 10; saves come back and broken saves are repaired; the wild number is off unless picked and can't change during a game |
| `tests/table.test.js` | The table: everyone starts the same, 2 to 10 players, names clockwise with blanks as Player N and you as Me, one die per round so round = lost + 1, you only lose to a neighbour still in, who starts round 1, the loser starts next (or the next player clockwise if they're out), last with dice wins, one roll per round, unlocking an accidental roll, undo, saves repaired, undoing your own lost die |
| `tests/physics.test.js` | Thrown dice land showing the rolled values, inside the tray, without overlapping, up to 10 dice, on a phone's tray and a Mac's |
| `tests/shake.test.js` | Shake to roll: Off never starts, one bump doesn't roll, Light reacts sooner than Hard, rattle while shaking, pour after stopping, no time limit, a pause between rolls, harder shakes throw harder. Holding Roll: a tap isn't a hold, and a hold shakes until you let go |
| `tests/colors.test.js` | Seven dice colors, ten cup colors, and pips with at least 4.5:1 contrast on every dice color and the gold wild dice |
| `tests/stickers.test.js` | Cup stickers: they turn over with the cup or stay right side up, never leave the cup, whole emoji are found, damaged saves lose only the bad ones |
| `tests/backgrounds.test.js` | The table's background: only felts, the game's pictures or a saved photo are used, every picture works offline and is credited, and the totals read on every felt |
| `tests/emoji-picker.test.js` | The emoji picker: over 500 named emoji, search across categories, one tap adds one emoji, closing returns focus, and no keyboard until you search |
| `tests/look.test.js` | Small text and the keyboard focus ring stand out enough from what's behind them, every letter grows with Text size, and every script is saved for playing offline |

GitHub runs `npm test` on every pull request (the **Tests** check, `.github/workflows/tests.yml`). Don't merge while it's red.

Add a test for every rule change or bug fix. The engine and the pure helpers take an `rng` so a test can fix the dice.

## By hand

1. `npm start`, then open http://localhost:8000.
2. In a phone-width window (375px), check the screens you changed, and that buttons are big enough to tap.
3. On a real phone, try what a browser can't fake: Shake to roll (iPhone asks once for motion permission, and only on the live https page), holding Roll while the dice rattle, the sounds, press-and-hold to peek, and picking a sticker with the Emoji button, which shouldn't bring up the keyboard until you tap Search. Also add a sticker or Memoji from the keyboard with the Stickers button, and choose My photo for the table.
4. Check `CACHE` in `sw.js` was bumped and any new file is in `FILES`. Then turn on airplane mode and reload: the game should still open.

## After it's live

Open https://bearhenson.github.io/liars-dice/ on a phone that had the old version, reload once or twice, and confirm the change shows.
