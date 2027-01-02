# Liar's Dice 🎲🥤

Our family's Liar's Dice. Everyone plays on their own phone: roll your dice, hide them under your party cup, and bluff. It has the same dice, sounds and game-night look as **Pass & Roll**, and it works offline once it's been opened.

**▶ Play it: https://bearhenson.github.io/liars-dice/**

On iPhone or iPad, open the link in Safari, tap **Share**, then **Add to Home Screen**. It then works offline. On a computer, Chrome and Edge offer **Install app**.

---

## Features
- **Pick your number of dice before the game.** Use − and + (1 to 10 dice each). A new game starts with 5, then remembers what you used last.
- **Players at the table.** Before the game, set how many are playing (2 to 10, including you) and tap Start. If you like, open **Names and who starts** first and type the names: yours, then everyone else going clockwise, first the person on your left, last the person on your right. Left blank, you show as "Me" and the others as "Player 2" and so on. Then pick **who starts round 1** (you, unless you pick someone else). Players sits right next to the dice count. On the table, **Players and names** lets you change the number of players until the first die is lost, and fix names any time. Drag a name by its handle to rearrange the order, any time: the circle moves as you drag, and everyone keeps their dice and their turn to start.
- **Once the game starts you can only lose dice.** When a round ends, tap **Round over**, then who lost, then who won (one of the two players next to the loser), so a mis-tap never costs a die. If it was you, one die hops off the table. Lose them all and you're out: no more rolling, but you can keep ending rounds for the others until someone wins.
- **The table: everyone's dice.** The **Round** strip above your dice shows the round and how many dice are left around the table; tap it to see everyone in a circle with their dice over their heads and the totals in the middle. You can end a round here too: tap whoever lost and then who won. Their die comes off, the round goes up, and the loser (or, if they're out, the next player clockwise) is marked **Starts** (play goes clockwise). At the start of each round, the name of whoever starts comes up big for a couple of seconds, then fades; tap to skip it. Losing your own die on either screen counts once on both. **Undo** takes back the last round. Players with no dice are greyed out, and the last player with dice wins, with their name on the screen and a shower of dice. Every round loses exactly one die, so the round is always dice lost + 1: call out "Round 5, 21 dice" now and then to check every phone agrees.
- **One roll per round.** After you roll, Roll (and the shake) waits until the round ends, when someone loses a die. Then it's time to roll again. If you rolled by accident, tap **Rolled by mistake?** beside Round over. It's an exception, only for mistakes, so it asks first and reminds you to tell the table; then you can roll once more.
- **Tap your dice to cover them** after a roll.
- **Play with a wild number**, if you like. Before the game, open **Wild number** under Start game and pick one from 1 to 6. It counts as any number until the game is over. Everyone picks the same one on their own phone. "3s are wild" (or whichever you picked) stays on the screen all game, and any of your dice that land on it turn gold, with stars for pips. A new game keeps your pick until you change it.
- **New game**: the **+** button, just left of Settings. It always asks "Start a new game?" first, and keeps your players and names.
- **Settings** (the gear, top right) has the rest.
- **Text size** in Settings: Normal, Large or Largest, for anyone who finds the words hard to read. It changes every screen, and each phone keeps its own.
- **Pick your colors** in Settings: dice and cup each come in red, blue, green, orange, black, white and purple, and the cup also comes in teal, pink and plum. The pips are black or white, whichever is easiest to read on that color. The little dice above the table match your dice.
- **Table background** in Settings: classic green, dark red, dark green, black, dark blue or purple felt, four Space and four Nature pictures, or **My photo** for one of your own. It shows under your dice and in the middle of the table view. Your photo stays on your phone.
- **Cup stickers** in Settings: put up to 5 on your cup, from an emoji, a photo or your phone's own stickers. Tap Emoji to choose from more than 600, in categories you can search, with no emoji keyboard needed. Tap Stickers to open your phone's keyboard, where your stickers and Memoji are, and tap one. On a computer you can also paste an emoji or a picture. Drag to move them, and make them bigger, smaller or turned. They bend around the cup like real ones. They go upside down when the cup does; turn on **Keep stickers right side up** to see them the right way up every time. They're saved only on your phone.
- **Real 3D dice with physics**, from Pass & Roll: the cup rises, rattles and tips, and the dice pour out, tumble, bounce off the walls and knock into each other, each one its own way. Clacking dice sounds.
- **Roll** with the button: tap it for a quick roll, or **hold it to keep shaking**. The cup rattles for as long as you hold, and the dice pour out when you let go. Every round waits for you to roll, round 1 too.
- **Shake to roll** (Settings: Off, Light or Hard; starts Off). Shake your phone like the cup: the cup comes out and rattles for as long as you shake (there's no time limit), and when you stop, it tips and the dice pour out. A harder shake throws harder. It takes two strong jolts to start, so passing the phone around or setting it down won't roll by accident. iPhones ask once for permission to use motion.
- **The party cup** (red unless you pick another color). Tap **Cover** and your dice huddle together and the cup slaps down over them (with a thump). **Tap the cup** (or Lift cup) to lift it. **Hold to peek**: press and hold the button (or the cup) and the cup rises clear of your dice, then covers them again when you let go.
- **Cover after every roll** (Settings): the cup comes down as soon as the dice stop. It starts on; turn it off to see your dice until you cover them.
- **How to play** in Settings.
- **Sound** on/off and **Calm motion** (less flying around) in Settings.
- Remembers your game and settings if the page is closed.
- Portrait or landscape, phone to desktop. Big buttons, and a bigger table and dice on a bigger screen.
- **Works offline** and can be added to the home screen (Safari → Share → Add to Home Screen).

## Run it on your computer
```
npm start      # then open http://localhost:8000
npm test       # check the dice rules, the table rules, dice physics, shake detection and that pips and small text are readable
```
Nothing to install beyond Node.js and Python 3.

## Updating the live game
Changes pushed to `main` on GitHub go live at the link above within a minute or two. Bump `CACHE` in `sw.js` with every change so phones pick up the update.

## Where things are
- What's next: [`docs/ROADMAP.md`](docs/ROADMAP.md)
- How it looks and why: [`docs/DESIGN.md`](docs/DESIGN.md)
- How it's built: [`ARCHITECTURE.md`](ARCHITECTURE.md), and what changed: [`CHANGELOG.md`](CHANGELOG.md)
- Notes for Claude Code: [`CLAUDE.md`](CLAUDE.md)
