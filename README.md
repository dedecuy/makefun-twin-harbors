# makefun-twin-harbors

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dedecuy/makefun-twin-harbors/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dedecuy/makefun-twin-harbors/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Harbors** — a spot-the-difference game of three hand-painted
pictures, each shown twice side by side with twelve differences hiding
between the twins: Dawn Harbor (boats, a lighthouse, the first gulls),
Lantern Market (stalls, lanterns and a very patient cat) and Observatory
Garden (a telescope, topiary and midnight blooms).

## How it plays

- **Mark:** click a difference on either picture; a gold ring marks it on
  both, and the counter under the pictures always shows how many are
  found and how many are still hiding.
- **Keyboard:** arrows move the ring, Tab switches picture, Enter marks,
  H asks for a hint (a dashed ring), R restarts, 1–3 pick a scene.
- **Scoring yourself:** mistakes, hints and elapsed time are tracked in
  the HUD; finishing all twelve completes the scene.
- **Art & sound:** everything is painted in canvas — no image or audio
  files, no network requests. The two panels are the same painting code
  with twelve deliberate variants, so every difference is exact.

## Run it

```sh
# play in a desktop browser (any static server works)
python3 -m http.server 8080 --directory game
# then open http://localhost:8080

# headless checks (scene data, difference placement)
node tests/test-game.mjs

# build the make.fun dossier exactly as the grader does
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page and HUD
- `game/src/data.js` — the three scenes and their twelve differences each
- `game/src/main.js` — canvas painting, input, hints, timer, counters
- `main.ts` — hands `game/` and `screenshots/` to the grader with a dossier
- `tests/test-game.mjs` — headless data checks

MIT licensed. An original game: its own scenes, names and art.
