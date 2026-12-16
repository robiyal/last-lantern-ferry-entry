// Rain, ripples and reflections. Everything is seeded so both panels share
// the same weather and a screenshot run is reproducible; intensity follows
// the consequence system, easing as lanterns light.

export function seededRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeRainField(seed, count, w, h) {
  const rng = seededRng(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({ x: rng() * w, y: rng() * h, len: 12 + rng() * 20, speed: 520 + rng() * 380 });
  }
  return drops;
}

export function stepRain(drops, dt, w, h, slant) {
  for (const d of drops) {
    d.y += d.speed * dt;
    d.x += slant * d.speed * dt;
    if (d.y > h + 30) { d.y = -30; d.x = (d.x + w * 0.37) % w; }
    if (d.x > w + 30) d.x -= w + 60;
  }
  return drops;
}

export function visibleDropCount(rainPercent, maxDrops) {
  return Math.round((rainPercent / 100) * maxDrops);
}

export function rippleRings(seed, count, w, yBase, ySpan) {
  const rng = seededRng(seed);
  const rings = [];
  for (let i = 0; i < count; i++) {
    rings.push({ x: rng() * w, y: yBase + rng() * ySpan, r: 4 + rng() * 14, phase: rng() * 6.28 });
  }
  return rings;
}

export function reflectionStreaks(seed, centerX, topY, length, spread) {
  // Broken horizontal glints under a light source, narrowing with depth.
  const rng = seededRng(seed);
  const streaks = [];
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    streaks.push({
      x: centerX + (rng() - 0.5) * spread * (0.4 + t),
      y: topY + t * length,
      w: 8 + rng() * 30 * (1 - t * 0.5),
      alpha: 0.5 * (1 - t) + 0.08,
    });
  }
  return streaks;
}

export function splashParticles(seed, count) {
  const rng = seededRng(seed);
  const parts = [];
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    parts.push({ dx: Math.cos(angle), dy: Math.sin(angle) * 0.6, dist: 14 + rng() * 34 });
  }
  return parts;
}

export function fogBands(seed, w, yBase) {
  const rng = seededRng(seed);
  const bands = [];
  for (let i = 0; i < 5; i++) {
    bands.push({
      x: rng() * w * 0.7,
      y: yBase + i * 16 + rng() * 8,
      w: 180 + rng() * 260,
      alpha: 0.05 + rng() * 0.06,
      drift: 4 + rng() * 8,
    });
  }
  return bands;
}
