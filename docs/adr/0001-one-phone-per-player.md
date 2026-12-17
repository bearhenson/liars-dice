# 0001. Each phone is one player's dice and cup

Date: 2026-12-15 · Status: Accepted

## Context
Liar's Dice needs every player to have hidden dice. The family plays around one table, often offline, and a shared online table would need a server, accounts or pairing.

## Decision
Each player uses their own phone as their dice and cup. The app only knows that player's dice: roll, cover, peek, and put a die in after losing a challenge. Bids and challenges happen out loud, as with real cups.

## Consequences
- No server, network or sign-in, so it works anywhere, offline, for free.
- The app can't check bids or reveal everyone's dice at once on a challenge; players lift their own cups.
- Playing together online (a shared table, shared bids) is on the roadmap, and would need a Cloudflare Worker (Tier 2 in the hosting strategy) and a new decision record.
