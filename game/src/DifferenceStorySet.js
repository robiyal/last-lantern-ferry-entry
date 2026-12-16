// The ten story differences of the last ferry. Each one is a small event in
// the scene -- a scarf kept or lost, a cat that moved, a rope let go -- never
// a swapped icon. Positions are panel-local (600x564); the left panel shows
// the "before" state and the right panel the "after" state of each event.

export const PANEL_W = 600;
export const PANEL_H = 564;

export const DIFFERENCES = [
  { id: 'scarf', label: 'the child\'s red scarf', story: 'kept warm / scarf gone',
    left: { x: 405, y: 372 }, right: { x: 405, y: 372 }, r: 44,
    // The found ring sits low on the bare neck/coat where the scarf was,
    // never circling the child's face; the click spot stays at the scarf.
    ring: { x: 405, y: 406 } },
  { id: 'cat', label: 'the dock cat', story: 'on the barrel / on the cabin roof',
    left: { x: 92, y: 448 }, right: { x: 472, y: 182 }, r: 46 },
  { id: 'flame', label: 'the ferryman\'s lantern flame', story: 'flame high / flame low',
    left: { x: 300, y: 212 }, right: { x: 300, y: 212 }, r: 50 },
  { id: 'umbrella', label: 'the umbrella', story: 'open over the child / folded shut',
    left: { x: 408, y: 288 }, right: { x: 470, y: 352 }, r: 60 },
  { id: 'fish', label: 'the fish bucket', story: 'fish for supper / bucket empty',
    left: { x: 268, y: 495 }, right: { x: 268, y: 495 }, r: 48 },
  { id: 'hat', label: 'the ferryman\'s hat', story: 'on his head / hung on the post',
    left: { x: 176, y: 138 }, right: { x: 50, y: 306 }, r: 46 },
  { id: 'gull', label: 'the gull on the mast', story: 'gull watching / gull flown',
    left: { x: 545, y: 96 }, right: { x: 545, y: 96 }, r: 42 },
  { id: 'window', label: 'the cabin window', story: 'lamp lit inside / window dark',
    left: { x: 516, y: 278 }, right: { x: 516, y: 278 }, r: 44 },
  { id: 'rope', label: 'the mooring rope', story: 'tied to the bollard / let loose',
    left: { x: 552, y: 486 }, right: { x: 552, y: 486 }, r: 50 },
  { id: 'moonpath', label: 'the moon\'s path on the water', story: 'whole / broken by ripples',
    left: { x: 88, y: 400 }, right: { x: 88, y: 400 }, r: 48 },
];

export function differenceById(id) {
  return DIFFERENCES.find((d) => d.id === id) || null;
}

export function spotFor(difference, side) {
  return side === 'left' ? difference.left : difference.right;
}

export function differenceAt(side, x, y, foundIds) {
  let best = null;
  let bestDist = Infinity;
  for (const d of DIFFERENCES) {
    if (foundIds.has(d.id)) continue;
    const p = spotFor(d, side);
    const dist = Math.hypot(x - p.x, y - p.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function nextUnfound(foundIds) {
  return DIFFERENCES.find((d) => !foundIds.has(d.id)) || null;
}

export function remainingCount(foundIds) {
  return DIFFERENCES.length - foundIds.size;
}

export function validateSymmetry() {
  // Every difference must sit inside both panels with room for its ring,
  // and no two right-panel rings may overlap (the found count must stay
  // countable by eye in a screenshot).
  const problems = [];
  for (const d of DIFFERENCES) {
    for (const side of ['left', 'right']) {
      const p = spotFor(d, side);
      if (p.x < 20 || p.x > PANEL_W - 20 || p.y < 20 || p.y > PANEL_H - 20) {
        problems.push(d.id + ' ring clips the ' + side + ' panel');
      }
    }
  }
  for (let i = 0; i < DIFFERENCES.length; i++) {
    for (let j = i + 1; j < DIFFERENCES.length; j++) {
      const a = DIFFERENCES[i].right;
      const b = DIFFERENCES[j].right;
      if (Math.hypot(a.x - b.x, a.y - b.y) < 52) {
        problems.push(DIFFERENCES[i].id + ' and ' + DIFFERENCES[j].id + ' rings crowd');
      }
    }
  }
  return problems;
}

export function storyBeatFor(foundCount) {
  if (foundCount >= 10) return 'Dawn. The ferry leaves with every lantern lit.';
  if (foundCount >= 8) return 'First light breaks over the river.';
  if (foundCount >= 6) return 'The rain is losing its grip on the dock.';
  if (foundCount >= 4) return 'Four lanterns burn against the wet dusk.';
  if (foundCount >= 1) return 'A lantern wakes. The rain eases a little.';
  return 'Rain on the last ferry. Ten things are not as they were.';
}
