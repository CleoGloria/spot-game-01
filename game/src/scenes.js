// Scene growing: each set is a structured list of parametric reef objects
// (kind, place, size, colour, pattern, facing) drawn by render.js — no
// pictures, no emoji. The right panel is the same list with a handful of
// objects mutated; every mutation is a named, measurable change.

import { PANEL, CREATURE_KINDS, MUTATION_TYPES } from './config.js';
import { makeRng } from './random.js';

// Base hues per kind; saturation/lightness jitter per object keeps a school
// of fish related but never identical clones.
const KIND_HUES = {
  fish: [18, 45, 200, 340], angel: [265, 190, 320], turtle: [130, 95, 160],
  jelly: [315, 275, 200], seahorse: [38, 55, 15], octopus: [285, 330, 15],
  crab: [8, 25, 350], ray: [215, 250, 185], puffer: [80, 45, 120],
  coral: [350, 20, 300], plant: [140, 110, 165], star: [35, 15, 280],
  shell: [330, 40, 200], rock: [220, 200, 260], anemone: [320, 350, 160],
  pearl: [45, 320, 200], bubble: [200, 190, 210],
};
const FLIPPABLE = new Set(['fish', 'angel', 'turtle', 'seahorse', 'crab', 'ray', 'puffer', 'coral', 'plant', 'octopus']);
const PATTERNED = new Set(['fish', 'angel', 'turtle', 'octopus', 'star', 'shell', 'coral', 'ray', 'puffer', 'jelly', 'anemone']);

export function hsl(c, alpha = 1) {
  return `hsla(${Math.round(c.h)}, ${Math.round(c.s)}%, ${Math.round(c.l)}%, ${alpha})`;
}

function makeObject(rng, id, kind, x, y, s, layer) {
  return {
    id, kind, x, y, s,
    color: { h: rng.pick(KIND_HUES[kind]) + rng.range(-12, 12), s: rng.range(62, 92), l: rng.range(52, 68) },
    pattern: rng.int(0, 3),
    flip: rng.chance(0.5) ? -1 : 1,
    rot: rng.range(-0.14, 0.14),
    layer,
    creature: CREATURE_KINDS.includes(kind),
    seed: rng.range(0, Math.PI * 2),
  };
}

// Grow one reef: back-row plants and corals, a jittered grid of sleeping
// creatures, foreground stars and shells on the sand, bubbles rising.
// `crowd` is the total object count the set asks for.
export function growScene(set, seedText) {
  const rng = makeRng(`${seedText}:${set.id}`);
  const objects = [];
  let id = 0;
  const W = PANEL.w, H = PANEL.h;

  // Signature residents first: every set has a hero creature or two.
  const heroes = { cove: ['turtle', 'fish'], kelp: ['seahorse', 'fish'], turtle: ['turtle', 'ray'],
    jelly: ['jelly', 'jelly'], seahorse: ['seahorse', 'seahorse'], octopus: ['octopus', 'crab'],
    pearl: ['angel', 'turtle'], ray: ['ray', 'ray'], anemone: ['octopus', 'angel'], bell: ['turtle', 'octopus'] }[set.id] || ['turtle', 'fish'];
  objects.push(makeObject(rng, id++, heroes[0], W * 0.30, H * 0.38, 62, 2));
  objects.push(makeObject(rng, id++, heroes[1], W * 0.72, H * 0.30, 54, 2));

  // Back row: plants, corals, rocks, anemones rooted near the sand line.
  const backKinds = ['plant', 'coral', 'plant', 'anemone', 'rock', 'coral'];
  const backCount = Math.round(set.crowd * 0.34);
  for (let i = 0; i < backCount; i++) {
    const kind = backKinds[i % backKinds.length];
    const x = 34 + (W - 68) * (i + rng.range(0.15, 0.85)) / backCount;
    const rooted = kind !== 'rock';
    objects.push(makeObject(rng, id++, kind, x, rooted ? H - rng.range(46, 78) : H - rng.range(24, 40),
      rng.range(30, 52), 0));
  }

  // Creature grid: jittered slots so neighbours never fully hide each other.
  const creatureKinds = ['fish', 'angel', 'puffer', 'fish', 'jelly', 'seahorse', 'crab', 'fish', 'angel', 'puffer'];
  const cols = 6, rows = 3;
  const slots = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([c, r]);
  const creatureCount = Math.min(slots.length, Math.round(set.crowd * 0.42));
  for (const [c, r] of rng.shuffle(slots).slice(0, creatureCount)) {
    const kind = creatureKinds[rng.int(0, creatureKinds.length - 1)];
    const x = 52 + (W - 104) * (c + rng.range(0.25, 0.75)) / cols;
    const y = 64 + (H - 190) * (r + rng.range(0.25, 0.75)) / rows;
    if (objects.some((o) => o.layer === 2 && Math.hypot(o.x - x, o.y - y) < 78)) continue;
    objects.push(makeObject(rng, id++, kind, x, y, rng.range(26, 42), 1));
  }

  // Sand foreground: stars, shells, pearls, a crab or two.
  const sandKinds = ['star', 'shell', 'pearl', 'shell', 'star', 'crab'];
  const sandCount = Math.round(set.crowd * 0.20);
  for (let i = 0; i < sandCount; i++) {
    const kind = sandKinds[i % sandKinds.length];
    const x = 36 + (W - 72) * (i + rng.range(0.1, 0.9)) / sandCount;
    objects.push(makeObject(rng, id++, kind, x, H - rng.range(18, 52), rng.range(20, 34), 3));
  }

  // Bubbles fill the rest; they are decoys, never difference targets.
  while (objects.length < set.crowd) {
    objects.push(makeObject(rng, id++, 'bubble', rng.range(26, W - 26), rng.range(30, H - 120), rng.range(7, 15), 4));
  }
  objects.sort((a, b) => a.layer - b.layer || a.y - b.y);
  return objects;
}

const lerp = (a, b, t) => a + (b - a) * t;

// How big a mutation is at this set's subtlety — the difficulty dial the
// logic tests measure: hard sets move colours/sizes/positions far less.
export function mutationScale(subtle) {
  return {
    hueShift: lerp(155, 30, subtle),
    sizeFactor: lerp(1.6, 1.18, subtle),
    shiftDist: lerp(66, 27, subtle),
  };
}

function mutate(rng, obj, type, subtle) {
  const scale = mutationScale(subtle);
  const after = JSON.parse(JSON.stringify(obj));
  if (type === 'recolor') {
    after.color = { ...obj.color, h: (obj.color.h + scale.hueShift * (rng.chance(0.5) ? 1 : -1) + 360) % 360 };
  } else if (type === 'resize') {
    after.s = obj.s * (rng.chance(0.5) ? scale.sizeFactor : 1 / scale.sizeFactor);
  } else if (type === 'shift') {
    const ang = rng.range(0, Math.PI * 2);
    after.x = Math.min(PANEL.w - 34, Math.max(34, obj.x + Math.cos(ang) * scale.shiftDist));
    after.y = Math.min(PANEL.h - 30, Math.max(40, obj.y + Math.sin(ang) * scale.shiftDist * 0.7));
  } else if (type === 'flip') {
    after.flip = -obj.flip;
  } else if (type === 'pattern') {
    after.pattern = (obj.pattern + rng.int(1, 3)) % 4;
  }
  return after;
}

// Pick spread-out targets and mutate them. Returns the right panel's object
// list plus the difference records the hunt rules judge clicks against.
export function hideDifferences(set, objects, seedText) {
  const rng = makeRng(`${seedText}:${set.id}:diffs`);
  const candidates = rng.shuffle(objects.filter((o) => o.kind !== 'bubble' && o.s >= 20));
  const targets = [];
  for (const cand of candidates) {
    if (targets.length >= set.diffs) break;
    if (targets.some((t) => Math.hypot(t.x - cand.x, t.y - cand.y) < 92)) continue;
    targets.push(cand);
  }
  // Crowded hard sets may not fit the spacing rule; top up without it.
  for (const cand of candidates) {
    if (targets.length >= set.diffs) break;
    if (!targets.includes(cand)) targets.push(cand);
  }

  const typeBag = rng.shuffle([...MUTATION_TYPES, ...MUTATION_TYPES]);
  const right = objects.map((o) => JSON.parse(JSON.stringify(o)));
  const diffs = [];
  targets.forEach((target, i) => {
    let type = typeBag[i % typeBag.length];
    if (type === 'flip' && !FLIPPABLE.has(target.kind)) type = 'recolor';
    if (type === 'pattern' && !PATTERNED.has(target.kind)) type = 'resize';
    const idx = right.findIndex((o) => o.id === target.id);
    let after = null;
    if (type === 'vanish') {
      right.splice(idx, 1);
    } else if (type === 'count') {
      after = JSON.parse(JSON.stringify(target));
      after.id = 10000 + target.id;
      after.x = Math.min(PANEL.w - 30, target.x + target.s * 1.15);
      after.y = Math.max(36, target.y - target.s * 0.55);
      after.s = target.s * 0.72;
      right.push(after);
    } else {
      after = mutate(rng, target, type, set.subtle);
      right[idx] = after;
    }
    const hx = after && type !== 'count' ? (target.x + after.x) / 2 : target.x;
    const hy = after && type !== 'count' ? (target.y + after.y) / 2 : target.y;
    diffs.push({
      id: i, objId: target.id, kind: target.kind, type,
      x: hx, y: hy, r: Math.max(34, target.s * 0.95),
      before: JSON.parse(JSON.stringify(target)),
      after: after ? JSON.parse(JSON.stringify(after)) : null,
    });
  });
  right.sort((a, b) => a.layer - b.layer || a.y - b.y);
  return { right, diffs };
}

// One call builds a whole hunt: left panel, right panel, differences.
export function buildHunt(set, seedText) {
  const left = growScene(set, seedText);
  const { right, diffs } = hideDifferences(set, left, seedText);
  return { left, right, diffs };
}
