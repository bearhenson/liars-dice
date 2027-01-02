# Roadmap

## ✅ Version 1: Roll and hide (done)
- Roll your dice with the same 3D physics, sounds and dice as Pass & Roll
- A red party cup that shakes and pours the dice, then covers them; tap to lift, press and hold to peek
- Pick how many dice before the game starts (1 up to the Max dice setting); only lose dice after it starts
- Max dice setting (1 to 10, default 5) in the Menu
- Works offline and can be added to the home screen
- Online at https://bearhenson.github.io/liars-dice/ (GitHub Pages, like Pass & Roll)

## ✅ Version 1.1: Colors (done)
- Pick your dice color and cup color in the Menu: red, blue, green, orange, black, white or purple
- Pips are black or white, whichever reads best on that color (checked by a test)
- Up to 10 dice (Max dice in the Menu; 5 is still the default)

## ✅ Version 1.2: Shake to roll (done)
- Shake your phone like the cup: it rattles while you shake and pours when you stop (Menu: Off, Light, Hard)

## ✅ Version 1.3: The table (done)
- Set the players at the table and, optionally, their names going clockwise from your left
- See everyone in a circle with their dice, the round, and the dice left in play
- End a round by tapping who lost and who won; the winner starts the next round; Undo takes it back

## ✅ Version 1.4: Table fixes (done)
- Players sit next to Dice each before the game, with names below; set them on the table until the first die is lost
- 1 to 10 dice each on the start screen (5 by default); the Max dice setting is gone
- Pick who starts round 1
- One roll per round, and tap your dice to cover them
- A gear for Settings, and a + button for New game that always asks first

## ✅ Version 1.5: Stickers, names and a rounder cup (done)
- Stickers on your cup that bend around it: an emoji, a photo or a sticker from your phone
- Drag names to rearrange the table, and type your own name ("Me" if you don't)
- Each round opens with the name of whoever starts
- End any round from the dice screen, whoever lost
- Hold to peek shows every die, and Cover after every roll starts on
- Fixes for sideways phones, from the December 2026 design review

## ✅ Version 1.6: Bigger table, easier start (done)
- Round 2 of the design review (items 8 to 16 in `docs/DESIGN-AUDIT.md`): Start closer to the top, a bigger table on iPad and Mac, a real winner moment, clearer small text and bigger buttons

## ✅ Version 1.7: Unlock an accidental roll (done)
- Rolled by mistake? lets you roll once more in a round, with a clear note that it's only for mistakes

## ✅ Version 1.8: Keep shaking (done)
- Hold Roll, or keep shaking your phone, and the dice rattle in the cup for as long as you like
- Round 1 waits for everyone to roll or shake

## ✅ Version 1.9: Easier emoji stickers (done)
- Tap Emoji to pick a sticker from a searchable list, the same picker as Rattle

## ✅ Version 1.10: Your own table (done)
- Felt colors, Space and Nature pictures or your own photo for the table
- A Stickers button for your phone's own stickers and Memoji
- Teal, pink and plum cups

## ✅ Version 1.11: The loser starts (done)
- Whoever loses a round starts the next one, or the next player clockwise if they're out

## ✅ Version 1.12: Bigger text (done)
- A Text size setting: Normal, Large or Largest

## ✅ Version 1.13: The Joker (done)
- Pick a number before the game that's wild until the game is over; your Jokers turn gold, with stars

## ✅ Version 1.14: Wild (done)
- The Joker is now called the wild number, as in "3s are wild"

## 🥤 Cups
- [x] Customizable cup colors (10 colors, in Settings)
- [ ] More cup styles: leather dice cup, clear plastic, team colors… Cup colors live in `CUPS` in `src/ui/cups.js`, so a new color is one new entry there.
- [x] Stickers on your cup: an emoji, a photo or a sticker from your phone
- [ ] Your initials on your cup
- [x] Shake the phone to rattle the cup: Shake to roll (Menu)

## 🎲 Game
- [x] Undo a lost die (in case of a mis-tap): Undo on the table
- [ ] Bring back flick to roll as a setting (turned off in 1.5: too easy to do by accident)
- [ ] Bid helper: show the current bid ("three twos") and what the next bid could be
- [x] Wild number: pick one, 1 to 6, before the game
- [ ] Odds helper: how likely a bid is, given your own dice
- [x] Different dice colors (7 colors, in the Menu)

## 🌐 Together
- [x] Put it online with GitHub Pages so anyone with the link can play
- [ ] Play together online: everyone's phone joins one table, bids are shared, and all the cups lift at once on a challenge
