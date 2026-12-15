// Screenshot staging: ?shot=cover|map|hard|won builds each frame through
// the real hunt rules (real finds, real hints, real wins) so screenshots
// show the game exactly as it plays, never a composite.

import { SETS } from './config.js';
import { startSet, clickPanel, useHint, tick } from './state.js';

function findDiffs(game, count) {
  const open = game.diffs.filter((d) => !game.found.has(d.id));
  for (const diff of open.slice(0, count)) clickPanel(game, diff.x, diff.y);
}

export function stageShot(game, view, name) {
  if (name === 'cover') {
    // Mid-hunt on Turtle Lagoon: 3 of 7 found and ringed, 4 still hiding,
    // six creatures already awake, clock and score mid-flight.
    startSet(game, 2);
    findDiffs(game, 3);
    game.timeLeft = game.timeTotal * 0.62;
    game.elapsed = game.timeTotal * 0.38;
    tick(game, 0.35);
  } else if (name === 'map') {
    game.screen = 'map';
    game.save.stars = { cove: 3, kelp: 3, turtle: 2, jelly: 2, seahorse: 1 };
    game.save.huntsWon = 9;
  } else if (name === 'hard') {
    // Sunken Bell Reef: 12 subtle differences, hint ring live, lens up.
    startSet(game, SETS.length - 1);
    findDiffs(game, 4);
    useHint(game);
    game.timeLeft = 74;
    game.elapsed = game.timeTotal - 74;
    game.lens = true;
    const target = game.diffs.filter((d) => !game.found.has(d.id))
      .sort((a, b) => Math.hypot(a.x - 330, a.y - 240) - Math.hypot(b.x - 330, b.y - 240))[0];
    view.mouse = { x: 684 + target.x, y: 168 + target.y };
    tick(game, 0.3);
  } else if (name === 'won') {
    startSet(game, 2);
    game.timeLeft = 96;
    findDiffs(game, game.diffs.length);
    game.result.timeUsed = 74;
    tick(game, 1.6); // let find effects settle behind the result card
  }
  view.frozen = true;
  view.time = 2.4;
}
