# The Last Lantern — a point and click tale of Rowan Quay

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/taigedi123/best-point-and-click-game/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/taigedi123/best-point-and-click-game/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point and click adventure game, built for the make.fun
**best-point-and-click-game** bounty. One painted night-market stall, one
tea-seller who remembers everything you do, and one last paper lantern that
refuses to light.

You are the lantern-maker's grandchild, closing the stall at Rowan Quay.
The wind eats every flame, the lantern's wick is soaked through, and Old
Bao's flint is locked in the old crate. Talk to Bao, find the flint, dry
the wick over the brazier, shut the shutter against the wind — and light
the last lantern before the market sleeps.

## How to play

- **Mouse:** click a hotspot to look, talk, or use it. Click an object in
  your pocket to arm it, then click something in the scene to use it on.
  Right-click puts an object away. The cursor always says what a click
  will do.
- **Keyboard:** `Tab` cycles the hotspots, `Enter` uses the one the label
  rests on, `H` toggles hotspot hints, `R` restarts the tale, `M` mutes.

## How to run

No build step, no network: every file the game loads sits under `game/`.

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html`.

## Layout

- `game/index.html` — the page; `game/src/main.js` boots the game and
  answers input; `game/src/art.js` paints the whole night market in code;
  `game/src/hotspots.js` names what can be clicked; `game/src/dialogue.js`
  is Bao's memory and the dialogue box; `game/src/inventory.js` is the
  pocket strip; `game/src/puzzles.js` is the three-step lighting story;
  `game/src/audio.js` synthesises every sound live with WebAudio;
  `game/src/shots.js` stages the three screenshots; `game/src/ui.js`
  draws the cursor label, title card and ending panel.
- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/`
  and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `screenshots/` — three real renders of the game in a browser.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
