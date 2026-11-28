# not-on-the-menu-turkey-escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/yossapr/not-on-the-menu-turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/yossapr/not-on-the-menu-turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Not On The Menu!** is an original browser game: you are Tom Gobbleson, a turkey running for his
life the week of Thanksgiving. Farmer Bramble chases you with a carving knife from the farmyard,
through the old barn and the farmhouse kitchen, across the pumpkin patch to the woods.

![Title screen](screenshots/1-title.jpg)

## How it plays

- **Outrun the farmer.** Hold → to sprint (stamina), ← to brake, SHIFT to dash. Every trip lets him
  gain. When he gets close he winds up and lunges: jump over the grab.
- **Dodge the carving knife.** Before a throw, a red lane flashes: low lane = jump, high lane = slide.
  Knives also drop from the kitchen rack (watch the red mark on the floor) and stick in the boards.
- **Mind the oven.** It glows, then blasts fire out of its door. Jump it while it is closed, or
  jump and flap over the flame.
- **Hide.** Press E at a hay pile or under a table. He slows to search with his lantern; slip out
  before his suspicion fills and he is confused for a while.
- **Feathers are lives.** Knives, flames and grabs cost one; a golden feather waits just through
  every stage door. Corn builds a combo, pumpkin pie gives a rush.
- Four stages, 1,600 m, faster each stage. The end screen says **CAUGHT!** or **ESCAPED!**, gives you
  an escape rank, your stats and best score, and **RUN AGAIN** (R).

Controls: ← → brake/sprint · SPACE / W / ↑ jump, press again in the air to flap · ↓ / S slide ·
SHIFT dash · E hide · P / ESC pause · M sound · mouse: click buttons, click to jump.

Everything is drawn with the Canvas 2D API and every sound and the music are synthesised with Web
Audio at run time: no images, audio files, fonts or libraries are loaded, and nothing touches the
network.

## Run it

```sh
node serve.ts                                   # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/, screenshots/, writes dossier.json
python tools/shoot.py                           # retake the screenshots from the game's ?shot= scenes
node tools/simulate.mjs 100                     # bot play-test of the rules, no browser
```

## Layout

| Path | Job |
| --- | --- |
| `game/index.html`, `game/style.css` | the page and the canvas |
| `game/src/main.js` | boot, fixed-step loop, screen flow, sounds for events |
| `game/src/config.js` | every tuning number, the four stages, ranks, palette |
| `game/src/world.js` | one run: rules, touches, score, caught or escaped |
| `game/src/turkey.js` · `farmer.js` | the player's movement · the chaser's AI |
| `game/src/hazards.js` · `spawner.js` | what each thing does · laying out the course |
| `game/src/particles.js` · `audio.js` · `input.js` · `storage.js` | effects · synth audio · keys & mouse · best score |
| `game/src/render.js` · `hud.js` · `screens.js` | the scene · the HUD and warnings · title, how-to, pause, end |
| `game/src/draw/*.js` | the art: turkey, farmer, props, four backdrops, shared paint helpers |
| `game/src/shots.js` | the screenshot scenes behind `?shot=` |

---

<sub>Entered on [make.fun](https://make.fun/?ref=yossapr&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
