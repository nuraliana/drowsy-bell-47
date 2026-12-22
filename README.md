# The Ninth Bell

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nuraliana/drowsy-bell-47/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nuraliana/drowsy-bell-47/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room in a single frame. You wake in a clockmaker's workshop at
11:58. The door wears three locks — a chain with an iron padlock, a keypad
waiting for four digits, and a dial safe hidden behind a painting — and
every answer is somewhere in the room, hiding in plain sight.

## How it plays

- Click to look, take and use. Select an item in your inventory, then click
  where it belongs.
- The clues chain: what the rug hides opens the drawer; what the drawer
  holds opens the vent; what the vent hides makes the great clock tell the
  truth; and the painting has been listing the safe's order all along.
- A hint button wakes only once the room has stalled, and climbs from a
  nudge to the plain answer.
- Keyboard: `H` for a hint, `Esc` closes a close-up, digits and arrows work
  the keypad and the dial. Sound is synthesised live; there are no audio
  files, no network requests, and no dependencies.

## Layout

- `game/index.html` — the page: canvas room, HUD, inventory, panels.
- `game/src/room.js` — walls, floor, moonlight, and where everything stands.
- `game/src/props.js` — each piece of furniture, drawn by hand on canvas.
- `game/src/puzzles.js` — the chain of locks and how answers unlock questions.
- `game/src/panels.js` — close-ups: keypad, dial safe, note, painting.
- `game/src/inventory.js`, `game/src/hints.js`, `game/src/audio.js`,
  `game/src/story.js` — what you carry, help that waits, synth sound, words.
- `main.ts` — hands the game in and writes the dossier.
- `screenshots/` — the room, the keypad, the dial, and the open door.

Open `game/index.html` through any static file server and play. Escape
before the ninth bell.
