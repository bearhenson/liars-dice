# Roadmap

## ✅ Version 1: Roll and hide (done)
- Roll your dice with the same 3D physics, sounds and dice as Pass & Roll
- A red party cup that shakes and pours the dice, then covers them; tap to lift, press and hold to peek
- Pick how many dice before the game starts (1 up to the Max dice setting); only lose dice after it starts
- Max dice setting (1 to 10, default 5) in the Menu
- Works offline and can be added to the home screen
- Online at https://bearhenson.github.io/liars-dice/ (GitHub Pages, like Pass & Roll)

## 🥤 Cups
- [ ] **Customizable cups**: pick your cup's color and style (blue party cup, leather dice cup, clear plastic, team colors…). Cup colors already live in one place, `CUPS` in `src/ui/cups.js`, so a new cup is mostly a new color set plus a picker in the Menu.
- [ ] Decorate your cup: your initials, a sticker or an emoji
- [ ] Shake the phone to rattle the cup (like Pass & Roll's Shake to roll)

## 🎲 Game
- [ ] Undo a lost die (in case of a mis-tap), until the next roll
- [ ] Bid helper: show the current bid ("three twos") and what the next bid could be
- [ ] Wild ones option (1s count as any number), a common house rule
- [ ] Odds helper: how likely a bid is, given your own dice
- [ ] Different dice colors

## 🌐 Together
- [x] Put it online with GitHub Pages so anyone with the link can play
- [ ] Play together online: everyone's phone joins one table, bids are shared, and all the cups lift at once on a challenge
