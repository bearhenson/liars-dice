# 0006. An accidental roll can be unlocked

Date: 2026-12-23 · Status: Accepted

## Context
Each player gets one roll per round, and the game locks rolling until the round ends. If someone rolls by accident, they were stuck with it.

## Decision
After a roll, a quiet "Rolled by mistake?" button sits beside Round over. It always asks first, says it is only for mistakes, and asks the player to tell the table. Saying yes gives one more roll in the same round, and that roll locks again.

## Consequences
- One roll per round is still the rule. This is the only exception.
- The game can't tell a mistake from a bad roll, and other phones aren't told, so it relies on players being honest.
- There is no limit on how often it can be used.
