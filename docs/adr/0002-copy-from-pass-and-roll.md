# 0002. Copy Pass & Roll's dice, physics and sounds

Date: 2026-12-15 · Status: Accepted

## Context
Pass & Roll, the family's dice game, already has 3D dice, tested physics, sounds and a game-night look that the family likes. Sharing that code would mean a package or a build step, which both games avoid.

## Decision
Copy the files Liar's Dice needs (`physics.js`, the dice sounds, the look) into this repo. Pass & Roll stays a separate project, and we never change it from here.

## Consequences
- Liar's Dice got working dice on day one, and each game can change without breaking the other.
- A fix in one game doesn't reach the other by itself; copy it across by hand when it matters.
- The physics tests came along too, so the copy stays checked.
