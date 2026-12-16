// The consequence engine: one find lights one dock lantern and drops the
// rain by ten points. The numbers are mechanical and never drift apart --
// lit lanterns always equal finds, rain is always 100 - 10 * finds -- so a
// screenshot can be audited by counting rings and lanterns against the HUD.

export function rainFor(foundCount) {
  return Math.max(0, 100 - 10 * foundCount);
}

export function nextRainFor(foundCount) {
  return rainFor(Math.min(10, foundCount + 1));
}

export function litLanternCount(foundCount) {
  return Math.min(10, foundCount);
}

export function phaseFor(foundCount) {
  // 0 wet dusk, 1 easing, 2 storm break, 3 first light, 4 golden dawn.
  if (foundCount >= 10) return 4;
  if (foundCount >= 8) return 3;
  if (foundCount >= 6) return 2;
  if (foundCount >= 3) return 1;
  return 0;
}

export function ferryDriftFor(foundCount) {
  // The ferry works loose from the dock as the lanterns light: a second,
  // purely visual system that progresses between frames with no new counter.
  if (foundCount >= 10) return 34;
  if (foundCount >= 8) return 20;
  if (foundCount >= 6) return 10;
  if (foundCount >= 4) return 4;
  return 0;
}

export function gangplankFor(foundCount) {
  // 0 plank down, 1 rope slack, 2 plank raised, 3 ferry away.
  if (foundCount >= 10) return 3;
  if (foundCount >= 8) return 2;
  if (foundCount >= 6) return 1;
  return 0;
}

export function applyFind(state, differenceId) {
  if (state.found.has(differenceId)) return false;
  state.found.add(differenceId);
  state.lastFindAt = state.clock;
  state.lastFindId = differenceId;
  if (state.found.size >= 10) state.won = true;
  return true;
}

export function applyMiss(state, side, x, y) {
  state.misses += 1;
  state.missSplash = { side, x, y, at: state.clock };
  state.fogPulse = 1;
}

export function consequenceSummary(state) {
  const found = state.found.size;
  return {
    found,
    rain: rainFor(found),
    nextRain: nextRainFor(found),
    lit: litLanternCount(found),
    phase: phaseFor(found),
    drift: ferryDriftFor(found),
    gangplank: gangplankFor(found),
  };
}

export function auditFrameCounts(state, ringsVisible, lanternsLitVisible) {
  // The screenshot contract: rings in the picture == FOUND, lit lanterns in
  // each panel == FOUND, rain matches the formula. Returns problems, if any.
  const problems = [];
  const found = state.found.size;
  if (ringsVisible !== found) problems.push('rings ' + ringsVisible + ' != FOUND ' + found);
  if (lanternsLitVisible !== found) {
    problems.push('lit lanterns ' + lanternsLitVisible + ' != FOUND ' + found);
  }
  if (rainFor(found) !== 100 - 10 * found && found <= 10) problems.push('rain formula drift');
  return problems;
}
