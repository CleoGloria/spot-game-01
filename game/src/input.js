// Input: mouse clicks land in either panel, keyboard hunts with a reticle.
// Translates raw events into state.js calls and reports what happened so
// main.js can play sounds and persist progress.

import { PANEL, SETS } from './config.js';
import { clickPanel, useHint, startSet, startHunt, endlessSet, dailySet } from './state.js';
import { mapCards, mapButtons, resultButtons, helpButton } from './render.js';

const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

// Which panel (if any) a canvas point falls in, as panel-local coordinates.
export function panelPoint(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) return { side: 'left', x: x - PANEL.leftX, y: y - PANEL.y };
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) return { side: 'right', x: x - PANEL.rightX, y: y - PANEL.y };
  return null;
}

export function handleClick(game, view, x, y) {
  if (view.showHelp) {
    if (inside(helpButton(), x, y)) { view.showHelp = false; return 'ui'; }
    return 'ignored';
  }
  if (game.screen === 'map') {
    for (const card of mapCards()) {
      if (inside(card, x, y)) { startSet(game, card.index); return 'start'; }
    }
    for (const b of mapButtons()) {
      if (!inside(b, x, y)) continue;
      if (b.id === 'help') { view.showHelp = true; return 'ui'; }
      if (b.id === 'daily') { startHunt(game, dailySet(), 'daily'); return 'start'; }
      if (b.id === 'endless') {
        game.endlessRound = 1;
        startHunt(game, endlessSet(1), 'endless', ':endless1');
        return 'start';
      }
    }
    return 'ignored';
  }
  if (game.screen === 'won' || game.screen === 'lost') {
    for (const b of resultButtons(game)) {
      if (!inside(b, x, y)) continue;
      if (b.id === 'map') { game.screen = 'map'; return 'ui'; }
      if (b.id === 'next' && game.mode === 'endless') {
        game.endlessRound++;
        startHunt(game, endlessSet(game.endlessRound), 'endless', `:endless${game.endlessRound}`);
        return 'start';
      }
      if (b.id === 'next') { startSet(game, game.setIndex + 1); return 'start'; }
      if (b.id === 'retry') {
        if (game.mode === 'set') startSet(game, game.setIndex);
        else if (game.mode === 'daily') startHunt(game, dailySet(), 'daily');
        else startHunt(game, endlessSet(game.endlessRound), 'endless', `:endless${game.endlessRound}`);
        return 'start';
      }
    }
    return 'ignored';
  }
  const point = panelPoint(x, y);
  if (!point) return 'ignored';
  game.reticle = { x: point.x, y: point.y };
  return clickPanel(game, point.x, point.y);
}

export function handleKey(game, view, key) {
  const k = key.toLowerCase();
  if (view.showHelp) {
    if (k === 'escape' || k === 'enter' || k === ' ') { view.showHelp = false; return 'ui'; }
    return 'ignored';
  }
  if (k === 'm') { game.muted = !game.muted; return 'mute'; }
  if (game.screen === 'map') {
    const n = parseInt(k, 10);
    if (n >= 1 && n <= SETS.length) { startSet(game, n - 1); return 'start'; }
    if (k === '0') { startSet(game, 9); return 'start'; }
    if (k === 'd') { startHunt(game, dailySet(), 'daily'); return 'start'; }
    if (k === 'e') {
      game.endlessRound = 1;
      startHunt(game, endlessSet(1), 'endless', ':endless1');
      return 'start';
    }
    return 'ignored';
  }
  if (k === 'escape') { game.screen = 'map'; game.paused = false; return 'ui'; }
  if (game.screen === 'won' || game.screen === 'lost') {
    if (k === 'enter' || k === ' ') {
      const next = resultButtons(game).find((b) => b.id === 'next' || b.id === 'retry');
      if (next) return handleClick(game, view, next.x + next.w / 2, next.y + next.h / 2);
    }
    return 'ignored';
  }
  // hunt keys
  if (k === 'p') { game.paused = !game.paused; return 'ui'; }
  if (k === 'r') {
    if (game.mode === 'set') startSet(game, game.setIndex);
    else if (game.mode === 'daily') startHunt(game, dailySet(), 'daily');
    else startHunt(game, endlessSet(game.endlessRound), 'endless', `:endless${game.endlessRound}`);
    return 'start';
  }
  if (game.paused) return 'ignored';
  if (k === 'h') return useHint(game) ? 'hint' : 'ignored';
  const step = 26;
  if (k === 'arrowleft') { game.reticle.x = Math.max(16, game.reticle.x - step); view.reticleVisible = true; return 'ui'; }
  if (k === 'arrowright') { game.reticle.x = Math.min(PANEL.w - 16, game.reticle.x + step); view.reticleVisible = true; return 'ui'; }
  if (k === 'arrowup') { game.reticle.y = Math.max(16, game.reticle.y - step); view.reticleVisible = true; return 'ui'; }
  if (k === 'arrowdown') { game.reticle.y = Math.min(PANEL.h - 16, game.reticle.y + step); view.reticleVisible = true; return 'ui'; }
  if (k === 'enter' || k === ' ') {
    view.reticleVisible = true;
    return clickPanel(game, game.reticle.x, game.reticle.y);
  }
  return 'ignored';
}
