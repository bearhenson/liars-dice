# 0008. Table backgrounds

Date: 2026-12-31 · Status: Accepted

## Context
Scott asked for the same felt colors as Rattle and a background of his own for the table. Rattle already has both, with four Space and four Nature pictures. Liar's Dice has to work offline and makes no network calls.

## Decision
Copy Rattle's backgrounds, following decision 0002: the five felts beside the classic green, and the eight pictures, kept in `backgrounds/` and saved for offline play. "My photo" is one photo, shrunk and kept on the phone.

## Consequences
- Backgrounds work on a plane, and nothing is uploaded or fetched while playing.
- The game is about 1 MB more to download. Adding a picture means a file in `backgrounds/` and a line in `backgrounds.js`, `sw.js` and `CREDITS.md`.
- The pictures keep their own terms (NASA, and the Unsplash License).
- Choosing a felt or another picture replaces the photo, so it has to be picked again.
