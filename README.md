# kampung-lantern-cup-01

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/FiluFafayo/kampung-lantern-cup-01/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/FiluFafayo/kampung-lantern-cup-01/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**KAMPUNG LANTERN CUP — 5v5 rooftop soccer at dusk, 3-minute match, 10 named players, Lantern Chain passing.** Lantern FC (teal batik sash) host Coral Roof on a marked rooftop pitch strung with paper lanterns, kampung rooftops and a crowd on the touchline. String four completed passes together and the chain lights a Golden Lantern shot; lose the ball and the lanterns go out.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network. Serve `game/` with any static server and open `index.html` in desktop Chrome.

## How to play

| Input | Action |
| --- | --- |
| WASD / arrows | Move the gold-ringed player |
| Mouse | Aim passes and shots |
| J / click / Space | Pass to the teammate nearest your aim |
| Hold K, release | Charged shot (rises, can beat the keeper) |
| Shift | Sprint (drains the stamina bar) |
| X | Tackle |
| Q | Switch player |
| Enter / R / P / M | Kick off / rematch / pause / mute |

Coral Roof press with their nearest man and tackle; both keepers track the ball and clear it. The scoreboard carries the score, the 3:00 clock and your stamina; the lantern meter (top left) counts the chain. Full time ends the match with a result screen and match stats.

## Structure

- `game/src/main.js` — boot, frame loop, state machine
- `game/src/config.js` — pitch, kits, names, formation, physics tuning
- `game/src/world.js` — match simulation: players, ball, team AI, Lantern Chain
- `game/src/render.js` — all art drawn in code: dusk rooftops, lanterns, pitch, kits, scoreboard
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised WebAudio: kicks, whistle, crowd on goals
- `game/src/shots.js` — deterministic staging for the screenshots (`?shot=cover|play|goal|end`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=rwevgj6r&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
