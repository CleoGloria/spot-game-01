// Hunt rules: the whole game state and every rule that changes it. Pure
// logic with no DOM, so the node test-suite plays full hunts headlessly.
// The twist lives here: finding a difference wakes sleeping creatures in
// both panels (game.woken), and the reef visibly comes alive per find.

import { SETS, HUNT } from './config.js';
import { buildHunt } from './scenes.js';
import { dailySeed } from './random.js';

export function emptySave() {
  return { stars: {}, best: {}, endlessBest: 0, huntsWon: 0 };
}

export function createGame(seedText = 'reef', save = emptySave()) {
  return {
    seed: seedText, save,
    screen: 'map',           // map | hunt | won | lost
    paused: false, muted: false, lens: false,
    setIndex: 0, set: SETS[0], mode: 'set',   // set | endless | daily
    endlessRound: 1,
    left: [], right: [], diffs: [], found: new Set(), woken: new Set(),
    timeLeft: 0, timeTotal: 0, score: 0, streak: 0, bestStreak: 0,
    clicks: 0, wrongClicks: 0, hintsLeft: HUNT.hintsPerSet,
    hintCooldown: 0, hintRing: null, shake: 0, elapsed: 0,
    lastEvent: null, fx: [], result: null,
    reticle: { x: 280, y: 250 },
  };
}

// Endless rounds reuse the ten reefs with rising diffs/subtlety/crowd.
export function endlessSet(round) {
  const base = SETS[(round - 1) % SETS.length];
  const tier = Math.floor((round - 1) / SETS.length);
  return {
    ...base, id: `${base.id}-e${round}`, name: `${base.name} · Endless ${round}`,
    diffs: Math.min(14, base.diffs + tier * 2),
    subtle: Math.min(0.97, base.subtle + tier * 0.18),
    crowd: Math.min(62, base.crowd + tier * 4),
    seconds: base.seconds + tier * 10,
  };
}

export function dailySet() {
  const day = new Date().getDate();
  const base = SETS[day % SETS.length];
  return { ...base, name: `Daily Reef — ${base.name}` };
}

export function startHunt(game, set, mode = 'set', seedSuffix = '') {
  const seed = mode === 'daily' ? dailySeed() : `${game.seed}${seedSuffix}`;
  const hunt = buildHunt(set, seed);
  game.set = set; game.mode = mode;
  game.left = hunt.left; game.right = hunt.right; game.diffs = hunt.diffs;
  game.found = new Set(); game.woken = new Set();
  game.timeTotal = set.seconds; game.timeLeft = set.seconds;
  game.score = 0; game.streak = 0; game.bestStreak = 0;
  game.clicks = 0; game.wrongClicks = 0;
  game.hintsLeft = HUNT.hintsPerSet; game.hintCooldown = 0; game.hintRing = null;
  game.shake = 0; game.elapsed = 0; game.fx = []; game.result = null;
  game.screen = 'hunt'; game.paused = false;
  game.lastEvent = { type: 'start', setName: set.name };
  return game;
}

export function startSet(game, index) {
  game.setIndex = Math.max(0, Math.min(SETS.length - 1, index));
  return startHunt(game, SETS[game.setIndex], 'set', `:${game.setIndex}`);
}

export function creaturesOf(game) {
  return game.left.filter((o) => o.creature);
}

export function remaining(game) {
  return game.diffs.length - game.found.size;
}

// Wake the found difference's creature (or the nearest sleeper when a prop
// hid it), plus one neighbour — two sleepers stir per find.
function wakeForFind(game, diff) {
  const sleepers = creaturesOf(game).filter((c) => !game.woken.has(c.id));
  const byDistance = [...sleepers].sort((a, b) =>
    Math.hypot(a.x - diff.x, a.y - diff.y) - Math.hypot(b.x - diff.x, b.y - diff.y));
  const wokenNow = [];
  for (const c of byDistance.slice(0, 2)) {
    game.woken.add(c.id);
    wokenNow.push(c);
    game.fx.push({ type: 'wake', x: c.x, y: c.y - c.s * 0.7, t: 0 });
  }
  return wokenNow;
}

// A click in panel-local coordinates (either panel — the hunt is symmetric).
// Returns 'found' | 'wrong' | 'already' | 'ignored'.
export function clickPanel(game, x, y) {
  if (game.screen !== 'hunt' || game.paused) return 'ignored';
  game.clicks++;
  let nearest = null, nearestDist = Infinity;
  for (const diff of game.diffs) {
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d < nearestDist) { nearestDist = d; nearest = diff; }
  }
  const reach = Math.max(HUNT.hitRadius, nearest ? nearest.r : 0);
  if (nearest && nearestDist <= reach) {
    if (game.found.has(nearest.id)) { game.clicks--; return 'already'; }
    game.found.add(nearest.id);
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = HUNT.findBaseScore + Math.min(game.streak - 1, HUNT.comboCap) * HUNT.comboStep;
    game.score += gained;
    const wokenNow = wakeForFind(game, nearest);
    game.fx.push({ type: 'ring', x: nearest.x, y: nearest.y, t: 0 });
    game.fx.push({ type: 'score', x: nearest.x, y: nearest.y - 44, t: 0, text: `+${gained}` });
    game.lastEvent = { type: 'found', diff: nearest, gained, woken: wokenNow.length, left: remaining(game) };
    if (remaining(game) === 0) winHunt(game);
    return 'found';
  }
  game.wrongClicks++;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - HUNT.wrongTimePenaltySec);
  game.score = Math.max(0, game.score - HUNT.wrongScorePenalty);
  game.shake = 0.45;
  game.fx.push({ type: 'wrong', x, y, t: 0 });
  game.lastEvent = { type: 'wrong', x, y };
  if (game.timeLeft <= 0) loseHunt(game);
  return 'wrong';
}

// A hint rings a vague quadrant around one unfound difference — closer on
// gentle sets, vaguer on hard ones — costs score, and cools down.
export function useHint(game) {
  if (game.screen !== 'hunt' || game.paused) return null;
  if (game.hintsLeft <= 0 || game.hintCooldown > 0) return null;
  const open = game.diffs.filter((d) => !game.found.has(d.id));
  if (!open.length) return null;
  const diff = open[0];
  const hard = game.set.subtle > 0.5;
  const radius = hard ? HUNT.hintRingHard : HUNT.hintRingEasy;
  // Offset the ring centre so the difference sits inside, never dead centre.
  const off = radius * (hard ? 0.45 : 0.3);
  game.hintRing = {
    x: Math.min(500, Math.max(60, diff.x + off * 0.7)),
    y: Math.min(440, Math.max(60, diff.y - off * 0.5)),
    r: radius, t: 0, diffId: diff.id,
  };
  game.hintsLeft--;
  game.hintCooldown = HUNT.hintCooldownSec;
  game.score = Math.max(0, game.score - HUNT.hintScoreCost);
  game.lastEvent = { type: 'hint', ring: game.hintRing };
  return game.hintRing;
}

export function accuracy(game) {
  return game.clicks ? Math.round(100 * (game.clicks - game.wrongClicks) / game.clicks) : 100;
}

// Stars reward a clean, fast, hint-light hunt.
export function starsFor(game) {
  let stars = 1;
  if (accuracy(game) >= 80 && game.hintsLeft >= 1) stars++;
  if (accuracy(game) >= 92 && game.timeLeft >= game.timeTotal * 0.25 && game.hintsLeft === HUNT.hintsPerSet) stars++;
  return stars;
}

export function gradeFor(game) {
  const s = starsFor(game);
  return s === 3 ? 'S' : s === 2 ? 'A' : accuracy(game) >= 70 ? 'B' : 'C';
}

function winHunt(game) {
  const timeBonus = Math.round(game.timeLeft) * HUNT.timeBonusPerSec;
  game.score += timeBonus;
  const stars = starsFor(game);
  game.result = {
    won: true, stars, grade: gradeFor(game), score: game.score, timeBonus,
    timeUsed: Math.round(game.elapsed), accuracy: accuracy(game),
    woken: game.woken.size, creatures: creaturesOf(game).length,
    bestStreak: game.bestStreak,
  };
  game.screen = 'won';
  game.save.huntsWon++;
  if (game.mode === 'set') {
    const id = game.set.id;
    game.save.stars[id] = Math.max(game.save.stars[id] || 0, stars);
    game.save.best[id] = Math.max(game.save.best[id] || 0, game.score);
  } else if (game.mode === 'endless') {
    game.save.endlessBest = Math.max(game.save.endlessBest, game.endlessRound);
  }
  game.lastEvent = { type: 'won', result: game.result };
}

function loseHunt(game) {
  game.result = {
    won: false, stars: 0, grade: '—', score: game.score, timeBonus: 0,
    timeUsed: Math.round(game.elapsed), accuracy: accuracy(game),
    woken: game.woken.size, creatures: creaturesOf(game).length,
    bestStreak: game.bestStreak, left: remaining(game),
  };
  game.screen = 'lost';
  game.lastEvent = { type: 'lost', result: game.result };
}

// Advance clocks and effects. dt in seconds.
export function tick(game, dt) {
  for (const fx of game.fx) fx.t += dt;
  game.fx = game.fx.filter((fx) => fx.t < 1.4);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  if (game.hintRing) {
    game.hintRing.t += dt;
    if (game.hintRing.t > 4) game.hintRing = null;
  }
  if (game.screen !== 'hunt' || game.paused) return;
  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.hintCooldown > 0) game.hintCooldown = Math.max(0, game.hintCooldown - dt);
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    loseHunt(game);
  }
}

export function totalStars(save) {
  return SETS.reduce((sum, s) => sum + (save.stars[s.id] || 0), 0);
}
