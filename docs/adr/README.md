# Decision records

Short notes on the big choices in Liar's Dice: what we decided, why, and what it costs us. One file per decision, numbered in order. When a decision changes, write a new record that replaces the old one, and mark the old one "Replaced by" the new number rather than deleting it.

| No. | Decision | Status |
| --- | --- | --- |
| 0001 | `0001-one-phone-per-player.md`: each phone is one player's dice and cup; bidding is out loud | Accepted |
| 0002 | `0002-copy-from-pass-and-roll.md`: copy Pass & Roll's dice, physics and sounds instead of sharing code | Accepted |
| 0003 | `0003-offline-no-build-pure-engine.md`: offline first, no build step, a pure engine | Accepted |
| 0004 | `0004-track-the-table-by-hand.md`: each phone tracks the whole table by hand; one die per round, play goes clockwise | Accepted; who starts replaced by 0010 |
| 0005 | `0005-stickers-stay-on-the-phone.md`: cup stickers are small pictures saved on the phone, never uploaded | Accepted |
| 0006 | `0006-unlock-an-accidental-roll.md`: an accidental roll can be unlocked, after a warning that it's only for mistakes | Accepted |
| 0007 | `0007-built-in-emoji-picker.md`: pick emoji stickers from a list inside the game, copied from Rattle, instead of the phone's emoji keyboard | Accepted |
| 0008 | `0008-table-backgrounds.md`: table pictures come with the game, and your own photo stays on the phone | Accepted |
| 0009 | `0009-stickers-from-the-keyboard.md`: a Stickers button brings back the phone's own stickers, beside the emoji picker | Accepted |
| 0010 | `0010-loser-starts-next-round.md`: the loser starts the next round, or the next player clockwise if they're out | Accepted |
| 0011 | `0011-a-joker-for-the-whole-game.md`: an optional wild number (first called the Joker), picked before the game, is wild until the game is over | Accepted |

## Writing a new one

Name it `docs/adr/NNNN-short-title.md` with the next number, create its Project Docs page in Notion first, and add a row above. Each record has:
- a title with its number, and a line with the date and status (Proposed, Accepted, or Replaced by NNNN)
- **Context:** the problem and what pushed us to decide
- **Decision:** what we chose, in a sentence or two
- **Consequences:** what gets easier, what gets harder, and what we gave up
