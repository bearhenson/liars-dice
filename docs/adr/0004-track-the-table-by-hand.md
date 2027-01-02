# 0004. Each phone tracks the whole table by hand

Date: 2026-12-18 · Status: Accepted (who starts the next round: replaced by 0010)

## Context
Players want to know how many dice are still in play around the table, and who has how many, to judge bids. Each phone only knows its own dice (0001), and there is no server to share the count.

## Decision
Each phone keeps its own copy of the table, entered by hand. Before the game you set the number of players (2 to 10, including you) and, optionally, their names going clockwise from your left, and pick who starts round 1 (you unless you pick someone else). At the end of each round you tap who lost and who won. We follow the family's rules: every round ends with exactly one die lost, the winner of the challenge starts the next round, and play goes clockwise. Everyone starts with the same number of dice.

## Consequences
- Still no server or network, so it works offline for free.
- Because exactly one die goes each round, the round is always dice lost + 1, so players can check their phones agree by calling out the round and the dice left.
- The loser can only have lost to a neighbour still in the game, so "who won" is a choice of two (or one), which is also the confirmation that guards against mis-taps.
- Phones can disagree if someone forgets a round; Undo fixes a mis-tap, but there is no way to sync phones. Playing together online (on the roadmap) would replace this.
- House rules that add or remove more than one die in a round (such as "spot on") would break the round count and need a new record.
