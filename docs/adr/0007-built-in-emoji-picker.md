# 0007. A built-in emoji picker for cup stickers

Date: 2026-12-30 · Status: Accepted. Keyboard stickers are back, see 0009.

## Context
The sticker sheet had a text box that waited for the phone's emoji keyboard. Players had to tap the box, switch keyboards and find an emoji, and it worked differently on every device. A web page can't open the emoji keyboard itself. Rattle had the same problem and solved it with its own picker.

## Decision
Use Rattle's picker: an Emoji button opens a panel with more than 600 emoji, in categories, with an optional search. The list is part of the game and the device's own emoji font draws it. The code is copied into `src/ui/emojipicker.js`, following decision 0002.

## Consequences
- Picking an emoji is the same on a phone, a tablet and a computer, and works offline.
- The list is a selection, not every emoji. New ones are added by hand, in both games.
- Stickers from the phone's keyboard, such as Memoji, can't be added from the keyboard any more. Photos still work, and on a computer so does pasting.
- Stickers are still made and saved as decision 0005 says.
