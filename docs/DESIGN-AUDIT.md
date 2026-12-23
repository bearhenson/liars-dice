# Liar's Dice design audit

23 December 2026, version 1.4 (commit 38ec3ad). This is a review and a list of suggestions. Scott chose rounds 1 and 2 on 23 December 2026. Each is tried locally before anything goes to `main`.

**Round 1 (items 1 to 7) is live in version 1.5**, after Scott tried it. Checked in Chromium at all ten sizes with 5 dice and 4 players, and on phones with 10 of each: every die shows while peeking, every setup control can be reached, no names or counts overlap on the table, and a round can be ended from the dice screen whoever lost. Real iPhone and iPad checks are still to do.

**Round 2 (items 8 to 16) is built as version 1.6 and ready for Scott to try.** It is not live yet. Checked in Chromium at ten sizes: Start is in view at every one, no button is under 44px, no names or counts overlap with 7 or 10 players, and peeking shows all 10 dice. The dice grew from 64 to 96px on an iPad or a full Mac window, and from 32 to 62px on a sideways iPhone 13 mini. One exception: at 295px high, the Cancel link under "Who lost a die?" needs a small scroll. Item 17, a VoiceOver pass and larger text are for later.

## Verdict

The game has real charm: the felt tray, the physics, the party cup and the paper panels feel like game night, and mis-taps are well protected on the main path. Keep all of that. Two things hold it back. Some core moments don't work as intended (peeking doesn't show your dice, and a phone turned sideways breaks setup and the table), and the dice screen doesn't tell you what to do next when a round ends or the game is over.

## How it was checked

- Played setup, roll, cover, peek, losing a die, the table, Undo, going out, winning, New game and Settings in Chromium.
- Sizes: iPhone 13 mini (375 × 812 and 812 × 375, and 635 and 295 high to stand in for Safari's bars), 320 × 568, 440 × 956, iPad mini 6 (744 × 1133 and 1133 × 744), a 507-wide iPad window, and MacBook windows of 1440 × 800 and 900 × 600.
- Stress: 1 to 10 dice, 2 to 10 players, long names, text at 200%, Calm motion, keyboard only.
- Judged against Scott's DESIGN-STANDARD, Apple's Human Interface Guidelines (accessibility, layout, games, alerts, sheets, motion) and WCAG 2.2 AA contrast.
- Not checked: a real iPhone or iPad, Safari itself, VoiceOver, real shaking, sound, and the notch's safe areas. The automatic tests pass.

## Fix first: things that don't work

1. **Peek doesn't show your dice.** Holding the cup tips it, but the middle of every die stays behind it, with 3, 5 and 10 dice, and with the phone sideways. With Calm motion on, the cup doesn't move at all. The only way to check your dice is Lift cup, which shows everyone. Suggestion: raise the cup clear of the dice while you hold it, and drop it the moment you let go. In code: `.peek .lid` and the `.calm .lid` rule in `styles.css`.
2. **On a sideways phone you can't set the dice or the players.** At 812 × 375 the setup panel runs off the top of the screen, where scrolling can't reach, so the Dice each and Players buttons can't be tapped. The panel also covers the gear. Suggestion: start the panel at the top and let it scroll, with Start always in view.
3. **On a sideways phone the table is unreadable.** The circle shrinks to about 195px, so players, names and the total sit on top of each other. Suggestion: put the circle on the left at full height, and who won, the log and Undo on the right.
4. **"New game" after you're out wipes the table without asking.** The others are still playing, and the big yellow button throws away the round and everyone's dice, with no Undo. Suggestion: make View the table the main button, and ask before starting over while the game is still going.
5. **When someone else loses the round, the dice screen is a dead end.** Roll is grey and says Rolled, and the only other choice is "Lost a challenge? Put a die in", which isn't you. You have to know to open the Round strip and tap the loser before you can roll again. In a 4-player game that is most rounds. Suggestion: one **Round over** button that asks who lost, then who won, right on the dice screen. The two-tap protection stays.
6. **Changing the number of players after you roll gives you a second roll.** It breaks the one-roll-per-round rule. Suggestion: keep the roll when players change.
7. **The game keeps running behind Settings.** With a keyboard, Tab goes to the buttons behind the sheet and Enter covers or lifts your dice there. Suggestion: switch off everything behind an open sheet, move focus into it, and return it on close.

## Make it better: flow and layout

8. **Start is a long scroll away.** On an iPhone 13 mini with 4 players, the Start button begins 1,058px down an 812px screen. Suggestion: keep Dice each and Players side by side, as Scott asked, with Start right below them, and fold names and who starts into one "Names and who starts" row that remembers what you used.
9. **Winning falls flat.** The strip says "You win!" but the dice screen still says "Tap your dice to cover them", with Rolled, Cover and Put a die in. Suggestion: a proper winner moment on the dice screen, with dice confetti, a sound (quieter with Calm motion), the winner's name and Play again.
10. **Sideways, the dice get small.** They drop from 54px upright to 32px sideways, and 30px with Safari's bars, on a tray about 100px high. Suggestion: move the Round strip and dice count over to the button side and give the tray the full height.
11. **iPad and Mac show a stretched phone.** iPad upright leaves the bottom third empty; on a Mac the hint is far from the dice and Settings is a phone-width sheet that hides Done. Suggestion: a bigger tray and dice on big screens, the hint and buttons grouped with the tray, and Settings as a centered two-column panel.
12. **The table hides what you came for.** In round 1 the players form is open by default and pushes Undo to 1,187px down. Names cut off after about 8 letters though 12 are allowed. With 10 players the names and counts touch. Suggestion: keep the form closed, show Undo beside the log, and let names wrap or shrink. (The form now starts closed, done with drag to rearrange; the rest is still to do.)
13. **New game lives in two places and behaves two ways.** The + asks in a sheet; Settings changes its label to "Tap again to start over". Suggestion: keep the + and remove the one in Settings. Rename the choices New Game and Cancel, because Apple advises against "Yes" and "Keep playing" style answers.
14. **Settings jumps to the top.** Changing a switch near the bottom scrolls the sheet back up. If an iPhone refuses motion access, Shake to roll just stays Off with no explanation. Suggestion: keep your place, and say in a line why shake is unavailable.

## Accessibility and polish

15. **Small grey text is a little too light.** Notes and labels on the paper panels measure 3.9 to 4.45 to 1; the target is 4.5. The yellow focus ring on paper is only 1.5 to 1. Suggestion: one darker grey and a dark ring on paper.
16. **Some buttons are under 44px.** The dice and player steppers are 41px wide on an iPhone mini, 30px sideways and 28px at 320 wide; the color swatches are 40 to 41px. At 200% text the steppers collide. Suggestion: stack or widen them when space is tight.
17. **The phone's Reduce Motion setting is ignored.** Calm motion is the only switch. This was a deliberate choice, shared with Rattle, so it is Scott's call. Suggestion: follow the phone the first time, and let Calm motion override it.

## Choices for Scott

- **Cover after every roll, on by default?** Today your dice sit face up until you tap. Once peek works, covering automatically is safer for a bluffing game. This changes a default. (Scott said yes on 2026-12-23; done.)
- **Items 5 and 13** rework buttons added in 1.3 and 1.4; items 8 and 12 keep the 1.4 placement but fold part of it away.

## Recommended order

- **Round 1:** items 1 to 7.
- **Round 2:** items 8 to 14, plus the cheap contrast and button-size fixes in 15 and 16.
- **Later:** 17, a VoiceOver pass and larger text.

## Done when

- Peek shows every die, 1 to 10 dice, upright and sideways, with and without Calm motion.
- At 375 × 635 and 812 × 295, every main button can be reached and nothing overlaps, with up to 10 players.
- Any round can be ended from the dice screen, whoever lost.
- No single tap can lose a game in progress.
- Scott has tried it on his iPhone 13 mini, iPad mini 6 and MacBook Air, both ways up.

## References

- [Apple: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Apple: Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Apple: Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games)
- [Apple: Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)
- [Apple: Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- [Apple: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
