# CrazyGames submission sheet

Everything the developer portal asks for, plus a line-by-line check against the
platform requirements. Upload **`index.html` only** — it is fully self-contained.

## Store metadata

**Title:** Mahjong Solitaire

**Short description (max ~200 chars):**
Classic Mahjong Solitaire with five hand-built layouts. Match free tiles in pairs, clear the layers, and keep an eye on the clock.

**Long description:**
Mahjong Solitaire is the timeless tile-matching puzzle: find two identical tiles,
take them off the board, and clear every layer of the stack.

A tile can only be picked when nothing rests on top of it and at least one of its
long sides is open — so every move changes what becomes reachable next. Plan a
few steps ahead, because a careless pair can close a path you still needed.

- **Five layouts** that grow from a small courtyard to a four-layer dragon stack of 144 tiles.
- **Every deal is solvable** — each board is generated from a real clearing sequence, so a win is always possible.
- **Never stuck** — if a board runs out of moves it reshuffles the remaining tiles automatically.
- **Hint, Undo and Shuffle** to get you out of a corner.
- **Progress is saved** — pick up at the layout you reached, and chase your best time on each one.
- Classic 144-tile set: dots, bamboo, characters, winds, dragons and flowers.
- Mouse, touch or keyboard. No download, no install, no account.

**Instructions (shown on the game page):**
Tap or click a tile to select it, then tap an identical tile to remove the pair.
A tile is free when nothing rests on top of it and its left or right side is open.
Clear all tiles to finish the level. Use Hint, Undo and Shuffle if you get stuck.

**Genre / tags:** Puzzle, Board, Mahjong, Brain, Classic, Casual
**Controls:** Mouse (click), Touch (tap), Keyboard (optional)
**Orientation:** Landscape preferred, portrait supported
**Players:** Single player
**Session length:** 2–15 minutes
**Age rating:** 12+ / everyone (no violence, no gambling, no flashing content)

## Requirement checklist

| Requirement | Status |
| --- | --- |
| HTML5 build, `index.html` at the root, relative paths only | Yes — one file, no external assets |
| Initial download ≤ 50 MB (≤ 20 MB for the mobile homepage) | ~42 KB total |
| Total ≤ 250 MB / ≤ 1500 files | 42 KB / 1 file |
| Works on Chrome, Edge, Safari; 4 GB Chromebook | Plain DOM + CSS, no WebGL |
| Desktop landscape playable | Yes |
| Mobile + tablet playable, touch input | Yes, verified at 390×844 and 844×390 |
| `user-select: none` on body | Yes |
| Wheel / arrow / space scrolling suppressed | Yes |
| English localization | Yes, English-only UI |
| No cross-promotion, no external links | Yes — no links of any kind |
| Suitable for 13+ / PEGI-12 | Yes |
| Original content (not a clone/asset flip) | Public-domain tile game, original layouts and code, no third-party art |
| `CrazyGames.SDK.init()` awaited before use | Yes, on the loading screen |
| `game.loadingStart()` / `loadingStop()` | Yes |
| `game.gameplayStart()` / `gameplayStop()` | Yes — start screen, level start, level end |
| `game.happytime()` | Yes, once when the last layout is cleared |
| `game.reportGameCompletedPercentage()` | Yes — 20/40/60/80/100 after each layout |
| `game.setGameContext()` | Yes — current level and layout name |
| Ad audio muting / input pause around ad breaks | Yes, via `adStarted` / `adFinished` / `adError` |
| Ad calls cannot freeze the game | Yes — 6 s timeout fallback |
| Respects platform `muteAudio` setting | Yes, incl. `addSettingsChangeListener` |
| Plays with an adblocker installed | Yes — no feature is gated on ads |
| Data module (progress save) | Yes — furthest layout + per-layout best times via `game.data` (localStorage mirror offline) |
| Pauses when the player leaves the tab | Yes — `visibilitychange` stops gameplay and freezes the timer |

Basic Launch notes: ads are requested only after a layout is finished, and the
game advances normally when the request is rejected (which is the case during
Basic Launch, where ads are disabled).

## Still to produce

- Cover image 16:9 and a square thumbnail (portal upload slots).
- 3–5 gameplay screenshots (desktop + phone).
- Optional 10–20 s gameplay clip for the game page.

## Upload steps

1. Developer portal → **Submit game** → HTML5.
2. Upload `index.html` (zip with the single file at the root also works).
3. Fill the metadata above; pick Puzzle / Board / Mahjong.
4. Set landscape as the preferred orientation, portrait also supported.
5. Submit for **Basic Launch** (7–21 days, ads disabled, then Full Launch if metrics hold).
