# Liar's Dice 🎲🥤

Our family's Liar's Dice. Everyone plays on their own phone: roll your dice, hide them under your party cup, and bluff. It has the same dice, sounds and game-night look as **Pass & Roll**, and it works offline once it's been opened.

**▶ Play it: https://bearhenson.github.io/liars-dice/**

On iPhone or iPad, open the link in Safari, tap **Share**, then **Add to Home Screen**. It then works offline. On a computer, Chrome and Edge offer **Install app**.

---

## Features
- **Pick your number of dice before the game.** Use − and + (from 1 up to the Max dice setting). Everyone usually starts with 5.
- **Once the game starts you can only lose dice.** Lost a challenge? Tap **Put a die in (−1)**, then tap again to confirm, so a mis-tap never costs you a die. One die hops off the table. Lose them all and you're out.
- **Max dice** setting in the Menu (1 to 10, default 5). It's locked while a game is on.
- **Pick your colors** in the Menu: dice and cup each come in red, blue, green, orange, black, white and purple. The pips are black or white, whichever is easiest to read on that color. The little dice above the table match your dice.
- **Real 3D dice with physics**, from Pass & Roll: the cup rises, rattles and tips, and the dice pour out, tumble, bounce off the walls and knock into each other, each one its own way. Clacking dice sounds.
- **Roll** with the button, or **flick the table upward** (a faster flick throws harder).
- **Shake to roll** (Menu: Off, Light or Hard; starts Off). Shake your phone like the cup: the cup comes out and rattles for as long as you shake, and when you stop, it tips and the dice pour out. A harder shake throws harder. It takes two strong jolts to start, so passing the phone around or setting it down won't roll by accident. iPhones ask once for permission to use motion.
- **The party cup** (red unless you pick another color). Tap **Cover** and your dice huddle together and the cup slaps down over them (with a thump). **Tap the cup** (or Lift cup) to lift it. **Press and hold the cup to peek**: the front tips up while you hold it, and it covers them again when you let go.
- **Cover after every roll** (Menu): the cup comes down as soon as the dice stop.
- **How to play** in the Menu, plus **New game** (asks first during a game).
- **Sound** on/off and **Calm motion** (less flying around) in the Menu.
- Remembers your game and settings if the page is closed.
- Portrait or landscape, phone to desktop. Big buttons.
- **Works offline** and can be added to the home screen (Safari → Share → Add to Home Screen).

## Run it on your computer
```
npm start      # then open http://localhost:8000
npm test       # check the dice rules, dice physics, shake detection and that pips are readable on every color
```
Nothing to install beyond Node.js and Python 3.

## Updating the live game
Changes pushed to `main` on GitHub go live at the link above within a minute or two. Bump `CACHE` in `sw.js` with every change so phones pick up the update.

## Where things are
- What's next: [`docs/ROADMAP.md`](docs/ROADMAP.md)
- Notes for Claude Code: [`CLAUDE.md`](CLAUDE.md)
