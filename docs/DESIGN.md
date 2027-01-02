# Liar's Dice design

What the game looks like and how it behaves on screen, as of 31 December 2026 (version 1.10). The README lists every feature, `ARCHITECTURE.md` explains how the code fits together, and this page is the screens and the reasons behind them. The table's first mockup is the design canvas at https://claude.ai/artifact/HYTLqmmJZRqXQx2hZZw788 (it predates 1.4: see "Since the mockup" below).

**Design review:** the 23 December 2026 design audit, `docs/DESIGN-AUDIT.md`, lists what to improve and what is done. This page describes version 1.10. The shared bar is `DESIGN-STANDARD.md` in Notion (Project Docs, All projects).

## Principles

- **Your phone is your dice and cup.** Everything on screen is about your own dice; bidding stays out loud at the real table.
- **Game-night look from Pass & Roll:** a deep navy table, warm paper panels, sunny yellow buttons, a coral accent and a party cup in your color.
- **One hand, big targets:** buttons aim for at least 44px and the main ones sit at the bottom, on a 375px-wide phone up to a desktop. Small text on paper is at least 4.5 to 1, and the keyboard focus ring is dark on paper and yellow on the night sky.
- **Mis-taps cost nothing:** losing a die takes two taps (who lost, then who won), and starting over always asks first. Undo takes back the last round.

## The dice screen

- **Top bar:** the name of the game, then **+** (New game) and the **gear** (Settings). The + is greyed out until a game starts. Under it, during a game, the **Round** strip (round number and dice left around the table; tap it to open the table) and your own dice count.
- **Before the game (start panel):** Dice each (1 to 10, 5 by default, then your last count) and Players (2 to 10, including you) side by side, with **Start game 🎲** right below. Under that, a folded **Names and who starts** row says what you used last time. Open it for your own name ("Me" if left blank), the others typed clockwise ("Your left", "Next", …, "Your right"), and a row of chips for **who starts round 1**. Start stays in view while you scroll through the names.
- **The wild number:** a folded **⭐ Wild number** row sits right under Start game and says whether it's off or which number is wild. Open it for **No wild number** and six gold dice with stars for pips. During the game a gold tag beside your dice count says it in words, such as "3s are wild", and the same words come up with a gold die under the name of whoever starts each round. Dice that land on the wild number turn gold all over, with stars and a glow on the felt, so it isn't only the color that tells you and they stand out from every dice color. They turn gold only once they stop, so a tumbling die never gives itself away, and they're gold again whenever you peek.
- **During the game:** the 3D dice tray, with **Roll** and **Cover** / **Lift cup** below, and **Round over** under them. Round over asks who lost, then who won, for any player.
- **Shaking:** hold Roll and the cup keeps rattling until you let go, then the dice pour out. The button stays pressed in, and the line above it says "Keep holding… let go to pour them out!". Nothing else on the screen responds until the dice are out. Shaking the phone (when Shake to roll is on) works the same way, and there's no time limit on either, because everyone shaking at once is half the fun. A quick tap still gives one short rattle and a roll.
- **One roll per round:** after you roll, the Roll button goes away and shaking does nothing, until someone loses a die. Flick to roll is off for now, because it was too easy to do by accident on a phone. Once your dice are covered, its place is taken by **Hold to peek**.
- **Rolled by mistake?** is the one exception. It shows beside Round over after you roll, as underlined text so it's quieter than the buttons. It opens a sheet, **Unlock your roll?**, with "Only for mistakes" in a pink box and a reminder to tell the table first. **Keep my roll** is the big yellow button; **It was a mistake, unlock** brings Roll back for one more roll. Escape or a tap outside keeps your roll.
- **The cup:** tap the dice (or Cover) and the cup slaps down; tap the cup (or Lift cup) to lift it. Hold the cup or **Hold to peek** and the cup rises clear of every die; it drops when you let go or leave the app.
- **The cup's look:** light comes from the left. The rim, base and rings are all drawn from one cone shape seen a little from above, with a soft shine on the left, shade on the right and a little light bouncing back at the edge.
- **Out of dice:** **Round over** and **See the table** stay, so you can keep the count for the others until someone wins. There's no Roll. A new game always asks first.
- **A new round:** the round and the name of whoever starts it come up big over a dimmed screen for 2 seconds, then drift up and fade. Nobody's dice roll by themselves, not even in round 1: until your first roll, Roll is the only button beside Round over, because there's nothing to cover yet. It never blocks a tap, and any tap or key sends it off early. With Calm motion on, it only fades. It doesn't show after Undo.
- **Winning:** the winner's name comes up the same way, for about 3 seconds, while little dice in every color rain down, with fireworks if it's you and a fanfare if it isn't. The cup lifts by itself. Then a trophy card names the winner and offers **Play again**. With Calm motion on, a few dice fade in and out in place, with three soft notes.
- **Fitting the screen:** the table gets whatever height the buttons don't need, so the main buttons are always in view. Upright, the buttons sit under the table. Sideways or on a wide screen, the table is on the left and everything else is on the right; on a sideways phone the table has the full height. Dice grow up to 96px on an iPad or Mac.

## The table

- Everyone in a circle, you at the bottom and the others clockwise from your left, each with their dice count over their head. Players who are out are greyed.
- The middle shows the round, the dice in play, and dice lost out of the total. The player who starts the round wears a **Starts** tag.
- To end a round: tap who lost, then pick who won from the two players beside them. That second tap is the confirmation.
- Below the circle: a log of each round with **Undo** beside it (it names the round it takes back), and **Players and names** (players and who starts until the first die is lost; names and their order any time). It starts closed. While it's open, a flatter circle stays at the top of the screen (beside the list on a sideways phone).
- To rearrange, drag a name by its handle, or use the up and down arrow keys on the handle. The other rows make room, the "Your left" to "Your right" labels stay in place, and the circle follows as you drag. Letting go saves it; Escape cancels. The names before the game work the same way, without a circle. With Calm motion on, things jump instead of sliding.
- **On a sideways phone** the circle fills the height on the left and everything else sits on the right. With more than 7 players, sideways, or on a short screen, players show as a count and a name.
- Names are never cut off: two words take two lines, and a long word gets smaller letters. On an upright iPad the circle, counts and names are all bigger.

## Settings and sheets

- While a sheet or the table is open, the dice screen underneath is switched off.
- **Text size** makes every word, number and name 20% (Large) or 40% (Largest) bigger. Sizes are in rem, so new text follows by itself. Buttons keep their places; on a phone the dice table gives up some height, and the table view drops its "lost of" line. Names around the circle grow only as far as there's room, least with 8 to 10 players.
- **Settings** (the gear) is a bottom sheet on a phone, and a two-column panel in the middle of the screen on an iPad sideways or a Mac. **Done** is always in view. It has Text size (Normal, Large, Largest), dice color, cup color, Table background, Cup stickers, Shake to roll (Off, Light, Hard), Cover after every roll (on by default), Sound, Calm motion, How to play. If an iPhone won't share its motion, Shake to roll says why and how to allow it.
- **Table background** shows its choices as they look: six felts, then **My photo**, **Space** and **Nature**. Space and Nature open a row of four pictures and start with the first. My photo opens the phone's photo picker, then shows the photo. Every choice changes the table straight away. Dice keep their own edge and shadow, so they stand out on any felt or photo, and in the table view the totals sit on a dark disc over a picture.
- **Cup stickers** opens from Settings, with a back button. A big upright cup is where you drag stickers (or use the arrow keys, and Delete to remove one); a small cup beside it shows how they'll look over your dice. Smaller, Bigger, Turn and Remove work on the picked one, which has a dashed ring. **Emoji** opens the same picker as Rattle: a panel with categories, a search box and big buttons, where one tap adds the sticker. The keyboard stays away until you tap Search, and Escape or ✕ closes it and returns to the Emoji button. **Photo** opens the phone's photos. **Stickers** opens the phone's keyboard and says where to tap next, because a web page can't open the sticker drawer itself. Every sticker gets a white edge, so it shows on any cup color. Stickers bend around the cup, live as you drag: narrower toward the edges, following its curve, with the same shading, ridges and shine. **Keep stickers right side up** is here and in Settings once you have a sticker.
- **Start a new game?** is a small sheet with **New game** and **Cancel**; Escape or a tap outside cancels. The + is the only way to it.

## Since the mockup

The design canvas shows the table as first agreed. Version 1.4 changed: up to 10 dice (5 by default) with no Max dice setting; Players beside Dice each; a who-starts choice before round 1; a gear for Settings; the + New game button; one roll per round; and tap the dice to cover them.
