# The Keeper's Last Light

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/fulede9394/makefun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/fulede9394/makefun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room in one frame: the lamp died at 7:42, the keeper is gone, the
storm door is bolted from inside, and the tide reaches the lower door in ten
minutes.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step.

- **Click the room** to examine things — the stopped clock, the painting, the
  rug, the logbook.
- **Click an inventory item** to hold it, then click where it belongs.
- **Three locks** chain together: a locked desk drawer, a keypad wall safe
  hidden behind the painting, and the storm-bolted iron door with its winch.
  The clues are in plain sight, but they only make sense in order: light the
  lamp before the room shows you everything.
- The **tide timer** (10:00) is the lose condition; water seeps under the
  door as it runs down.
- **Hint** answers only once you have truly stalled. **Restart** resets the
  room. Keyboard: `1`–`4` hold items, `0`–`9`/`Enter` work the keypad,
  `H` hint, `R` restart, `Esc` step back.

## Layout

- `game/index.html` + `game/style.css` — the page frame
- `game/puzzles.js` — state, inventory, the three-lock chain, hints
- `game/room-art.js` — the room drawn on canvas: storm window, clock, safe,
  desk, door, HUD, overlays
- `game/audio.js` — synthesized cues and storm bed (WebAudio, no files)
- `game/main.js` — loop, mouse/keyboard input, the tide
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (cover first)

Run the hand-in locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
