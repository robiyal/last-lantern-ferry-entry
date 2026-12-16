// Game loop and wiring: pointer, touch and keyboard hunting, the clock,
// sound cues, shot mode for screenshots, and a small test surface.

import { createState, shotState, composeFrame, frameAudit } from './FerrySceneDirector.js';
import { applyFind, applyMiss, consequenceSummary } from './LanternConsequenceSystem.js';
import { classifyClick, keyboardAction, hintTarget, canvasPoint, clampLoupe } from './SpotInputController.js';
import { hudButtons, hudButtonAt, announceText } from './ForecastHud.js';
import { FerryAudioSynth } from './FerryAudioSynth.js';
import { LAYOUT } from './SpotInputController.js';

export function parseShotMode(search) {
  const params = new URLSearchParams(search || '');
  const shot = Number(params.get('shot') || 0);
  const seed = Number(params.get('seed') || 20261216);
  return { shot: shot >= 1 && shot <= 4 ? shot : 0, seed };
}

export function bootGame(canvas, statusEl) {
  const { shot, seed } = parseShotMode(window.location.search);
  let state = shot ? shotState(shot, seed) : createState(seed);
  const ctx = canvas.getContext('2d');
  const audio = new FerryAudioSynth();
  let lastStamp = performance.now();
  let elapsed = shot ? 3.7 : 0;

  function announce() {
    if (statusEl) statusEl.textContent = announceText(state);
  }

  function restart() {
    state = createState(seed);
    elapsed = 0;
    announce();
  }

  function handleFind(difference) {
    if (!applyFind(state, difference.id)) return;
    audio.ensureStarted();
    audio.bellForFind(state.found.size);
    audio.setRainLevel(consequenceSummary(state).rain);
    if (state.won) audio.dawnChord();
    announce();
  }

  function handleMiss(hit) {
    applyMiss(state, hit.side, hit.localX, hit.localY);
    audio.ensureStarted();
    audio.missThud();
    announce();
  }

  function pressAt(x, y) {
    if (state.shot) return;
    const button = hudButtonAt(hudButtons(LAYOUT.width), x, y);
    if (button) {
      if (button.id === 'hint') { hintTarget(state); state.loupeAimed = true; }
      if (button.id === 'mute') { audio.ensureStarted(); audio.toggleMute(); }
      if (button.id === 'restart') restart();
      return;
    }
    const hit = classifyClick(state, x, y);
    if (hit.kind === 'find') handleFind(hit.difference);
    else if (hit.kind === 'miss') handleMiss(hit);
  }

  canvas.addEventListener('pointermove', (event) => {
    if (state.shot) return;
    const p = canvasPoint(canvas, event.clientX, event.clientY);
    state.loupe = p;
    state.loupeAimed = false;
    clampLoupe(state);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event.clientX, event.clientY);
    state.loupe = p;
    state.loupeAimed = false;
    pressAt(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if (state.shot) return;
    const action = keyboardAction(state, event.key);
    if (action.kind === 'confirm') pressAt(action.x, action.y);
    else if (action.kind === 'hint') { hintTarget(state); state.loupeAimed = true; }
    else if (action.kind === 'mute') { audio.ensureStarted(); audio.toggleMute(); }
    else if (action.kind === 'restart') restart();
    if (action.kind !== 'none') event.preventDefault();
  });

  function frame(stamp) {
    const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
    lastStamp = stamp;
    if (!state.shot) {
      elapsed += dt;
      if (!state.won) state.clock += dt;
      if (state.fogPulse > 0) state.fogPulse = Math.max(0, state.fogPulse - dt);
    }
    composeFrame(ctx, state, elapsed);
    requestAnimationFrame(frame);
  }
  announce();
  requestAnimationFrame(frame);

  // Test and screenshot surface: state audit without reaching into closures.
  window.__ferry = {
    audit: () => frameAudit(state),
    found: () => [...state.found],
    misses: () => state.misses,
    pressAt,
    restart,
  };
  return { getState: () => state };
}

if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  if (canvas) bootGame(canvas, document.getElementById('status'));
}
