# Liar's Dice design

What the game looks like and how it behaves on screen, as of 23 December 2026 (version 1.5). The README lists every feature, `ARCHITECTURE.md` explains how the code fits together, and this page is the screens and the reasons behind them. The table's first mockup is the design canvas at https://claude.ai/artifact/HYTLqmmJZRqXQx2hZZw788 (it predates 1.4: see "Since the mockup" below).

**Under review:** the 23 December 2026 design audit, `docs/DESIGN-AUDIT.md`, lists what to improve and what is done. This page describes version 1.5, which is being tried locally; version 1.4 is live. The shared bar is `DESIGN-STANDARD.md` in Notion (Project Docs, All projects).

## Principles

- **Your phone is your dice and cup.** Everything on screen is about your own dice; bidding stays out loud at the real table.
- **Game-night look from Pass & Roll:** a deep navy table, warm paper panels, sunny yellow buttons, a coral accent and a party cup in your color.
- **One hand, big targets:** buttons aim for at least 44px and the main ones sit at the bottom, on a 375px-wide phone up to a desktop. (The color swatches fall a little short on small phones; that's in round 2 of the audit.)
- **Mis-taps cost nothing:** losing a die takes two taps (who lost, then who won), and starting over always asks first. Undo takes back the last round.

## The dice screen

- **Top bar:** the **Round** strip (round number and dice left around the table; tap it to open the table), then **+** (New game) and the **gear** (Settings) on the right. The + is greyed out until a game starts.
- **Before the game (start panel):** Dice each (1 to 10, 5 by default, then your last count) and Players (2 to 10, including you) side by side; your own name ("Me" if left blank), then the others typed clockwise ("Your left", "Next", …, "Your right"); a row of chips for **who starts round 1**; then **Start game and roll 🎲**.
- **During the game:** the 3D dice tray, with **Roll** and **Cover** / **Lift cup** below, and **Round over** under them. Round over asks who lost, then who won, for any player. When the game ends, a card names the winner and offers **Play again**.
- **One roll per round:** after you roll, the Roll button goes away and shaking does nothing, until someone loses a die. Flick to roll is off for now, because it was too easy to do by accident on a phone. Once your dice are covered, its place is taken by **Hold to peek**.
- **The cup:** tap the dice (or Cover) and the cup slaps down; tap the cup (or Lift cup) to lift it. Hold the cup or **Hold to peek** and the cup rises clear of every die; it drops when you let go or leave the app.
- **The cup's look:** light comes from the left. The rim, base and rings are all drawn from one cone shape seen a little from above, with a soft shine on the left, shade on the right and a little light bouncing back at the edge.
- **Out of dice:** **Round over** and **See the table** stay, so you can keep the count for the others. A new game always asks first.
- **A new round:** the round and the name of whoever starts it come up big over a dimmed screen for 2 seconds, then drift up and fade. In round 1 your dice roll as it fades. It never blocks a tap, and any tap or key sends it off early. With Calm motion on, it only fades. It doesn't show after Undo or when the game is over.

## The table

- Everyone in a circle, you at the bottom and the others clockwise from your left, each with their dice count over their head. Players who are out are greyed.
- The middle shows the round, the dice in play, and dice lost out of the total. The player who starts the round wears a **Starts** tag.
- To end a round: tap who lost, then pick who won from the two players beside them. That second tap is the confirmation.
- Below the circle: a log of each round, **Undo**, and **Players and names** (players and who starts until the first die is lost; names and their order any time). It starts closed. While it's open, a flatter circle stays at the top of the screen (beside the list on a sideways phone).
- To rearrange, drag a name by its handle, or use the up and down arrow keys on the handle. The other rows make room, the "Your left" to "Your right" labels stay in place, and the circle follows as you drag. Letting go saves it; Escape cancels. The names before the game work the same way, without a circle. With Calm motion on, things jump instead of sliding.

- **On a sideways phone** the circle fills the height on the left and everything else sits on the right. With more than 7 players, or sideways, players show as a count and a name.

## Settings and sheets

- While a sheet or the table is open, the dice screen underneath is switched off.
- **Settings** (the gear) is a bottom sheet: dice color, cup color, Cup stickers, Shake to roll (Off, Light, Hard), Cover after every roll (on by default), Sound, Calm motion, How to play.
- **Cup stickers** opens from Settings, with a back button. A big upright cup is where you drag stickers (or use the arrow keys, and Delete to remove one); a small cup beside it shows how they'll look over your dice. Smaller, Bigger, Turn and Remove work on the picked one, which has a dashed ring. Every sticker gets a white edge, so it shows on any cup color. Stickers bend around the cup, live as you drag: narrower toward the edges, following its curve, with the same shading, ridges and shine. **Keep stickers right side up** is here and in Settings once you have a sticker.
- **Start a new game?** is a small sheet with **Yes, start over** and **Keep playing**; Escape or a tap outside keeps playing.

## Since the mockup

The design canvas shows the table as first agreed. Version 1.4 changed: up to 10 dice (5 by default) with no Max dice setting; Players beside Dice each; a who-starts choice before round 1; a gear for Settings; the + New game button; one roll per round; and tap the dice to cover them.
