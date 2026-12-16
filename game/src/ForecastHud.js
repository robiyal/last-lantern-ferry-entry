// The forecast HUD: at most three numbers, all of them consequences the
// player can verify in the picture -- finds, rain now, rain after the next
// find. Lit lanterns are proved by the scene itself, never by a counter.

import { consequenceSummary } from './LanternConsequenceSystem.js';
import { storyBeatFor } from './DifferenceStorySet.js';

export function hudModel(state) {
  const c = consequenceSummary(state);
  return {
    foundText: 'FOUND ' + c.found + '/10',
    rainText: 'RAIN ' + c.rain + '%',
    nextText: c.found >= 10 ? 'DAWN' : 'NEXT FIND: RAIN ' + c.nextRain + '%',
    beat: storyBeatFor(c.found),
    rain: c.rain,
    found: c.found,
  };
}

export function hudButtons(width) {
  // Big touchable controls in the bottom bar; labels stay readable small.
  return [
    { id: 'hint', label: 'HINT', x: width - 356, y: 664, w: 92, h: 42 },
    { id: 'mute', label: 'SOUND', x: width - 254, y: 664, w: 104, h: 42 },
    { id: 'restart', label: 'RESTART', x: width - 140, y: 664, w: 118, h: 42 },
  ];
}

export function hudButtonAt(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

export function announceText(state) {
  const m = hudModel(state);
  if (state.won) return 'All ten differences found. Dawn over the ferry.';
  return m.beat + ' ' + m.foundText + ', ' + m.rainText + '.';
}

export function timeBarFraction(state) {
  // Time pressure as a bar, not a fourth HUD number.
  const total = state.timeLimit;
  if (!total) return 1;
  return Math.max(0, Math.min(1, 1 - state.clock / total));
}
