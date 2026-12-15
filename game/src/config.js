// WAKE THE REEF — tuning constants shared by the hunt rules and the renderer.
// One sentence of game: every difference you find wakes a sleeping reef
// creature in BOTH panels, so the two pictures come alive as you hunt.

export const VIEW = { w: 1280, h: 720 };

// The twin aquariums. Panel-local coordinates run 0..560 x 0..500 and every
// scene object lives in that space, so both panels share one object list.
export const PANEL = { w: 560, h: 500, y: 168, leftX: 36, rightX: 684 };

export const HUNT = {
  hintsPerSet: 3,
  hintCooldownSec: 8,
  hintScoreCost: 150,
  wrongTimePenaltySec: 5,
  wrongScorePenalty: 50,
  findBaseScore: 100,
  comboStep: 25,          // each streak link adds this to the next find
  comboCap: 8,
  timeBonusPerSec: 4,     // leftover seconds paid out on a win
  hitRadius: 46,          // panel units; generous, objects are chunky
  hintRingEasy: 120,      // hint ring radius on gentle sets
  hintRingHard: 168,      // ...and a vaguer quadrant ring on hard sets
};

// Ten hand-tuned sets. `diffs` is how many differences hide in the right
// panel; `subtle` 0..1 shrinks every mutation delta (colour step, size
// factor, shift distance) while `crowd` packs more decoy objects in, so the
// hunt gets harder by design, not by pixel noise. `seconds` is the clock.
export const SETS = [
  { id: 'cove',    name: 'Coral Cove',      diffs: 5,  subtle: 0.00, crowd: 34, seconds: 150, water: ['#7fe3f2', '#2fb7d8'], sand: '#ffe9b8', accent: '#ff7a59' },
  { id: 'kelp',    name: 'Kelp Forest',     diffs: 6,  subtle: 0.12, crowd: 38, seconds: 160, water: ['#8ff0c8', '#1fae8a'], sand: '#f7e7ae', accent: '#ffb703' },
  { id: 'turtle',  name: 'Turtle Lagoon',   diffs: 7,  subtle: 0.24, crowd: 40, seconds: 170, water: ['#a8ecff', '#3aa7e0'], sand: '#fff0c2', accent: '#2ec4b6' },
  { id: 'jelly',   name: 'Jelly Drift',     diffs: 7,  subtle: 0.36, crowd: 42, seconds: 175, water: ['#c9c2ff', '#7b7fe0'], sand: '#ffe3ec', accent: '#ff8fab' },
  { id: 'seahorse',name: 'Seahorse Garden', diffs: 8,  subtle: 0.46, crowd: 44, seconds: 185, water: ['#ffe29a', '#f2a65a'], sand: '#fff3cf', accent: '#e4572e' },
  { id: 'octopus', name: 'Octopus Den',     diffs: 9,  subtle: 0.56, crowd: 46, seconds: 195, water: ['#ffc2d4', '#e06a9a'], sand: '#ffe9d6', accent: '#7b2d8b' },
  { id: 'pearl',   name: 'Pearl Grotto',    diffs: 9,  subtle: 0.66, crowd: 48, seconds: 200, water: ['#b8f1ff', '#4a90d9'], sand: '#fdf6e3', accent: '#f4d35e' },
  { id: 'ray',     name: 'Ray Sands',       diffs: 10, subtle: 0.74, crowd: 50, seconds: 210, water: ['#9be7c4', '#2a9d8f'], sand: '#ffedb3', accent: '#264653' },
  { id: 'anemone', name: 'Anemone City',    diffs: 11, subtle: 0.84, crowd: 54, seconds: 220, water: ['#ffd6a5', '#ff8c66'], sand: '#fff1d6', accent: '#c9184a' },
  { id: 'bell',    name: 'Sunken Bell Reef',diffs: 12, subtle: 0.94, crowd: 58, seconds: 240, water: ['#a2d2ff', '#4361ee'], sand: '#ffeecf', accent: '#ffd60a' },
];

// Creature kinds sleep (closed eyes, floating Zzz) until a find wakes them;
// prop kinds never sleep but can still hide a difference.
export const CREATURE_KINDS = ['fish', 'angel', 'turtle', 'jelly', 'seahorse', 'octopus', 'crab', 'ray', 'puffer'];
export const PROP_KINDS = ['coral', 'plant', 'star', 'shell', 'rock', 'anemone', 'pearl', 'bubble'];
export const ALL_KINDS = [...CREATURE_KINDS, ...PROP_KINDS];

// The seven structured mutation types a difference can be. Every one is a
// readable change to one object, never a smudge.
export const MUTATION_TYPES = ['vanish', 'recolor', 'resize', 'shift', 'flip', 'pattern', 'count'];

export const SAVE_KEY = 'wake-the-reef-save-v1';
