# WAKE THE REEF — spot the difference, wake the reef

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/CleoGloria/spot-game-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/CleoGloria/spot-game-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entered in [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) on make.fun.

Two bright aquariums, almost twins — and every creature in them is asleep.
**Every difference you find wakes sleeping reef creatures in both panels**,
so the two pictures come alive as you hunt: closed eyes and floating Zzz
turn into open eyes, smiles, and swimming, with a WOKEN counter tracking
the reef coming back to life.

## What's in the reef

- **10 sets** (Coral Cove → Sunken Bell Reef) growing from **5 to 12
  differences**, each scene **34–58 parametric canvas objects** — 9 creature
  kinds (fish, angelfish, turtle, jelly, seahorse, octopus, crab, ray,
  puffer) and 8 prop kinds — grown from a seed (`?seed=`), never pictures.
- **7 structured mutation types**: vanish, recolor, resize, shift, flip,
  pattern, and count. Difficulty rises by design: colour steps shrink from
  155° to 30° of hue, size changes from ×1.6 to ×1.18, shifts from 66px to
  27px, while scenes get more crowded.
- Click **either panel**; found differences get a gold ring and check badge
  in both. Wrong clicks cost 5 seconds, 50 score, and your streak; streaks
  pay combo score per find.
- **3 hints per set** ring a vague area (vaguer on hard sets), cost 150
  score, and cool down for 8 seconds. Hold **L** for a ×1.9 magnifying lens.
- Countdown timer with bar, score, stars, S/A/B/C grade, accuracy, and
  persistent progress (stars and best scores per set in localStorage).
- **Daily Reef** (date-seeded) and **Endless Reef** (rounds scale diffs,
  subtlety, and crowd) beside the 10 sets.
- Keyboard + mouse (arrows + Enter hunt with a reticle), WebAudio synth
  pops and wake-up chirps with mute, pause, and restart.

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or `node serve.ts` and open http://localhost:8080.

Source is split one job per file under `game/src/`: `config` (sets and
tuning), `random` (seeded RNG), `scenes` (object growing and mutations),
`state` (hunt rules), `render` (art and HUD), `input`, `audio`, `shots`
(screenshot staging through the real rules), and `main` (boot).
