# Liar's Dice: notes for Claude

## What this is
A web Liar's Dice for the Henson family. Each player uses their own phone as their dice and cup: roll, cover with a party cup in their chosen color, peek, and put a die in when you lose a challenge. Bidding happens out loud. It borrows its look, dice physics and sounds from the family's Pass & Roll game (a separate project; copy from it, don't change it).

It's live at https://bearhenson.github.io/liars-dice/, served by GitHub Pages from the `main` branch of the public repo bearhenson/liars-dice. Anything pushed to `main` goes live, so test first.

Family members of different skill levels build this with Claude Code, and many are not programmers. Explain changes in plain language and say how to try them. When a request is ambiguous about **game rules**, ask.

## Hard constraints (same as Pass & Roll)
- **No build step, no dependencies.** Plain HTML, CSS and JavaScript ES modules. `npm start` (a static server) runs it.
- **Offline first.** No network calls, accounts, analytics or CDNs. Every file the game uses is listed in `sw.js` `FILES`. **Bump `CACHE` in `sw.js` on every change.**
- **Engine stays pure.** `src/engine/` has no DOM, no storage, and no `Math.random` outside `rng` parameters.
- **Tests must pass:** `npm test`. Add a test for every rule or bug fix.
- Big tap targets (44px+), works one-handed on a 375px-wide phone up to a desktop.
- **Keep `README.md` current** when a feature changes.
- **Colors:** dice and cups come in red, blue, green, orange, black, white and purple. A new dice color needs pips that pass `tests/colors.test.js`.
- **Dice count rule:** before the game starts the count can go up or down (1 to Max dice). After it starts it can only go down, one die per lost challenge.

## Map
- `index.html`, `styles.css`: the page and its look
- `src/ui/app.js`: the screen, buttons, menu, saving to localStorage
- `src/ui/table.js`: the 3D dice table, the shaking cup and the cup that covers the dice (tap to lift, hold to peek)
- `src/ui/cups.js`: the party cup drawn as SVG; the 7 cup colors live in `CUPS`
- `src/ui/colors.js`: the 7 dice colors (`DICE`: body, pip and edge colors) and the color order shown in the Menu
- `src/ui/shake.js`: Shake to roll: turns the phone's motion into start / rattle / pour (pure, tested in `tests/shake.test.js`)
- `src/ui/physics.js`: dice physics, copied from Pass & Roll; tested in `tests/physics.test.js`
- `src/ui/sound.js`: Web Audio sound effects (dice from Pass & Roll, plus cup thump, lift and lose sounds)
- `src/engine/game.js`: your dice: count, max, start, roll, cover, lose a challenge, restore a save
- `tests/`: engine, physics, shake and color tests (pips must have at least 4.5:1 contrast on every dice color)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and the home screen app

## Workflow
1. Start from an up-to-date `main` and create a branch named for the change.
2. Make the change, update README.md if a feature changed, bump `CACHE` in `sw.js`, and run `npm test`.
3. For UI changes, run `npm start`, open http://localhost:8000 and check a phone-width window.
4. Commit with a clear message and open a pull request; merging to `main` publishes it.

## Docs live in Notion
The Markdown docs in this repo (README, CLAUDE.md, ROADMAP, `docs/`) are mastered in Notion, in Scott's **Claude Projects › Project Docs** database, where he reads and edits them. At the start of a session that changes this project, pull his Notion edits into the files; before committing, push your own doc changes back to Notion and commit the docs with the work. On Scott's Mac, follow `~/Projects/.notion-sync/SYNC.md`. Elsewhere (a cloud session), use the Notion connector: query Project Docs for this project and bring in any page edited since the file's last commit.
