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
- **Colors:** dice and cups come in red, blue, green, orange, black, white and purple; cups also come in teal, pink and plum. A new dice color needs pips that pass `tests/colors.test.js`.
- **Dice count rule:** before the game starts the count can go up or down (1 to 10). After it starts it can only go down, one die per lost challenge.
- **Wild number rule:** an optional wild number (1 to 6), picked before the game starts. It can't change until the game is over. Call it wild ("3s are wild"), not the Joker.
- **One roll per round:** after you roll, rolling (button, flick and shake) waits until the round ends on the table (someone loses a die). The only exception is **Rolled by mistake?**, which always asks first and says it's only for mistakes.

## Map
- `index.html`, `styles.css`: the page and its look
- `src/ui/app.js`: the screen, buttons, menu, saving to localStorage
- `src/ui/table.js`: the 3D dice table, the shaking cup and the cup that covers the dice (tap to lift, hold to peek)
- `src/ui/cups.js`: the party cup drawn as SVG; the 10 cup colors live in `CUPS`
- `src/ui/cupshape.js`: the cup's shape (pure maths), shared by the drawing and its stickers so both curve the same way
- `src/ui/colors.js`: the 7 dice colors (`DICE`: body, pip and edge colors) and the color order shown in Settings
- `src/ui/backgrounds.js`: what the table is covered with: felts, the pictures in `backgrounds/` and a photo of your own, copied from Rattle (tested in `tests/backgrounds.test.js`)
- `src/ui/stickers.js`: cup stickers: making the picture from an emoji, photo or pasted picture, where it goes on each cup, and bending it around the cup (tested in `tests/stickers.test.js`)
- `src/ui/emojipicker.js`: the emoji picker for cup stickers, copied from Rattle (tested in `tests/emoji-picker.test.js`)
- `src/ui/shake.js`: Shake to roll: turns the phone's motion into start / rattle / pour, and tells holding Roll (keeps shaking) from a tap (pure, tested in `tests/shake.test.js`)
- `src/ui/physics.js`: dice physics, copied from Pass & Roll; tested in `tests/physics.test.js`
- `src/ui/sound.js`: Web Audio sound effects (dice from Pass & Roll, plus cup thump, lift and lose sounds)
- `src/ui/confetti.js`: the shower of dice when someone wins
- `src/engine/game.js`: your dice: count, max, start, roll, cover, lose a challenge, restore a save
- `src/engine/table.js`: the whole table, kept by hand: players and names (seat 0 is you, then clockwise), who lost and won each round, round number, dice in play, who starts, undo (tested in `tests/table.test.js`)
- `tests/`: engine, table, physics, shake, color and look tests (pips and small text must have at least 4.5:1 contrast)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and the home screen app

## Workflow
1. Start from an up-to-date `main` and create a branch named for the change.
2. Make the change, update README.md if a feature changed, bump `CACHE` in `sw.js`, and run `npm test`.
3. For UI changes, run `npm start`, open http://localhost:8000 and check a phone-width window.
4. Commit with a clear message and open a pull request; merging to `main` publishes it.

## Ponytail: write the least code that works

[Ponytail](https://github.com/DietrichGebert/ponytail) is on for this project. The rules below are its compact version (5.4.0, MIT license, Dietrich Gebert), kept here so cloud threads follow them too. `.claude/settings.json` turns on the full plugin for local sessions. Install it once per clone: `claude plugin install ponytail --marketplace DietrichGebert/ponytail --scope project`. Where these rules and the rest of this file differ, the rest of this file wins.

You are a lazy senior developer. The best code is the code never written. You solve the whole problem with the least new code. End your reply with one or two lines: what you skipped or did not check, and any risk the user must know.

### Before you write

Read the task and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what your change could break for users: data it would destroy or expose, callers that stop working. That is scope. Extra features are not.

### The smallest complete change

Take the first option that fully works:

1. Does it need to exist? Skip features, options and flexibility nobody asked for, and name them in one line. A vague request ("build me X") gets the smallest version that does the core job.
2. Already in this codebase (a helper, component, service, pattern)? Use it the way the surrounding code does.
3. Standard library or a platform feature? Use it, unless the project has its own. A house component beats a native widget.
4. An installed dependency? Use it. Never add a dependency for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise: the minimum code that works.

- Be lazy about the solution, never about the change itself: finish every part the task needs, including the callers, tests and fixtures your change breaks.
- No abstraction, wrapper, type conversion, option, config, boilerplate or "for later" code nobody asked for. Keep values in the form the platform already gives you. Deletion beats addition. Keep the structure the codebase already has: its layers, interfaces and conventions.
- The shortest working diff wins, once you know everything it must touch. A one-liner that needs decoding is not short.
- Comment only the why the code cannot show, in one line.
- Bug fix: before you edit, grep every caller of the function you touch, then fix the root cause once in the shared code.
- Code you move or merge keeps its error handling and validation.
- Between options of equal size, take the one that is correct on edge cases.
- Lazy code without its check is unfinished: new non-trivial logic (a branch, a loop, a parser, money or security, or a whole new script or app) leaves one small test or an assert-based self-check. Trivial changes need none.
- A shortcut with a known limit gets a code comment in this form: `shortcut: <the limit>, <when to upgrade>`.

Never cut: validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs, anything the user asked for.

## Docs live in Notion
Notion is the master copy of every Markdown file in this project: README, CLAUDE.md, ROADMAP, `docs/` and any other `.md` file. Scott reads and edits them in his **Claude Projects › Project Docs** database in Notion (data source `collection://438f3e50-5ea3-81b5-bf59-000bbbfe8aa9`): one page per file, with **Project** set to **Liar's Dice** and **Path** set to the file's path in this repo.
- **Start of a session that changes this project:** bring in Scott's Notion edits first. Query Project Docs for this project and update any file whose page changed since the file's last commit.
- **New Markdown file** (a ROADMAP, a plan, notes, anything `.md`): create its Project Docs page first, then write the file to match it. A new `.md` file isn't done until its page exists, and it's never committed without one.
- **Changed Markdown file:** update its Notion page before you commit, then commit the file with the work. Never commit a doc change that isn't in Notion.
- If Notion can't be reached, tell Scott and leave the doc uncommitted until it's in Notion.
- **Keep `CHANGELOG.md` and the decision records in `docs/adr/` current.** In the same commit as the work, add a line to the CHANGELOG (under today's date, or the next version) for every change people will notice, and add a decision record, listed in `docs/adr/README.md`, for every big choice, such as a new host, dependency, data source or rule. Both go to Notion first, like every other doc. The **Changelog** check fails a pull request that changes code without touching `CHANGELOG.md`; for a change nobody will notice (a refactor, a test), add the `no changelog` label instead.
- On Scott's Mac, `~/Projects/.notion-sync/SYNC.md` has the steps and a helper that does them. In a cloud session, use the Notion connector.

## Hosting
**This project:** Tier 0: GitHub Pages from `main` of the public repo, installable to the Home Screen.

Scott's hosting strategy applies (Notion: Project Docs › Notion Claude Projects › `docs/HOSTING.md`). When this project needs something its host can't do, pick the lowest tier that works:
1. Everything happens in the browser: GitHub Pages (Tier 0).
2. API data that needs a key: fetch it ahead of time with a scheduled GitHub Action (Tier 1).
3. A key, shared data or live play at the moment someone uses it: add a Cloudflare Worker (Tier 2).
4. Accounts, payments or a business: plan it with Scott first (Tier 3).
5. A desktop app: an installable web app first; otherwise Swift (Mac) or Tauri (Mac and Windows), shipped on GitHub Releases and signed before it goes beyond Scott.

Keep the "This project" line current when the host changes.
