# 0003. Offline first, no build step, a pure engine

Date: 2026-12-15 · Status: Accepted

## Context
Family members of different skill levels build this with Claude Code, and it's played on trips with no signal. Pass & Roll set these rules and they've worked well.

## Decision
- Plain HTML, CSS and JavaScript ES modules, with no build step or npm packages. `npm start` serves it.
- Offline first: no network calls, and every file is cached by `sw.js`, whose `CACHE` is bumped on every change.
- `src/engine/` stays pure: no DOM, no storage, and randomness only through an `rng` parameter. Every rule has a test.

## Consequences
- Anyone can open, read and run it, and it works on a plane.
- Forgetting to bump `CACHE` leaves phones on the old version, so it's part of every change.
- Rules can be tested without a browser, but anything visual or motion-based is checked by hand (see TESTING.md).
