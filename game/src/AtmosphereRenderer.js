// Atmosphere: layered sky, mountain silhouettes, reflective water, the dock
// and the ferry itself. Painterly by construction -- seeded brush dabs over
// every large field, one warm light source, grain burned into the static
// buffer -- so no surface reads as flat vector fill.

import { seededRng, reflectionStreaks, fogBands } from './RainAndReflectionSim.js';

export const PHASE_PALETTES = [
  { skyTop: '#221b4a', skyMid: '#55295e', horizon: '#e8763a', water: '#16304f', ridge: '#2c2450', ridgeFar: '#453063' },
  { skyTop: '#2b2350', skyMid: '#6d3260', horizon: '#f08a3c', water: '#1a3657', ridge: '#322a58', ridgeFar: '#513a6e' },
  { skyTop: '#2e2a5c', skyMid: '#7a4066', horizon: '#f59a44', water: '#1f3f63', ridge: '#3a3266', ridgeFar: '#5f447c' },
  { skyTop: '#35507e', skyMid: '#8a5a7a', horizon: '#ffb257', water: '#27506f', ridge: '#44507a', ridgeFar: '#6d5a8a' },
  { skyTop: '#5a90c4', skyMid: '#e09a6a', horizon: '#ffe09a', water: '#2f6d8f', ridge: '#6478a0', ridgeFar: '#9a88ac' },
];

export function paletteForPhase(phase) {
  return PHASE_PALETTES[Math.max(0, Math.min(4, phase))];
}

export function brushField(ctx, rng, x, y, w, h, colors, count, angle, length, alpha) {
  // Gouache dabs: rotated ellipses with seeded lightness jitter, direction
  // following the zone. The same seed serves both panels, so the texture is
  // identical and only the ten story differences separate the pictures.
  for (let i = 0; i < count; i++) {
    const cx = x + rng() * w;
    const cy = y + rng() * h;
    const len = length * (0.6 + rng() * 0.9);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + (rng() - 0.5) * 0.22);
    ctx.globalAlpha = alpha * (0.55 + rng() * 0.7);
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, len, len * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function glowAt(ctx, x, y, radius, color, strength) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function composeSky(ctx, phase, seed) {
  const p = paletteForPhase(phase);
  const grad = ctx.createLinearGradient(0, 0, 0, 360);
  grad.addColorStop(0, p.skyTop);
  grad.addColorStop(0.55, p.skyMid);
  grad.addColorStop(1, p.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 368);
  const rng = seededRng(seed);
  brushField(ctx, rng, 0, 0, 600, 200, [p.skyTop, p.skyMid, '#3a2c66'], 150, 0, 46, 0.16);
  brushField(ctx, rng, 0, 180, 600, 170, [p.skyMid, p.horizon, '#c95a4a'], 170, 0, 52, 0.15);
  // Cross-hue glazes so the dusk is many materials, not one gradient.
  brushField(ctx, rng, 0, 40, 600, 300, ['#7a4a8a', '#2c6a7a', '#c96a7a', '#e8a558', '#4a5a9e'], 210, 0.03, 40, 0.07);
  // Sweeping cloud bands, layered translucent strokes rather than blobs.
  for (let band = 0; band < 4; band++) {
    const y = 52 + band * 54 + rng() * 14;
    const cloudColors = phase >= 4 ? ['#7a6a9e', '#a87a8a'] : phase >= 3 ? ['#3a3266', '#5c447c'] : ['#1d1840', '#33265c'];
    brushField(ctx, rng, -30, y, 660, 26, cloudColors, 46, -0.04, 72, phase >= 4 ? 0.13 : 0.2);
    brushField(ctx, rng, -30, y + 16, 660, 12, [p.horizon], 26, -0.04, 60, 0.12);
  }
  if (phase <= 2) {
    ctx.fillStyle = '#ffe9c4';
    for (let i = 0; i < 42; i++) {
      ctx.globalAlpha = 0.25 + rng() * 0.6;
      ctx.fillRect(rng() * 600, rng() * 150, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // The moon, high left, with a warm halo.
  glowAt(ctx, 82, 92, 74, 'rgba(255,230,180,0.55)', 0.5);
  ctx.fillStyle = phase >= 4 ? '#fff3d0' : '#f7e3b0';
  ctx.beginPath();
  ctx.arc(82, 92, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,180,130,0.5)';
  for (const [dx, dy, r] of [[-9, -6, 6], [10, 8, 5], [4, -14, 4]]) {
    ctx.beginPath();
    ctx.arc(82 + dx, 92 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function composeRidges(ctx, phase, seed) {
  const p = paletteForPhase(phase);
  const rng = seededRng(seed + 7);
  ctx.fillStyle = p.ridgeFar;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.bezierCurveTo(90, 238, 170, 268, 250, 300);
  ctx.bezierCurveTo(340, 232, 430, 262, 520, 296);
  ctx.bezierCurveTo(560, 310, 585, 318, 600, 324);
  ctx.lineTo(600, 368);
  ctx.lineTo(0, 368);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.ridge;
  ctx.beginPath();
  ctx.moveTo(0, 356);
  ctx.bezierCurveTo(70, 292, 150, 306, 225, 336);
  ctx.bezierCurveTo(320, 296, 420, 320, 600, 350);
  ctx.lineTo(600, 372);
  ctx.lineTo(0, 372);
  ctx.closePath();
  ctx.fill();
  brushField(ctx, rng, 0, 270, 600, 90, [p.ridge, p.ridgeFar], 90, 0.1, 34, 0.14);
  // A far shore light or two, tiny and warm.
  for (const x of [128, 352]) {
    glowAt(ctx, x, 338, 16, 'rgba(255,190,90,0.8)', 0.55);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x - 2, 336, 4, 4);
  }
}

export function composeWater(ctx, phase, seed, moonWhole, time) {
  const p = paletteForPhase(phase);
  const grad = ctx.createLinearGradient(0, 360, 0, 500);
  grad.addColorStop(0, p.horizon);
  grad.addColorStop(0.18, p.water);
  grad.addColorStop(1, '#10243e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 360, 600, 150);
  const rng = seededRng(seed + 13);
  brushField(ctx, rng, 0, 362, 600, 130, [p.water, '#27507a', p.horizon], 190, 0, 38, 0.16);
  brushField(ctx, rng, 0, 364, 600, 124, ['#2c7a8a', '#7a4a7e', '#c98a5a', '#3a6a9e'], 150, 0, 30, 0.08);
  // The moon's path: whole shimmering column, or broken into scattered
  // fragments by ripples -- one of the ten differences.
  if (moonWhole) {
    for (const s of reflectionStreaks(seed + 21, 88, 372, 78, 46)) {
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#ffe6b0';
      ctx.fillRect(s.x - s.w / 2, s.y, s.w, 3);
    }
  } else {
    const frag = seededRng(seed + 99);
    for (let i = 0; i < 22; i++) {
      ctx.globalAlpha = 0.3 + frag() * 0.45;
      ctx.fillStyle = '#ffe6b0';
      ctx.fillRect(28 + frag() * 128, 370 + frag() * 84, 8 + frag() * 18, 4);
    }
  }
  ctx.globalAlpha = 1;
  // Lantern light spilled on the water under the ferryman's hand.
  for (const s of reflectionStreaks(seed + 31, 300, 386, 66, 60)) {
    ctx.globalAlpha = s.alpha * 0.8;
    ctx.fillStyle = '#ffc44d';
    ctx.fillRect(s.x - s.w / 2, s.y, s.w, 3);
  }
  ctx.globalAlpha = 1;
  // Stratified fog over the water, drifting with time.
  for (const band of fogBands(seed + 41, 600, 348)) {
    const x = ((band.x + time * band.drift) % 760) - 120;
    ctx.save();
    ctx.globalAlpha = band.alpha;
    ctx.fillStyle = '#cfd8ee';
    ctx.beginPath();
    ctx.ellipse(x + band.w / 2, band.y, band.w / 2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function composeFerryBoat(ctx, phase, seed, drift, gangplank, windowLit) {
  const rng = seededRng(seed + 53);
  ctx.save();
  ctx.translate(drift, 0);
  // Hull: a broad wooden ferry, bow curving up at the right.
  const hull = ctx.createLinearGradient(0, 330, 0, 452);
  hull.addColorStop(0, '#6b4630');
  hull.addColorStop(0.5, '#4e3122');
  hull.addColorStop(1, '#33200f');
  ctx.fillStyle = hull;
  const hullPath = new Path2D();
  hullPath.moveTo(372, 348);
  hullPath.lineTo(566, 348);
  hullPath.bezierCurveTo(592, 352, 598, 372, 590, 398);
  hullPath.bezierCurveTo(578, 434, 540, 452, 480, 454);
  hullPath.lineTo(404, 452);
  hullPath.bezierCurveTo(378, 430, 366, 388, 372, 348);
  hullPath.closePath();
  ctx.fill(hullPath);
  ctx.save();
  ctx.clip(hullPath);
  brushField(ctx, rng, 380, 352, 205, 92, ['#6b4630', '#54371f', '#7d5538'], 110, 0.02, 34, 0.18);
  // Two-tone cel wash: cool stern shadow, warm lantern pool amidships.
  const hullShade = ctx.createLinearGradient(366, 348, 598, 454);
  hullShade.addColorStop(0, 'rgba(255,190,100,0.28)');
  hullShade.addColorStop(0.5, 'rgba(0,0,0,0)');
  hullShade.addColorStop(1, 'rgba(10,14,30,0.45)');
  ctx.fillStyle = hullShade;
  ctx.fillRect(360, 340, 245, 120);
  // Wet bow wash: lantern-orange sheen pooling on the curved bow boards,
  // brightest at the waterline curve and streaked along the plank seams.
  const bowWash = ctx.createRadialGradient(566, 404, 6, 566, 404, 118);
  bowWash.addColorStop(0, 'rgba(255,170,80,0.42)');
  bowWash.addColorStop(0.55, 'rgba(232,124,52,0.20)');
  bowWash.addColorStop(1, 'rgba(232,124,52,0)');
  ctx.fillStyle = bowWash;
  ctx.beginPath();
  ctx.ellipse(548, 404, 92, 52, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'round';
  for (const [sy, sx, len, a] of [[386, 492, 84, 0.34], [404, 478, 102, 0.4], [422, 492, 82, 0.3], [438, 516, 56, 0.24]]) {
    ctx.strokeStyle = 'rgba(255,196,110,' + a + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + len / 2, sy + 5, sx + len, sy - 4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20,12,6,0.9)';
  ctx.lineWidth = 5;
  ctx.stroke(hullPath);
  ctx.translate(1.2, 1);
  ctx.strokeStyle = 'rgba(20,12,6,0.35)';
  ctx.lineWidth = 2.8;
  ctx.stroke(hullPath);
  ctx.restore();
  ctx.strokeStyle = 'rgba(30,18,8,0.55)';
  ctx.lineWidth = 2;
  for (const y of [378, 404, 428]) {
    ctx.beginPath();
    ctx.moveTo(374, y);
    ctx.bezierCurveTo(450, y + 6, 540, y + 4, 592, y - 8);
    ctx.stroke();
  }
  // Gunwale rim catching lantern light.
  ctx.strokeStyle = '#c98a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(372, 348);
  ctx.lineTo(566, 348);
  ctx.bezierCurveTo(590, 352, 597, 366, 594, 384);
  ctx.stroke();
  // Cabin with a pitched roof.
  const cabin = ctx.createLinearGradient(0, 216, 0, 348);
  cabin.addColorStop(0, '#7a4f34');
  cabin.addColorStop(1, '#503222');
  ctx.fillStyle = cabin;
  const cabinPath = new Path2D();
  cabinPath.rect(448, 240, 128, 110);
  ctx.fill(cabinPath);
  ctx.save();
  ctx.clip(cabinPath);
  brushField(ctx, rng, 450, 244, 124, 102, ['#7a4f34', '#5f3c26', '#8a5f3e'], 80, Math.PI / 2, 26, 0.16);
  const cabinShade = ctx.createLinearGradient(448, 240, 576, 350);
  cabinShade.addColorStop(0, 'rgba(255,190,100,0.22)');
  cabinShade.addColorStop(0.55, 'rgba(0,0,0,0)');
  cabinShade.addColorStop(1, 'rgba(10,14,30,0.4)');
  ctx.fillStyle = cabinShade;
  ctx.fillRect(448, 240, 128, 110);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(20,12,6,0.85)';
  ctx.lineWidth = 4.5;
  ctx.stroke(cabinPath);
  ctx.restore();
  ctx.fillStyle = '#3c2a3a';
  ctx.beginPath();
  ctx.moveTo(436, 244);
  ctx.lineTo(512, 206);
  ctx.lineTo(588, 244);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8a558';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(436, 244);
  ctx.lineTo(512, 206);
  ctx.lineTo(588, 244);
  ctx.stroke();
  // Cabin window: lamp lit or dark -- one of the ten differences.
  if (windowLit) glowAt(ctx, 516, 278, 62, 'rgba(255,190,80,0.85)', 0.65);
  ctx.fillStyle = windowLit ? '#ffd98a' : '#1c2438';
  ctx.fillRect(492, 254, 48, 48);
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 5;
  ctx.strokeRect(492, 254, 48, 48);
  ctx.beginPath();
  ctx.moveTo(516, 254);
  ctx.lineTo(516, 302);
  ctx.moveTo(492, 278);
  ctx.lineTo(540, 278);
  ctx.stroke();
  if (windowLit) {
    ctx.fillStyle = 'rgba(255,244,200,0.85)';
    ctx.fillRect(496, 258, 16, 18);
  }
  // Mast and rigging; the gull sits at its top (staged by CharacterStage).
  ctx.strokeStyle = '#2e1c10';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(545, 348);
  ctx.lineTo(545, 108);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(20,14,24,0.7)';
  ctx.beginPath();
  ctx.moveTo(545, 116);
  ctx.lineTo(462, 240);
  ctx.moveTo(545, 116);
  ctx.lineTo(590, 348);
  ctx.stroke();
  // A small pennant that lifts as the rain eases.
  ctx.fillStyle = '#d93a2b';
  ctx.beginPath();
  ctx.moveTo(545, 112);
  ctx.lineTo(545 + 30 + phase * 4, 120 + phase);
  ctx.lineTo(545, 132);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Gangplank: down, slack, raised, gone -- the ferry leaving, frame by frame.
  if (gangplank <= 1) {
    ctx.save();
    ctx.translate(400, 452);
    ctx.rotate(gangplank === 0 ? 0.1 : 0.02);
    ctx.fillStyle = '#5f3c26';
    ctx.fillRect(-86, -7, 92, 13);
    ctx.strokeStyle = 'rgba(30,18,8,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-78 + i * 18, -7);
      ctx.lineTo(-78 + i * 18, 6);
      ctx.stroke();
    }
    ctx.restore();
  } else if (gangplank === 2) {
    ctx.save();
    ctx.translate(408, 448);
    ctx.rotate(-0.62);
    ctx.fillStyle = '#5f3c26';
    ctx.fillRect(-6, -92, 13, 96);
    ctx.restore();
  }
}

export function composeDock(ctx, phase, seed) {
  const rng = seededRng(seed + 67);
  // Foreground dock planks in perspective, wet sheen toward the lantern.
  const grad = ctx.createLinearGradient(0, 452, 0, 564);
  grad.addColorStop(0, '#4a3423');
  grad.addColorStop(1, '#2c1d12');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(600, 452);
  ctx.lineTo(600, 564);
  ctx.lineTo(0, 564);
  ctx.closePath();
  ctx.fill();
  brushField(ctx, rng, 0, 456, 600, 104, ['#5f3c26', '#3c2716', '#6b4630'], 170, 0.16, 44, 0.18);
  brushField(ctx, rng, 0, 458, 600, 100, ['#7a5a7e', '#2c5a6a', '#a86a4a'], 110, 0.16, 36, 0.07);
  ctx.strokeStyle = 'rgba(18,10,4,0.65)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 7; i++) {
    const xTop = i * 86 - 10;
    ctx.beginPath();
    ctx.moveTo(xTop, 466 - i * 2);
    ctx.lineTo(xTop - 34, 564);
    ctx.stroke();
  }
  for (const y of [492, 524]) {
    ctx.beginPath();
    ctx.moveTo(0, y + 8);
    ctx.lineTo(600, y - 8);
    ctx.stroke();
  }
  // Wet-deck lantern reflection, station-floor style: a long warm smear
  // running from under the great lantern toward the viewer, broken into
  // horizontal streaks by the plank seams, plus a broad soft pool.
  ctx.save();
  const poolGrad = ctx.createRadialGradient(300, 512, 8, 300, 512, 190);
  poolGrad.addColorStop(0, 'rgba(255,196,100,0.5)');
  poolGrad.addColorStop(0.55, 'rgba(232,140,60,0.22)');
  poolGrad.addColorStop(1, 'rgba(232,140,60,0)');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(300, 518, 205, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  const streakRng = seededRng(seed + 97);
  for (let i = 0; i < 46; i++) {
    const t = i / 45;
    const y = 472 + t * 88;
    const spread = 26 + t * 120;
    const w = 14 + streakRng() * (30 + t * 70);
    const x = 300 + (streakRng() - 0.5) * spread;
    ctx.globalAlpha = 0.5 * (1 - t * 0.55) * (0.5 + streakRng() * 0.5);
    ctx.fillStyle = streakRng() > 0.35 ? '#ffc44d' : '#ffe0a0';
    ctx.fillRect(x - w / 2, y, w, 2.6);
  }
  ctx.globalAlpha = 1;
  // Thin warm kiss along the wet plank edges nearest the lantern pool:
  // broken highlights on the two cross seams and the centre board joins,
  // brightest under the lantern and dying toward the panel edges.
  ctx.lineCap = 'round';
  for (const seamY of [500, 532]) {
    for (let seg = 0; seg < 9; seg++) {
      const sx = 96 + seg * 52 + (streakRng() - 0.5) * 14;
      const near = 1 - Math.min(1, Math.abs(sx + 20 - 300) / 260);
      ctx.strokeStyle = 'rgba(255,206,120,' + (0.10 + near * 0.30).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, seamY - (sx - 300) * 0.012);
      ctx.lineTo(sx + 26 + streakRng() * 18, seamY - (sx + 34 - 300) * 0.012);
      ctx.stroke();
    }
  }
  for (const joinX of [214, 300, 386]) {
    ctx.strokeStyle = 'rgba(255,196,100,0.30)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(joinX + 12, 474);
    ctx.lineTo(joinX - 6, 556);
    ctx.stroke();
  }
  // Second warm pool where the child stands: the lantern light reaches
  // past the ferryman and spreads on the wet boards under the small
  // boots, streaked toward the viewer like the station floor.
  const childPool = ctx.createRadialGradient(408, 540, 6, 408, 540, 132);
  childPool.addColorStop(0, 'rgba(255,186,92,0.46)');
  childPool.addColorStop(0.55, 'rgba(232,132,56,0.20)');
  childPool.addColorStop(1, 'rgba(232,132,56,0)');
  ctx.fillStyle = childPool;
  ctx.beginPath();
  ctx.ellipse(408, 542, 138, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const y = 508 + t * 52;
    const spread = 30 + t * 110;
    const w = 12 + streakRng() * (24 + t * 52);
    const x = 408 + (streakRng() - 0.5) * spread;
    ctx.globalAlpha = 0.44 * (1 - t * 0.5) * (0.5 + streakRng() * 0.5);
    ctx.fillStyle = streakRng() > 0.35 ? '#ffb84d' : '#ffe0a0';
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Puddle catching the lantern pool.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath();
  ctx.ellipse(300, 538, 96, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#ffc44d';
  ctx.beginPath();
  ctx.ellipse(300, 536, 52, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Mooring post (the hat hangs here in one panel) and the barrel.
  ctx.fillStyle = '#3c2716';
  ctx.fillRect(42, 318, 15, 196);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(38, 310, 23, 14);
  const barrel = ctx.createLinearGradient(52, 0, 132, 0);
  barrel.addColorStop(0, '#54371f');
  barrel.addColorStop(0.5, '#7a4f34');
  barrel.addColorStop(1, '#402a18');
  ctx.fillStyle = barrel;
  ctx.beginPath();
  ctx.moveTo(56, 472);
  ctx.bezierCurveTo(48, 506, 52, 534, 60, 552);
  ctx.lineTo(124, 552);
  ctx.bezierCurveTo(132, 534, 136, 506, 128, 472);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241408';
  ctx.lineWidth = 4;
  for (const y of [488, 528]) {
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.bezierCurveTo(80, y + 6, 104, y + 6, 132, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5f3e';
  ctx.beginPath();
  ctx.ellipse(92, 472, 37, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bollard for the mooring rope.
  ctx.fillStyle = '#2c1d12';
  ctx.fillRect(546, 492, 20, 44);
  ctx.fillStyle = '#54371f';
  ctx.beginPath();
  ctx.ellipse(556, 492, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function lanternString(ctx, litCount, time, seed) {
  // Ten dock lanterns on a sagging line across the top of the panel. The lit
  // ones are the consequence made visible; the dark ones are the target.
  const rng = seededRng(seed + 71);
  ctx.strokeStyle = 'rgba(16,12,28,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.quadraticCurveTo(300, 58, 606, 18);
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10;
    const x = -6 + t * 612;
    const y = 18 + Math.sin(t * Math.PI) * 30 + 12;
    const lit = i < litCount;
    const flicker = lit ? 0.9 + Math.sin(time * 7 + i * 1.7 + rng() * 0.2) * 0.1 : 1;
    if (lit) glowAt(ctx, x, y + 12, 44 * flicker, 'rgba(255,190,80,0.9)', 0.55);
    ctx.strokeStyle = 'rgba(16,12,28,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = lit ? '#ffc44d' : '#2a3350';
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x + 11, y);
    ctx.lineTo(x + 8, y + 26);
    ctx.lineTo(x - 8, y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = lit ? '#8a5a1a' : '#141b30';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#fff0c0';
      ctx.beginPath();
      ctx.ellipse(x, y + 13, 4.5, 8 * flicker, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(160,180,220,0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 4);
      ctx.lineTo(x - 4, y + 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#1c1428';
    ctx.fillRect(x - 12, y - 5, 24, 6);
  }
}

export function grainAndVignette(ctx, w, h, seed) {
  const rng = seededRng(seed + 83);
  ctx.save();
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = 0.03 + rng() * 0.05;
    ctx.fillStyle = rng() > 0.5 ? '#ffffff' : '#0a0618';
    ctx.fillRect(rng() * w, rng() * h, 1.6, 1.6);
  }
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  v.addColorStop(0, 'rgba(10,6,24,0)');
  v.addColorStop(1, 'rgba(10,6,24,0.42)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
