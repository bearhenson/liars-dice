# 0009. Stickers from the phone's keyboard

Date: 2026-12-31 · Status: Accepted

## Context
The emoji picker (decision 0007) replaced the keyboard box, and with it went stickers and Memoji from the phone. Scott asked for stickers as a third choice beside Emoji and Photo. A web page can't open the phone's sticker drawer itself, only the keyboard it lives in. Rattle solved this with a Stickers button.

## Decision
Copy Rattle's Stickers button. It looks like a button but is a typing box in its own small frame: tapping it opens the keyboard and says where the stickers are. Emoji still uses the built-in picker.

## Consequences
- Stickers and Memoji can go on the cup again. They become small pictures saved on the phone, as decision 0005 says.
- It takes two more taps on the keyboard, and what's there depends on the phone.
- Pictures from web addresses are still refused.
