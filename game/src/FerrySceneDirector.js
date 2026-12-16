// Scene director: owns the game state, composes each panel into an offscreen
// buffer (identical texture seeds both sides, so only the ten story events
// differ), and lays out the full frame -- title, forecast HUD, gold found
// rings, the great loupe, rain and the miss splash.

import { DIFFERENCES, PANEL_W, PANEL_H, spotFor } from './DifferenceStorySet.js';
import { consequenceSummary } from './LanternConsequenceSystem.js';
import { composeSky, composeRidges, composeWater, composeFerryBoat, composeDock, lanternString, grainAndVignette, glowAt } from './AtmosphereRenderer.js';
import { stageFerryman, stageChild, stageCat, stageGull, stageBucket, stageRope, stageHat } from './CharacterStage.js';
import { makeRainField, visibleDropCount, splashParticles } from './RainAndReflectionSim.js';
import { hudModel, hudButtons, timeBarFraction } from './ForecastHud.js';
import { LAYOUT, panelOrigin } from './SpotInputController.js';

export const SHOT_FOUNDS = { 1: 4, 2: 6, 3: 8, 4: 10 };

export function createState(seed) {
  return {
    seed: seed || 20261216,
    found: new Set(),
    misses: 0,
    clock: 0,
    timeLimit: 300,
    loupe: { x: 924, y: 420 },
    loupeAimed: false,
    missSplash: null,
    hintPulseAt: -99,
    lastFindAt: -99,
    lastFindId: null,
    won: false,
    shot: 0,
    buffers: null,
    bufferKey: '',
    rainField: makeRainField(777, 340, PANEL_W, PANEL_H),
  };
}

export function shotState(shotNumber, seed) {
  const state = createState(seed);
  state.shot = shotNumber;
  const count = SHOT_FOUNDS[shotNumber] || 4;
  for (let i = 0; i < count; i++) state.found.add(DIFFERENCES[i].id);
  state.won = count >= 10;
  state.clock = 96 + count * 18;
  const next = DIFFERENCES[count] || null;
  if (next) {
    const o = panelOrigin('right');
    state.loupe = { x: o.x + next.right.x, y: o.y + next.right.y };
    state.loupeAimed = true;
  }
  if (shotNumber === 2) {
    // The storm-miss frame: a red splash where a wrong click landed.
    state.misses = 1;
    state.missSplash = { side: 'left', x: 430, y: 140, at: state.clock };
  }
  return state;
}

export function variantFor(side, differenceId) {
  // Left panel is "before", right panel is "after" for every story event.
  return side === 'left';
}

export function composePanel(ctx, state, side, time) {
  const c = consequenceSummary(state);
  const seed = state.seed;
  const before = side === 'left';
  composeSky(ctx, c.phase, seed);
  composeRidges(ctx, c.phase, seed);
  composeWater(ctx, c.phase, seed, before, time);
  composeFerryBoat(ctx, c.phase, seed, c.drift, c.gangplank, before);
  composeDock(ctx, c.phase, seed);
  stageRope(ctx, before, c.drift);
  stageBucket(ctx, seed, before);
  stageFerryman(ctx, seed, { hatOnHead: before, flameHigh: before, phase: c.phase });
  if (!before) stageHat(ctx, 50, 300, 0.92);
  stageChild(ctx, seed, { scarfOn: before, umbrellaOpen: before, phase: c.phase });
  if (before) stageCat(ctx, 92, 436, c.phase >= 4, seed);
  else stageCat(ctx, 472, 182, c.phase >= 4, seed);
  if (before) stageGull(ctx, 545, 96, seed);
  lanternString(ctx, c.lit, time, seed);
  grainAndVignette(ctx, PANEL_W, PANEL_H, seed);
}

export function ensureBuffers(state, time) {
  const key = state.found.size + ':' + state.seed;
  if (state.buffers && state.bufferKey === key) return state.buffers;
  const buffers = {};
  for (const side of ['left', 'right']) {
    const canvas = document.createElement('canvas');
    canvas.width = PANEL_W;
    canvas.height = PANEL_H;
    composePanel(canvas.getContext('2d'), state, side, time);
    buffers[side] = canvas;
  }
  state.buffers = buffers;
  state.bufferKey = key;
  return buffers;
}

export function foundRingPositions(state) {
  // Exactly one gold ring per find, on the right panel, so the picture can
  // be audited against FOUND by counting.
  const o = panelOrigin('right');
  return DIFFERENCES
    .filter((d) => state.found.has(d.id))
    .map((d) => {
      const p = d.ring || d.right;
      return { id: d.id, x: o.x + p.x, y: o.y + p.y };
    });
}

export function loupeDisplayCenter(state) {
  const t = state.loupe;
  if (!state.loupeAimed) return { x: t.x, y: t.y };
  // Aimed loupe sits beside its target with a leader line, so it never
  // covers a found ring and the target spot stays visible in the scene.
  const dx = t.x > LAYOUT.width / 2 ? -1 : 1;
  const dy = t.y > LAYOUT.height / 2 ? -1 : 1;
  let x = t.x + dx * 104;
  let y = t.y + dy * 74;
  if (state.shot === 2) { x = t.x - 150; y = t.y + 10; }
  if (state.shot === 3) { x = t.x - 170; y = t.y - 30; }
  x = Math.max(84, Math.min(LAYOUT.width - 84, x));
  y = Math.max(168, Math.min(LAYOUT.bottomBar - 84, y));
  return { x, y };
}

function rainOverlay(ctx, state, origin, time) {
  const c = consequenceSummary(state);
  const count = visibleDropCount(c.rain, state.rainField.length);
  if (count <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(origin.x, origin.y, PANEL_W, PANEL_H);
  ctx.clip();
  ctx.strokeStyle = 'rgba(190,214,248,0.22)';
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  const slant = -0.22;
  for (let i = 0; i < count; i++) {
    const d = state.rainField[i];
    const y = ((d.y + time * d.speed) % (PANEL_H + 40)) - 20;
    const x = origin.x + ((d.x + slant * y + PANEL_W) % PANEL_W);
    ctx.beginPath();
    ctx.moveTo(x, origin.y + y);
    ctx.lineTo(x + slant * d.len, origin.y + y + d.len);
    ctx.stroke();
  }
  ctx.restore();
}

function missSplashMark(ctx, state) {
  if (!state.missSplash) return;
  const age = state.shot ? 0 : state.clock - state.missSplash.at;
  if (age > 1.4) return;
  const o = panelOrigin(state.missSplash.side);
  const x = o.x + state.missSplash.x;
  const y = o.y + state.missSplash.y;
  const fade = state.shot ? 1 : 1 - age / 1.4;
  ctx.save();
  ctx.globalAlpha = fade;
  glowAt(ctx, x, y, 58, 'rgba(255,80,60,0.8)', 0.5);
  ctx.strokeStyle = '#ff5a44';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 17, y - 17);
  ctx.lineTo(x + 17, y + 17);
  ctx.moveTo(x + 17, y - 17);
  ctx.lineTo(x - 17, y + 17);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,150,130,0.9)';
  ctx.lineWidth = 4;
  for (const p of splashParticles(4242, 14)) {
    ctx.beginPath();
    ctx.moveTo(x + p.dx * 34, y + p.dy * 34);
    ctx.lineTo(x + p.dx * (34 + p.dist), y + p.dy * (34 + p.dist));
    ctx.stroke();
  }
  ctx.restore();
}

function goldRings(ctx, state, time) {
  for (const ring of foundRingPositions(state)) {
    const pulse = state.lastFindId === ring.id && !state.shot
      ? 1 + Math.max(0, 0.35 - (state.clock - state.lastFindAt) * 0.3)
      : 1;
    glowAt(ctx, ring.x, ring.y, 46 * pulse, 'rgba(255,196,77,0.85)', 0.28);
    ctx.save();
    ctx.strokeStyle = '#ffc44d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, 34 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,192,0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, 40 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function greatLoupe(ctx, state, buffers) {
  if (state.won) return;
  const target = state.loupe;
  const center = loupeDisplayCenter(state);
  const radius = 72;
  const zoom = 2.05;
  // Which panel is the target in, and where inside it?
  let side = 'right';
  let local = { x: target.x - LAYOUT.rightPanel.x, y: target.y - LAYOUT.rightPanel.y };
  if (target.x < LAYOUT.rightPanel.x) {
    side = 'left';
    local = { x: target.x - LAYOUT.leftPanel.x, y: target.y - LAYOUT.leftPanel.y };
  }
  local.x = Math.max(0, Math.min(PANEL_W, local.x));
  local.y = Math.max(0, Math.min(PANEL_H, local.y));
  // Leader line and target spot when the loupe sits beside its aim.
  if (state.loupeAimed) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,196,77,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(target.x, target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(target.x, target.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Handle.
  ctx.save();
  ctx.strokeStyle = '#6b4630';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(center.x + radius * 0.68, center.y + radius * 0.68);
  ctx.lineTo(center.x + radius * 1.28, center.y + radius * 1.28);
  ctx.stroke();
  ctx.strokeStyle = '#c98a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(center.x + radius * 0.68, center.y + radius * 0.68);
  ctx.lineTo(center.x + radius * 1.28, center.y + radius * 1.28);
  ctx.stroke();
  ctx.restore();
  // Magnified scene inside the lens.
  ctx.save();
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
  ctx.clip();
  const view = (radius * 2) / zoom;
  ctx.drawImage(
    buffers[side],
    local.x - view / 2, local.y - view / 2, view, view,
    center.x - radius, center.y - radius, radius * 2, radius * 2,
  );
  const sheen = ctx.createLinearGradient(center.x - radius, center.y - radius, center.x + radius, center.y + radius);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(center.x - radius, center.y - radius, radius * 2, radius * 2);
  ctx.restore();
  // Brass rim and crosshair.
  ctx.save();
  ctx.strokeStyle = '#c98a4a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffe9b0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius - 3, 0, Math.PI * 2);
  ctx.stroke();
  // Fine crosshair: a hairline sight, not a plus sign stamped on the lens.
  ctx.strokeStyle = 'rgba(255,233,176,0.75)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(center.x - 13, center.y);
  ctx.lineTo(center.x + 13, center.y);
  ctx.moveTo(center.x, center.y - 13);
  ctx.lineTo(center.x, center.y + 13);
  ctx.stroke();
  ctx.restore();
}

function topBar(ctx, state) {
  const model = hudModel(state);
  ctx.fillStyle = '#171233';
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.topBar);
  ctx.fillStyle = '#ffc44d';
  ctx.font = 'bold 39px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('LAST LANTERN FERRY', 26, 44);
  const pills = [model.foundText, model.rainText, model.nextText];
  ctx.font = 'bold 27px Georgia, serif';
  let x = LAYOUT.width - 22;
  for (let i = pills.length - 1; i >= 0; i--) {
    const w = ctx.measureText(pills[i]).width + 34;
    x -= w;
    ctx.fillStyle = i === 2 ? '#5c2a3a' : '#2c2450';
    ctx.beginPath();
    ctx.roundRect(x, 17, w, 50, 14);
    ctx.fill();
    ctx.strokeStyle = '#c98a4a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(pills[i], x + 17, 44);
    x -= 12;
  }
}

function bottomBar(ctx, state) {
  const model = hudModel(state);
  ctx.fillStyle = '#171233';
  ctx.fillRect(0, LAYOUT.bottomBar, LAYOUT.width, LAYOUT.height - LAYOUT.bottomBar);
  // Time pressure bar along the top edge of the bottom bar.
  ctx.fillStyle = '#33265c';
  ctx.fillRect(0, LAYOUT.bottomBar, LAYOUT.width, 6);
  ctx.fillStyle = '#ffc44d';
  ctx.fillRect(0, LAYOUT.bottomBar, LAYOUT.width * timeBarFraction(state), 6);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(state.won ? 'DAWN — ALL 10 FOUND' : 'CLICK THE DIFFERENCE', 26, 686);
  ctx.fillStyle = '#b8c4e8';
  ctx.font = '21px Georgia, serif';
  const beatX = 26 + ctx.measureText('CLICK THE DIFFERENCE   ').width + 90;
  if (beatX < 700) ctx.fillText(model.beat, beatX, 687);
  ctx.font = 'bold 21px Georgia, serif';
  for (const b of hudButtons(LAYOUT.width)) {
    ctx.fillStyle = '#2c2450';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 11);
    ctx.fill();
    ctx.strokeStyle = '#c98a4a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    const tw = ctx.measureText(b.label).width;
    ctx.fillText(b.label, b.x + (b.w - tw) / 2, b.y + b.h / 2 + 1);
  }
}

export function composeFrame(ctx, state, time) {
  const buffers = ensureBuffers(state, time);
  ctx.fillStyle = '#100c26';
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  for (const side of ['left', 'right']) {
    const o = panelOrigin(side);
    // Hard clip per panel: nothing -- lantern glow, string ends, loupe
    // source -- may bleed across the center divider.
    ctx.save();
    ctx.beginPath();
    ctx.rect(o.x, o.y, PANEL_W, PANEL_H);
    ctx.clip();
    ctx.drawImage(buffers[side], o.x, o.y);
    ctx.restore();
    rainOverlay(ctx, state, o, time);
    ctx.strokeStyle = '#c98a4a';
    ctx.lineWidth = 4;
    ctx.strokeRect(o.x - 2, o.y - 2, PANEL_W + 4, PANEL_H + 4);
  }
  // Clean center divider: plain dark bar, no lantern mark to read as a leak.
  ctx.fillStyle = '#171233';
  ctx.fillRect(624, 88, 32, PANEL_H);
  goldRings(ctx, state, time);
  missSplashMark(ctx, state);
  if (state.clock - state.hintPulseAt < 1.6 && !state.shot) {
    const t = (state.clock - state.hintPulseAt) / 1.6;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(state.loupe.x, state.loupe.y, 24 + t * 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  greatLoupe(ctx, state, buffers);
  topBar(ctx, state);
  bottomBar(ctx, state);
}

export function frameAudit(state) {
  const rings = foundRingPositions(state).length;
  const c = consequenceSummary(state);
  return {
    found: c.found,
    rings,
    litLanternsPerPanel: c.lit,
    rain: c.rain,
    nextRain: c.nextRain,
    consistent: rings === c.found && c.lit === c.found && c.rain === 100 - 10 * c.found,
  };
}
