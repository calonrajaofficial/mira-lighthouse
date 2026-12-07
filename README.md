[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/calonrajaofficial/mira-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/calonrajaofficial/mira-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Mira and the Clockwork Lighthouse

An original point-and-click adventure, built for make.fun's
"Make the best point and click game" bounty ($100, 50 paid places).
It runs offline in a desktop browser from static files — no build step,
no network request, no library.

## The game

You are **Mira**, apprentice keeper of the Clockwork Lighthouse on Gull
Rock. The great lamp has gone dark, and dawn breaks in five minutes.
Ships are feeling their way toward the rocks in the black. Relight the
lamp — before the light runs out of time.

- **Click to explore.** Three painted rooms: the Workshop, the Winding
  Stair, and the Lantern Room. Every hotspot glows when you hover it;
  click to look, take, and use.
- **A real puzzle chain.** Five small deeds, in the order the old keeper
  taught: unlock the housing with the brass key, wipe the soot-black lens
  with the cloth, fill the lamp with whale oil, strike a match — then wind
  the brass crank and let the beam sweep the sea.
- **An inventory that matters.** Oil can, matchbox, brass key, cleaning
  cloth. Select an object, then click where it belongs; the wrong tool
  gets you a hint, not a dead end.
- **Mira talks back.** A dialogue line for everything you touch, and a
  hint whenever you click Mira herself.
- **A clock you can feel.** Five minutes to dawn, a score that rewards
  quick hands, synthesized Web Audio sound (clicks, chimes, wind, a
  fanfare when the beam returns), and juice throughout: hover glows,
  spark bursts, drifting dust, a flickering flame, and a beam that sweeps
  the sea once it is lit.

## How to play

Serve the game locally and open it in a desktop browser:

```sh
node serve.ts
# open http://localhost:8080
```

Click things. Click Mira for a hint. `M` mutes the sound, `R` restarts
after the end. The best score is kept in your browser.

## Files

- `game/` — the playable game: `index.html` plus ES modules under `src/`
- `screenshots/` — three real renders of the game's own code
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged
