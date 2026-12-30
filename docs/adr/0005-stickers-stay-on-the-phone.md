# 0005. Cup stickers are pictures kept on the phone

Date: 2026-12-23 · Status: Accepted. The keyboard box is replaced by 0007.

## Context
Players want stickers on their cup: an emoji, one of their own photos, or a sticker from the phone. A web page can't open the phone's emoji or sticker library itself. Only the keyboard can, and only into a text box.

## Decision
A box in Settings takes whatever the phone's emoji keyboard puts in it, an emoji or a sticker, and photos come from the phone's own picker. Each one is made into a small picture with a white edge and saved on that phone. Nothing is uploaded, and pictures from web addresses are refused.

## Consequences
- Photos stay private, and stickers work offline.
- One kind of sticker to draw, move and save, whatever it started as.
- Up to 5 stickers, about 288 pixels each, so they fit in the browser's storage.
- Stickers don't follow you to another phone, and clearing the browser's data removes them.
- Whether stickers show up in the keyboard depends on the phone and its version. Pasting a picture is the backup.
