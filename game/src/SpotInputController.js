// Input: mouse, touch and keyboard all hunt the same ten differences.
// A click on either panel counts; the loupe follows the pointer and can be
// driven with the arrow keys for keyboard-only play.

import { PANEL_W, PANEL_H, differenceAt, nextUnfound } from './DifferenceStorySet.js';

export const LAYOUT = {
  width: 1280,
  height: 720,
  topBar: 84,
  bottomBar: 652,
  leftPanel: { x: 24, y: 88 },
  rightPanel: { x: 656, y: 88 },
};

export function panelOrigin(side) {
  return side === 'left' ? LAYOUT.leftPanel : LAYOUT.rightPanel;
}

export function panelAt(x, y) {
  for (const side of ['left', 'right']) {
    const o = panelOrigin(side);
    if (x >= o.x && x < o.x + PANEL_W && y >= o.y && y < o.y + PANEL_H) {
      return { side, localX: x - o.x, localY: y - o.y };
    }
  }
  return null;
}

export function classifyClick(state, x, y) {
  const hit = panelAt(x, y);
  if (!hit) return { kind: 'outside' };
  const difference = differenceAt(hit.side, hit.localX, hit.localY, state.found);
  if (difference) return { kind: 'find', difference, ...hit };
  return { kind: 'miss', ...hit };
}

export function clampLoupe(state) {
  state.loupe.x = Math.max(30, Math.min(LAYOUT.width - 30, state.loupe.x));
  state.loupe.y = Math.max(110, Math.min(LAYOUT.bottomBar - 10, state.loupe.y));
  return state.loupe;
}

export function aimLoupeAtNext(state) {
  const next = nextUnfound(state.found);
  if (!next) return null;
  const o = panelOrigin('right');
  state.loupe.x = o.x + next.right.x;
  state.loupe.y = o.y + next.right.y;
  return next;
}

export function hintTarget(state) {
  // A hint pulses the loupe over the next unfound difference and costs time.
  const next = aimLoupeAtNext(state);
  if (next) {
    state.hintPulseAt = state.clock;
    state.clock += 15;
  }
  return next;
}

export function keyboardAction(state, key) {
  const step = 26;
  switch (key) {
    case 'ArrowLeft': state.loupe.x -= step; break;
    case 'ArrowRight': state.loupe.x += step; break;
    case 'ArrowUp': state.loupe.y -= step; break;
    case 'ArrowDown': state.loupe.y += step; break;
    case 'Enter':
    case ' ': return { kind: 'confirm', x: state.loupe.x, y: state.loupe.y };
    case 'h':
    case 'H': return { kind: 'hint' };
    case 'm':
    case 'M': return { kind: 'mute' };
    case 'r':
    case 'R': return { kind: 'restart' };
    default: return { kind: 'none' };
  }
  clampLoupe(state);
  return { kind: 'move' };
}

export function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (LAYOUT.width / rect.width),
    y: (clientY - rect.top) * (LAYOUT.height / rect.height),
  };
}
