// Rendering: two bright aquariums, chunky parametric reef art, and a HUD
// built to read at thumbnail size — FOUND counter huge, timer bar, score,
// hint pips, and the WOKEN counter that shows the twist working.

import { VIEW, PANEL, SETS, HUNT } from './config.js';
import { hsl } from './scenes.js';
import { remaining, creaturesOf, totalStars } from './state.js';

const INK = '#123a4d';
const PAPER = '#fff8e7';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---- creature & prop art -------------------------------------------------
// Every kind is drawn in a unit space where `s` is roughly its radius.
// `awake` swaps closed sleeping eyes for open eyes and a smile.

function eye(ctx, x, y, r, awake) {
  if (awake) {
    circle(ctx, x, y, r); ctx.fillStyle = '#ffffff'; ctx.fill();
    circle(ctx, x + r * 0.25, y, r * 0.52); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, x + r * 0.42, y - r * 0.2, r * 0.18); ctx.fillStyle = '#fff'; ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x, y - r * 0.4, r * 0.95, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.34); ctx.lineCap = 'round'; ctx.stroke();
  }
}

function patternMarks(ctx, o, awake) {
  const s = o.s;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = hsl({ ...o.color, l: Math.min(88, o.color.l + 26) });
  ctx.strokeStyle = hsl({ ...o.color, l: Math.max(24, o.color.l - 24) });
  if (o.pattern === 1) {           // stripes
    ctx.lineWidth = s * 0.16;
    for (const dx of [-0.45, -0.05, 0.35]) {
      ctx.beginPath(); ctx.moveTo(s * dx, -s * 0.62); ctx.lineTo(s * dx, s * 0.62); ctx.stroke();
    }
  } else if (o.pattern === 2) {    // spots
    for (const [dx, dy] of [[-0.4, -0.25], [0.05, 0.3], [0.42, -0.3], [-0.1, -0.45]]) {
      circle(ctx, s * dx, s * dy, s * 0.15); ctx.fill();
    }
  } else if (o.pattern === 3) {    // belly band
    ellipse(ctx, 0, s * 0.42, s * 0.72, s * 0.34); ctx.fill();
  }
  ctx.restore();
  void awake;
}

const DRAW = {
  fish(ctx, o, awake) {
    const s = o.s;
    ctx.fillStyle = hsl({ ...o.color, l: o.color.l - 12 });
    ctx.beginPath(); // tail
    ctx.moveTo(-s * 0.72, 0); ctx.lineTo(-s * 1.25, -s * 0.62); ctx.lineTo(-s * 1.25, s * 0.62); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, 0, s * 0.95, s * 0.66);
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    ellipse(ctx, -s * 0.05, -s * 0.62, s * 0.34, s * 0.2, -0.4); // fin
    ctx.fillStyle = hsl({ ...o.color, l: o.color.l - 16 }); ctx.fill();
    eye(ctx, s * 0.48, -s * 0.14, s * 0.17, awake);
    ctx.beginPath(); ctx.arc(s * 0.78, s * 0.12, s * 0.14, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  },
  angel(ctx, o, awake) {
    const s = o.s;
    ctx.fillStyle = hsl({ ...o.color, l: o.color.l - 14 });
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, 0); ctx.lineTo(-s * 1.15, -s * 0.95); ctx.lineTo(-s * 0.95, s * 0.2);
    ctx.lineTo(-s * 1.15, s * 0.95); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, 0, s * 0.78, s * 0.92);
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    eye(ctx, s * 0.34, -s * 0.3, s * 0.16, awake);
  },
  puffer(ctx, o, awake) {
    const s = o.s;
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l - 22 }); ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8);
      ctx.lineTo(Math.cos(a) * s * 1.08, Math.sin(a) * s * 1.08); ctx.stroke();
    }
    circle(ctx, 0, 0, s * 0.85);
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    eye(ctx, s * 0.36, -s * 0.2, s * 0.16, awake);
    circle(ctx, s * 0.62, s * 0.18, s * 0.13);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  },
  turtle(ctx, o, awake) {
    const s = o.s;
    ctx.fillStyle = hsl({ h: 130, s: 45, l: 55 });
    for (const [dx, dy] of [[-0.55, 0.55], [0.45, 0.6], [-0.6, -0.5]]) {
      ellipse(ctx, s * dx, s * dy, s * 0.34, s * 0.2, dx); ctx.fill();
    }
    ellipse(ctx, 0, 0, s * 0.95, s * 0.72);
    ctx.fillStyle = hsl(o.color); ctx.fill(); ctx.stroke();
    patternMarks(ctx, o, awake);
    ellipse(ctx, -s * 0.05, 0, s * 0.55, s * 0.42);
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l - 26 }); ctx.lineWidth = 3.5; ctx.stroke();
    circle(ctx, s * 0.98, -s * 0.22, s * 0.36);
    ctx.fillStyle = hsl({ h: 130, s: 45, l: 58 }); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    eye(ctx, s * 1.06, -s * 0.32, s * 0.13, awake);
  },
  jelly(ctx, o, awake, time) {
    const s = o.s;
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l + 8 }, 0.85);
    ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s * i * 0.3, s * 0.25);
      ctx.quadraticCurveTo(s * i * 0.3 + Math.sin(time * 2 + i + o.seed) * s * 0.16, s * 0.75, s * i * 0.34, s * 1.15);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, s * 0.28, s * 0.82, Math.PI, 0);
    ctx.quadraticCurveTo(0, s * 0.55, -s * 0.82, s * 0.28);
    ctx.closePath();
    ctx.fillStyle = hsl(o.color, 0.88); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    eye(ctx, -s * 0.3, -s * 0.12, s * 0.14, awake);
    eye(ctx, s * 0.3, -s * 0.12, s * 0.14, awake);
  },
  seahorse(ctx, o, awake) {
    const s = o.s;
    ctx.strokeStyle = hsl(o.color); ctx.lineWidth = s * 0.52; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.2, s * 0.05, s * 0.35);
    ctx.quadraticCurveTo(-s * 0.45, s * 0.85, s * 0.15, s * 1.0);
    ctx.stroke();
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l - 24 }); ctx.lineWidth = 3;
    for (const t of [-0.6, -0.25, 0.1, 0.45]) {
      ctx.beginPath(); ctx.moveTo(s * 0.02, s * t); ctx.lineTo(s * 0.42, s * t + s * 0.1); ctx.stroke();
    }
    circle(ctx, s * 0.18, -s * 0.92, s * 0.36);
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = hsl({ ...o.color, l: o.color.l - 10 });
    rr(ctx, s * 0.42, -s * 1.02, s * 0.5, s * 0.2, s * 0.1); ctx.fill(); // snout
    eye(ctx, s * 0.24, -s * 1.0, s * 0.13, awake);
  },
  octopus(ctx, o, awake, time) {
    const s = o.s;
    ctx.strokeStyle = hsl(o.color); ctx.lineWidth = s * 0.3; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s * i * 0.34, s * 0.45);
      ctx.quadraticCurveTo(s * i * 0.44, s * 0.95, s * i * 0.34 + Math.sin(time * 3 + i) * s * 0.1, s * 1.12);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, s * 0.42, s * 0.85, Math.PI, 0);
    ctx.quadraticCurveTo(0, s * 0.72, -s * 0.85, s * 0.42);
    ctx.closePath();
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    eye(ctx, -s * 0.32, -s * 0.05, s * 0.17, awake);
    eye(ctx, s * 0.32, -s * 0.05, s * 0.17, awake);
    if (awake) {
      ctx.beginPath(); ctx.arc(0, s * 0.22, s * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    }
  },
  crab(ctx, o, awake) {
    const s = o.s;
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l - 14 }); ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * side * 0.6, s * 0.25);
      ctx.lineTo(s * side * (1.05 + i * 0.12), s * (0.55 + i * 0.22)); ctx.stroke();
    }
    for (const side of [-1, 1]) {
      circle(ctx, s * side * 0.95, -s * 0.55, s * 0.4);
      ctx.fillStyle = hsl(o.color); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * side * 0.95, -s * 0.55);
      ctx.lineTo(s * side * 1.3, -s * 0.85); ctx.stroke();
    }
    ellipse(ctx, 0, 0, s * 0.85, s * 0.58);
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    eye(ctx, -s * 0.3, -s * 0.42, s * 0.15, awake);
    eye(ctx, s * 0.3, -s * 0.42, s * 0.15, awake);
  },
  ray(ctx, o, awake, time) {
    const s = o.s;
    const flap = Math.sin(time * 2.2 + o.seed) * s * 0.12;
    ctx.beginPath();
    ctx.moveTo(-s * 1.3, flap);
    ctx.quadraticCurveTo(0, -s * 0.85, s * 1.3, flap);
    ctx.quadraticCurveTo(s * 0.4, s * 0.62, 0, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.4, s * 0.62, -s * 1.3, flap);
    ctx.closePath();
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    patternMarks(ctx, o, awake);
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l - 20 }); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.5, s * 1.0, -s * 1.15, s * 1.25); ctx.stroke();
    eye(ctx, -s * 0.28, -s * 0.28, s * 0.13, awake);
    eye(ctx, s * 0.28, -s * 0.28, s * 0.13, awake);
  },
  coral(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = hsl(o.color); ctx.lineCap = 'round';
    const branch = (x, y, ang, len, w, depth) => {
      if (depth === 0 || len < 6) { circle(ctx, x, y, w * 0.75); ctx.fillStyle = hsl({ ...o.color, l: o.color.l + 14 }); ctx.fill(); return; }
      const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      branch(nx, ny, ang - 0.42, len * 0.72, w * 0.72, depth - 1);
      branch(nx, ny, ang + 0.38, len * 0.76, w * 0.72, depth - 1);
    };
    branch(0, s * 0.9, -Math.PI / 2, s * 0.85, s * 0.3, 3);
  },
  plant(ctx, o, awake, time) {
    const s = o.s;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(time * 1.6 + o.seed + i) * s * 0.14;
      ctx.strokeStyle = hsl({ ...o.color, l: o.color.l + i * 4 });
      ctx.lineWidth = s * 0.17;
      ctx.beginPath();
      ctx.moveTo(s * i * 0.22, s * 1.0);
      ctx.quadraticCurveTo(s * i * 0.3 + sway, s * 0.1, s * i * 0.36 + sway * 1.7, -s * (0.85 + (2 - Math.abs(i)) * 0.22));
      ctx.stroke();
    }
  },
  anemone(ctx, o, awake, time) {
    const s = o.s;
    ctx.strokeStyle = hsl(o.color); ctx.lineCap = 'round'; ctx.lineWidth = s * 0.16;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.08 + 0.84 * i / 8);
      const sway = Math.sin(time * 2.4 + o.seed + i) * s * 0.08;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.3, s * 0.55 - Math.sin(a) * s * 0.2);
      ctx.lineTo(Math.cos(a) * s * 0.95 + sway, s * 0.55 - Math.sin(a) * s * 0.95);
      ctx.stroke();
      circle(ctx, Math.cos(a) * s * 0.95 + sway, s * 0.55 - Math.sin(a) * s * 0.95, s * 0.13);
      ctx.fillStyle = hsl({ ...o.color, l: o.color.l + 18 }); ctx.fill();
    }
    ellipse(ctx, 0, s * 0.62, s * 0.55, s * 0.3);
    ctx.fillStyle = hsl({ ...o.color, l: o.color.l - 12 }); ctx.fill();
  },
  star(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.48 : s * 0.95;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    patternMarks(ctx, o, false);
  },
  shell(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.arc(0, s * 0.45, s * 0.85, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = hsl(o.color); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = hsl({ ...o.color, l: o.color.l - 24 }); ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.45);
      ctx.lineTo(Math.sin(i * 0.5) * s * 0.82, s * 0.45 - Math.cos(i * 0.5) * s * 0.82); ctx.stroke();
    }
  },
  rock(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.6);
    ctx.quadraticCurveTo(-s * 0.8, -s * 0.55, -s * 0.15, -s * 0.62);
    ctx.quadraticCurveTo(s * 0.7, -s * 0.75, s, s * 0.6);
    ctx.closePath();
    ctx.fillStyle = hsl({ ...o.color, s: 26, l: 62 }); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ellipse(ctx, -s * 0.25, -s * 0.3, s * 0.34, s * 0.16, -0.3);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
  },
  pearl(ctx, o) {
    const s = o.s;
    ellipse(ctx, 0, s * 0.5, s * 0.95, s * 0.42);
    ctx.fillStyle = hsl({ h: 320, s: 45, l: 72 }); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    circle(ctx, 0, -s * 0.08, s * 0.55);
    const g = ctx.createRadialGradient(-s * 0.18, -s * 0.3, s * 0.08, 0, 0, s * 0.6);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, hsl(o.color));
    ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, s * 0.42, s * 0.95, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = hsl({ h: 320, s: 45, l: 58 }); ctx.lineWidth = s * 0.3; ctx.stroke();
  },
  bubble(ctx, o) {
    circle(ctx, 0, 0, o.s);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, -o.s * 0.34, -o.s * 0.34, o.s * 0.26);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  },
};

function drawObject(ctx, o, awake, time) {
  const bob = o.creature ? Math.sin(time * (awake ? 2.6 : 1.1) + o.seed) * (awake ? 5 : 2.5) : 0;
  const swim = awake && o.creature ? Math.sin(time * 1.7 + o.seed) * 7 : 0;
  ctx.save();
  ctx.translate(o.x + swim * o.flip, o.y + bob);
  ctx.rotate(o.rot + (awake && o.creature ? Math.sin(time * 2.6 + o.seed) * 0.05 : 0));
  ctx.scale(o.flip, 1);
  DRAW[o.kind](ctx, o, awake, time);
  ctx.restore();
  if (o.creature && !awake) {
    const zt = (time * 0.55 + o.seed) % 1;
    ctx.save();
    ctx.globalAlpha = 0.85 * (1 - zt * 0.5);
    text(ctx, 'z', o.x + o.s * 0.55, o.y - o.s * 0.95 - zt * 16, 17 + zt * 9, '#ffffff', 'center');
    ctx.restore();
  }
  if (o.creature && awake) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    text(ctx, '♪', o.x + o.s * 0.7, o.y - o.s * 1.05 + Math.sin(time * 3 + o.seed) * 3, 22, '#fff3b0', 'center');
    ctx.restore();
  }
}

// ---- panels ---------------------------------------------------------------

function drawPanelContents(ctx, game, objects, time) {
  const set = game.set;
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  grad.addColorStop(0, set.water[0]);
  grad.addColorStop(1, set.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // sun rays
  ctx.save();
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    const x = 60 + i * 140;
    ctx.moveTo(x, 0); ctx.lineTo(x + 52, 0); ctx.lineTo(x + 130, PANEL.h); ctx.lineTo(x + 30, PANEL.h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // distant reef silhouettes, identical in both panels
  ctx.save();
  ctx.globalAlpha = 0.18; ctx.fillStyle = '#0b5e7a';
  for (const [x, h] of [[36, 190], [120, 130], [470, 210], [528, 150]]) {
    ctx.beginPath();
    ctx.moveTo(x - 20, PANEL.h - 50);
    ctx.quadraticCurveTo(x - 6, PANEL.h - 50 - h, x + 4, PANEL.h - 56 - h);
    ctx.quadraticCurveTo(x + 16, PANEL.h - 50 - h * 0.55, x + 22, PANEL.h - 50);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // sand
  ctx.beginPath();
  ctx.moveTo(0, PANEL.h - 58);
  for (let x = 0; x <= PANEL.w; x += 40) ctx.lineTo(x, PANEL.h - 58 + Math.sin(x * 0.03 + 1) * 9);
  ctx.lineTo(PANEL.w, PANEL.h); ctx.lineTo(0, PANEL.h); ctx.closePath();
  ctx.fillStyle = set.sand; ctx.fill();
  for (const o of objects) drawObject(ctx, o, game.woken.has(o.id), time);
}

function drawFoundMarkers(ctx, game, time) {
  for (const diff of game.diffs) {
    if (!game.found.has(diff.id)) continue;
    const pulse = 1 + Math.sin(time * 4) * 0.04;
    circle(ctx, diff.x, diff.y, diff.r * pulse + 8);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.stroke();
    circle(ctx, diff.x, diff.y, diff.r * pulse + 8);
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 6; ctx.stroke();
    // check badge
    const bx = diff.x + diff.r * 0.78, by = diff.y - diff.r * 0.78;
    circle(ctx, bx, by, 17);
    ctx.fillStyle = '#1fae5f'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + 1); ctx.lineTo(bx - 2, by + 7); ctx.lineTo(bx + 9, by - 7);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  if (game.hintRing) {
    const ring = game.hintRing;
    const pulse = 1 + Math.sin(time * 6) * 0.05;
    circle(ctx, ring.x, ring.y, ring.r * pulse);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 9; ctx.setLineDash([18, 13]); ctx.stroke();
    circle(ctx, ring.x, ring.y, ring.r * pulse);
    ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 5; ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, 'HINT', Math.min(516, Math.max(44, ring.x)), Math.max(24, ring.y - ring.r * pulse + 20), 24, '#ff5d8f', 'center');
  }
}

function drawPanel(ctx, game, side, time, shakeX) {
  const px = (side === 'left' ? PANEL.leftX : PANEL.rightX) + shakeX;
  const objects = side === 'left' ? game.left : game.right;
  ctx.save();
  rr(ctx, px - 6, PANEL.y - 6, PANEL.w + 12, PANEL.h + 12, 26);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.shadowColor = 'rgba(18,58,77,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 20);
  ctx.clip();
  ctx.translate(px, PANEL.y);
  drawPanelContents(ctx, game, objects, time);
  drawFoundMarkers(ctx, game, time);
  ctx.restore();
  // side label
  rr(ctx, px + 14, PANEL.y + 12, 118, 36, 18);
  ctx.fillStyle = 'rgba(18,58,77,0.82)'; ctx.fill();
  text(ctx, side === 'left' ? '◀ BEFORE' : 'AFTER ▶', px + 73, PANEL.y + 31, 20, '#ffffff', 'center');
}

// ---- HUD ------------------------------------------------------------------

function drawHud(ctx, game, time) {
  const found = game.found.size, total = game.diffs.length, left = remaining(game);
  text(ctx, 'WAKE THE REEF', 36, 34, 34, INK, 'left');
  text(ctx, game.set.name.toUpperCase(), 36, 72, 24, '#3d7ea6', 'left');
  text(ctx, `FOUND ${found}/${total}  •  ${left} LEFT`, VIEW.w / 2, 52, 58, INK, 'center');
  const woken = game.woken.size, creatures = creaturesOf(game).length;
  text(ctx, `☀ WOKEN ${woken}/${creatures}`, VIEW.w / 2, 102, 27, '#e07b1f', 'center');
  text(ctx, `SCORE ${game.score}`, VIEW.w - 36, 36, 36, INK, 'right');
  if (game.streak >= 2) text(ctx, `STREAK ×${game.streak}`, VIEW.w - 36, 74, 25, '#e4572e', 'right');
  // hint pips + label
  text(ctx, 'HINTS', VIEW.w - 196, 108, 21, '#3d7ea6', 'right');
  for (let i = 0; i < HUNT.hintsPerSet; i++) {
    circle(ctx, VIEW.w - 168 + i * 40, 108, 14);
    ctx.fillStyle = i < game.hintsLeft ? '#ff5d8f' : '#d7e6ee'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    if (i < game.hintsLeft) text(ctx, '?', VIEW.w - 168 + i * 40, 109, 19, '#ffffff', 'center');
  }
  if (game.hintCooldown > 0) {
    text(ctx, `hint ready in ${Math.ceil(game.hintCooldown)}s`, 36, 108, 19, '#8fb6c9', 'left');
  }
  // timer bar + clock
  const frac = Math.max(0, game.timeLeft / Math.max(1, game.timeTotal));
  const urgent = game.timeLeft <= 20 && game.screen === 'hunt';
  rr(ctx, 36, 128, VIEW.w - 72 - 150, 26, 13);
  ctx.fillStyle = '#d7e6ee'; ctx.fill();
  if (frac > 0) {
    rr(ctx, 36, 128, (VIEW.w - 72 - 150) * frac, 26, 13);
    ctx.fillStyle = urgent && Math.sin(time * 8) > 0 ? '#e63946' : frac < 0.3 ? '#f4842c' : '#1fae5f';
    ctx.fill();
  }
  const secs = Math.max(0, Math.ceil(game.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, clock, VIEW.w - 36, 142, 40, urgent ? '#e63946' : INK, 'right');
}

function drawFx(ctx, game) {
  for (const fx of game.fx) {
    const a = Math.max(0, 1 - fx.t / 1.4);
    ctx.save(); ctx.globalAlpha = a;
    if (fx.type === 'score') {
      ctx.font = '800 34px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      ctx.strokeText(fx.text, fx.x, fx.y - fx.t * 46);
      ctx.fillStyle = '#ffd60a'; ctx.fillText(fx.text, fx.x, fx.y - fx.t * 46);
    }
    if (fx.type === 'wrong') {
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      const r = 20;
      ctx.beginPath();
      ctx.moveTo(fx.x - r, fx.y - r); ctx.lineTo(fx.x + r, fx.y + r);
      ctx.moveTo(fx.x + r, fx.y - r); ctx.lineTo(fx.x - r, fx.y + r); ctx.stroke();
      text(ctx, `-${HUNT.wrongTimePenaltySec}s`, fx.x, fx.y - 38 - fx.t * 20, 26, '#e63946', 'center');
    }
    if (fx.type === 'wake') text(ctx, '☀', fx.x, fx.y - fx.t * 34, 30, '#ffd60a', 'center');
    ctx.restore();
  }
}

// ---- screens ----------------------------------------------------------------

export function mapCards() {
  const cards = [];
  const cw = 228, ch = 168, gap = 18, x0 = 44, y0 = 196;
  SETS.forEach((set, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    cards.push({ x: x0 + col * (cw + gap), y: y0 + row * (ch + gap), w: cw, h: ch, set, index: i });
  });
  return cards;
}
export function mapButtons() {
  return [
    { id: 'daily', x: 44, y: 592, w: 380, h: 72, label: '★ DAILY REEF' },
    { id: 'endless', x: 452, y: 592, w: 380, h: 72, label: '∞ ENDLESS REEF' },
    { id: 'help', x: 860, y: 592, w: 376, h: 72, label: 'HOW TO PLAY' },
  ];
}
export function resultButtons(game) {
  const buttons = [{ id: 'map', x: 390, y: 540, w: 220, h: 64, label: 'REEF MAP' }];
  if (game.result && game.result.won && game.mode === 'set' && game.setIndex < SETS.length - 1) {
    buttons.push({ id: 'next', x: 640, y: 540, w: 250, h: 64, label: 'NEXT REEF ▶' });
  } else if (game.mode === 'endless' && game.result && game.result.won) {
    buttons.push({ id: 'next', x: 640, y: 540, w: 250, h: 64, label: 'DEEPER ▶' });
  } else {
    buttons.push({ id: 'retry', x: 640, y: 540, w: 250, h: 64, label: 'TRY AGAIN' });
  }
  return buttons;
}

function drawButton(ctx, b, fill = '#ff7a59') {
  rr(ctx, b.x, b.y, b.w, b.h, 20);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 29, '#ffffff', 'center');
}

function drawMap(ctx, game, time) {
  text(ctx, 'WAKE THE REEF', VIEW.w / 2, 62, 76, INK, 'center');
  text(ctx, 'Spot every difference — each find wakes the sleeping reef in both panels!', VIEW.w / 2, 122, 28, '#3d7ea6', 'center');
  text(ctx, `★ ${totalStars(game.save)}/${SETS.length * 3} STARS   •   ${game.save.huntsWon} HUNTS WON`, VIEW.w / 2, 160, 24, '#e07b1f', 'center');
  for (const card of mapCards()) {
    const set = card.set;
    const grad = ctx.createLinearGradient(card.x, card.y, card.x, card.y + card.h);
    grad.addColorStop(0, set.water[0]); grad.addColorStop(1, set.water[1]);
    rr(ctx, card.x, card.y, card.w, card.h, 20);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
    // mini deco: two sleepy fish silhouettes
    ctx.save();
    ctx.translate(card.x + 52, card.y + 118); ctx.scale(0.55, 0.55);
    DRAW.fish(ctx, { s: 40, color: { h: 20, s: 90, l: 62 }, pattern: 1, flip: 1 }, false, time);
    ctx.restore();
    ctx.save();
    ctx.translate(card.x + card.w - 52, card.y + 118); ctx.scale(-0.55, 0.55);
    DRAW.fish(ctx, { s: 40, color: { h: 200, s: 85, l: 60 }, pattern: 2, flip: 1 }, true, time);
    ctx.restore();
    const title = `${card.index + 1}. ${set.name.toUpperCase()}`;
    text(ctx, title, card.x + card.w / 2, card.y + 34, title.length > 17 ? 19 : 23, '#ffffff', 'center');
    text(ctx, `${set.diffs} DIFFERENCES`, card.x + card.w / 2, card.y + 66, 21, '#ffffff', 'center');
    const stars = game.save.stars[set.id] || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), card.x + card.w / 2, card.y + 150, 27, '#ffd60a', 'center');
  }
  for (const b of mapButtons()) drawButton(ctx, b, b.id === 'help' ? '#3d7ea6' : '#ff7a59');
}

function drawResult(ctx, game) {
  ctx.fillStyle = 'rgba(18,58,77,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const r = game.result;
  rr(ctx, 300, 96, 680, 528, 30);
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
  if (r.won) {
    text(ctx, 'REEF AWAKE!', VIEW.w / 2, 156, 62, INK, 'center');
    text(ctx, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), VIEW.w / 2, 228, 84, '#ffb703', 'center');
    text(ctx, `GRADE ${r.grade}`, VIEW.w / 2, 292, 34, '#e07b1f', 'center');
  } else {
    text(ctx, 'STILL SLEEPY…', VIEW.w / 2, 156, 58, INK, 'center');
    text(ctx, `${r.left} difference${r.left === 1 ? '' : 's'} stayed hidden`, VIEW.w / 2, 222, 32, '#3d7ea6', 'center');
    text(ctx, '☆☆☆', VIEW.w / 2, 292, 64, '#c9d8e2', 'center');
  }
  const rows = [
    [`SCORE`, `${r.score}`],
    [`TIME`, `${Math.floor(r.timeUsed / 60)}:${String(r.timeUsed % 60).padStart(2, '0')}${r.won ? `  (+${r.timeBonus} bonus)` : ''}`],
    [`ACCURACY`, `${r.accuracy}%`],
    [`WOKEN`, `${r.woken}/${r.creatures} creatures`],
    [`BEST STREAK`, `×${r.bestStreak}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 348 + i * 38;
    text(ctx, label, 430, y, 26, '#3d7ea6', 'left');
    text(ctx, value, 850, y, 28, INK, 'right');
  });
  for (const b of resultButtons(game)) drawButton(ctx, b, b.id === 'map' ? '#3d7ea6' : '#1fae5f');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(18,58,77,0.5)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rr(ctx, 240, 92, 800, 536, 30);
  ctx.fillStyle = PAPER; ctx.fill();
  text(ctx, 'HOW TO PLAY', VIEW.w / 2, 152, 52, INK, 'center');
  const lines = [
    'Two aquariums, almost twins. Click a difference in EITHER panel.',
    'Every find wakes sleeping creatures in both panels — wake them all!',
    'Wrong clicks cost 5 seconds and break your streak.',
    'Hints (H) ring a vague area: 3 per reef, −150 score, 8s cooldown.',
    'Hold L or Shift for the magnifying lens. Arrows + Enter also hunt.',
    'P pause · R restart · M mute · Esc reef map.',
    'Sets grow from 5 to 12 differences, subtler and more crowded.',
  ];
  lines.forEach((line, i) => text(ctx, line, VIEW.w / 2, 222 + i * 48, 27, INK, 'center', 600));
  drawButton(ctx, { x: 515, y: 548, w: 250, h: 60, label: 'GOT IT' }, '#1fae5f');
}

export function helpButton() { return { x: 515, y: 548, w: 250, h: 60 }; }

// view: { time, mouse:{x,y}|null, showHelp }
export function render(ctx, game, view) {
  const { time } = view;
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, '#e8fbff');
  bg.addColorStop(1, '#bdeffc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  if (game.screen === 'map') {
    drawMap(ctx, game, time);
    if (view.showHelp) drawHelp(ctx);
    return;
  }

  drawHud(ctx, game, time);
  const shakeX = game.shake > 0 ? Math.sin(time * 70) * 7 * game.shake : 0;
  drawPanel(ctx, game, 'left', time, shakeX);
  drawPanel(ctx, game, 'right', time, shakeX);

  // fx drawn in both panels' coordinates
  for (const px of [PANEL.leftX, PANEL.rightX]) {
    ctx.save();
    ctx.translate(px + shakeX, PANEL.y);
    drawFx(ctx, game);
    ctx.restore();
  }

  // keyboard reticle
  if (view.reticleVisible && game.screen === 'hunt') {
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      circle(ctx, px + game.reticle.x, PANEL.y + game.reticle.y, 26);
      ctx.strokeStyle = '#123a4d'; ctx.lineWidth = 4; ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // magnifying lens over whichever panel the mouse is in
  if (game.lens && view.mouse && game.screen === 'hunt') {
    const inLeft = view.mouse.x < VIEW.w / 2;
    const px = inLeft ? PANEL.leftX : PANEL.rightX;
    const lx = Math.min(px + PANEL.w - 40, Math.max(px + 40, view.mouse.x));
    const ly = Math.min(PANEL.y + PANEL.h - 40, Math.max(PANEL.y + 40, view.mouse.y));
    const localX = lx - px, localY = ly - PANEL.y;
    ctx.save();
    circle(ctx, lx, ly, 118); ctx.clip();
    ctx.translate(lx, ly); ctx.scale(1.9, 1.9); ctx.translate(-localX, -localY);
    drawPanelContents(ctx, game, inLeft ? game.left : game.right, time);
    drawFoundMarkers(ctx, game, time);
    ctx.restore();
    circle(ctx, lx, ly, 118);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12; ctx.stroke();
    circle(ctx, lx, ly, 118);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx + 84, ly + 84); ctx.lineTo(lx + 138, ly + 138);
    ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke();
    text(ctx, 'LENS ×1.9', lx, ly - 138, 23, INK, 'center');
  }

  text(ctx, 'Click either panel  ·  H hint  ·  hold L lens  ·  P pause  ·  R restart  ·  Esc map',
    VIEW.w / 2, 694, 22, '#3d7ea6', 'center', 600);

  if (game.paused && game.screen === 'hunt') {
    ctx.fillStyle = 'rgba(18,58,77,0.5)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, 'PAUSED', VIEW.w / 2, 330, 84, '#ffffff', 'center');
    text(ctx, 'Press P to keep hunting', VIEW.w / 2, 396, 30, '#ffffff', 'center');
  }
  if (game.screen === 'won' || game.screen === 'lost') drawResult(ctx, game);
  if (view.showHelp) drawHelp(ctx);
}
