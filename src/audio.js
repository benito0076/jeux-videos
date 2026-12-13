// Shared procedural Web Audio synthesizer for Atelier IV
// Zero external audio assets needed — pure musical synthesis.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.28, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  tone(freq, {
    type = 'sine',
    duration = 0.16,
    gain = 0.25,
    attack = 0.008,
    freqEnd = null,
    detune = 0,
    delay = 0,
  } = {}) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    }
    if (detune) osc.detune.setValueAtTime(detune, t);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  noise({ duration = 0.12, gain = 0.18, filterFreq = 1200, type = 'bandpass', delay = 0 } = {}) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    src.start(t);
  }

  // UI & common cues
  click() {
    this.tone(520, { type: 'triangle', duration: 0.06, gain: 0.16, freqEnd: 680 });
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, { type: 'triangle', duration: 0.28, gain: 0.2, delay: i * 0.075 });
    });
  }

  fail() {
    this.tone(240, { type: 'sawtooth', duration: 0.22, gain: 0.18, freqEnd: 110 });
    this.tone(170, { type: 'triangle', duration: 0.26, gain: 0.15, freqEnd: 95, delay: 0.06 });
  }

  // Écho-Chrono cues
  rewind() {
    this.tone(740, { type: 'sine', duration: 0.25, gain: 0.22, freqEnd: 260 });
    this.tone(520, { type: 'triangle', duration: 0.22, gain: 0.16, freqEnd: 880, delay: 0.08 });
    this.noise({ duration: 0.14, gain: 0.08, filterFreq: 1800 });
  }

  plate(active) {
    this.tone(active ? 587.33 : 392, {
      type: 'sine',
      duration: 0.12,
      gain: 0.16,
      freqEnd: active ? 784 : 311,
    });
  }

  // Synth-Dérive cues
  kick() {
    this.tone(145, { type: 'sine', duration: 0.16, gain: 0.36, attack: 0.003, freqEnd: 42 });
  }

  hat() {
    this.noise({ duration: 0.045, gain: 0.09, filterFreq: 6500, type: 'highpass' });
  }

  bass(freq) {
    this.tone(freq, { type: 'sawtooth', duration: 0.18, gain: 0.13, freqEnd: freq * 0.98 });
  }

  synthNote(freq, { bright = false } = {}) {
    this.tone(freq, { type: bright ? 'sawtooth' : 'triangle', duration: 0.2, gain: bright ? 0.14 : 0.18 });
    this.tone(freq * 2, { type: 'sine', duration: 0.14, gain: 0.06 });
  }

  syncBurst() {
    this.tone(880, { type: 'triangle', duration: 0.18, gain: 0.22, freqEnd: 1320 });
    this.tone(659.25, { type: 'sine', duration: 0.24, gain: 0.16 });
  }

  // Gravité & Portails cues
  gravFlip(up) {
    this.tone(up ? 240 : 420, {
      type: 'triangle',
      duration: 0.14,
      gain: 0.2,
      freqEnd: up ? 520 : 210,
    });
  }

  portalShot(isOrange) {
    const base = isOrange ? 460 : 620;
    this.tone(base, { type: 'sine', duration: 0.14, gain: 0.2, freqEnd: base * 1.45 });
  }

  portalWarp() {
    this.tone(330, { type: 'sine', duration: 0.22, gain: 0.24, freqEnd: 990 });
    this.tone(660, { type: 'triangle', duration: 0.18, gain: 0.14, freqEnd: 440, delay: 0.04 });
  }

  // Lumen cues (pentatonic harp / kalimba)
  bloom(index = 0) {
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const f = scale[index % scale.length];
    this.tone(f, { type: 'sine', duration: 0.65, gain: 0.18, attack: 0.015 });
    this.tone(f * 2, { type: 'sine', duration: 0.45, gain: 0.07, attack: 0.02 });
  }

  wilt() {
    this.tone(293.66, { type: 'sine', duration: 0.35, gain: 0.12, freqEnd: 196 });
  }
}

export const sound = new SoundEngine();
