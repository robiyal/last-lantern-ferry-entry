// Synthesized sound, no assets: rain noise that thins as lanterns light, a
// soft bell on each find, a low thud on a miss, and a dawn chord at the end.

export class FerryAudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainGain = null;
  }

  ensureStarted() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startRainBed();
  }

  startRainBed() {
    const ctx = this.ctx;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 0.7;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.05;
    source.connect(filter).connect(this.rainGain).connect(ctx.destination);
    source.start();
  }

  setRainLevel(rainPercent) {
    if (!this.ctx || !this.rainGain) return;
    const target = this.muted ? 0 : 0.085 * (rainPercent / 100);
    this.rainGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.8);
  }

  tone(freq, when, duration, gainValue, type) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + duration + 0.05);
  }

  bellForFind(foundCount) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
    const note = scale[Math.min(9, Math.max(0, foundCount - 1))];
    this.tone(note, 0, 1.1, 0.12, 'sine');
    this.tone(note * 2, 0, 0.5, 0.035, 'sine');
  }

  missThud() {
    this.tone(92, 0, 0.28, 0.14, 'triangle');
    this.tone(61, 0.02, 0.34, 0.1, 'sine');
  }

  dawnChord() {
    for (const [i, freq] of [261.63, 329.63, 392, 523.25, 659.25].entries()) {
      this.tone(freq, i * 0.14, 2.4, 0.08, 'sine');
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.linearRampToValueAtTime(this.muted ? 0 : 0.04, this.ctx.currentTime + 0.2);
    }
    return this.muted;
  }
}
