# 0011. A Joker for the whole game

Date: 2027-01-01 · Status: Accepted

**Renamed 2027-01-01:** the game now calls it the wild number, as in "3s are wild", because that's the usual term for dice. The decision is the same.

## Context
After the first family play test, Scott asked for the way of playing where one number is wild for the whole game, not for one roll. It should be clear on the screen which number it is, and which of your dice are Jokers.

## Decision
Before the game you can pick a Joker, 1 to 6, or play without one (the default). It counts as any number and stays the same until the game is over. Each phone is set by hand, like the players and the dice count, so everyone picks the same number. Dice that land on it turn gold, with stars for pips.

## Consequences
- The Joker can't change once the game starts. To fix a wrong pick, start a new game. A new game keeps the last pick, so the next one can be changed or turned off.
- Phones don't talk to each other, so one could have a different Joker. The table view says which Joker every phone should have.
- Bidding stays out loud, so the game doesn't count Jokers in a bid for you, or say whether you can bid on the Joker's own number.
