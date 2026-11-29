// audio.js — all sound is synthesized with WebAudio. No audio files.
// A quiet pentatonic loop under the fight, plus punch/kick/whoosh/KO stingers.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicOn = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, filterFreq, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) filter.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    filter.Q.value = 1.1;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur);
  }

  punch() { this.noise(0.09, 0.5, 900, 200); this.tone(140, 0.12, 'sine', 0.55, 55); }
  kick() { this.noise(0.14, 0.55, 500, 120); this.tone(95, 0.18, 'sine', 0.6, 40); }
  whoosh(strength = 1) { this.noise(0.16, 0.22 * strength, 1400, 3200); }
  block() { this.tone(620, 0.07, 'square', 0.16, 420); this.noise(0.05, 0.2, 2400, 1800); }
  jump() { this.tone(280, 0.12, 'sine', 0.14, 520); }
  special() { this.tone(880, 0.25, 'sawtooth', 0.16, 220); this.noise(0.3, 0.25, 900, 3600); }
  hit() { this.noise(0.07, 0.4, 1800, 500); }
  ko() {
    this.tone(392, 0.5, 'sawtooth', 0.3, 98);
    this.tone(196, 0.7, 'square', 0.2, 49);
    this.noise(0.5, 0.4, 700, 90);
  }
  round() { this.tone(523, 0.12, 'square', 0.2); this.tone(784, 0.22, 'square', 0.2); }

  startMusic() {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    // A-minor pentatonic bass + sparse lead, stepped every 240 ms.
    const bass = [110, 0, 110, 0, 130.81, 0, 98, 0, 110, 0, 110, 0, 146.83, 130.81, 98, 0];
    const lead = [440, 0, 523.25, 659.25, 0, 523.25, 440, 0, 392, 0, 440, 523.25, 587.33, 0, 523.25, 0];
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.musicStep % 16;
      const b = bass[i];
      const l = lead[i];
      if (b) this.tone(b, 0.22, 'triangle', 0.16);
      if (l && this.musicStep % 2 === 0) this.tone(l, 0.2, 'sine', 0.07);
      this.musicStep++;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.musicOn = false;
  }
}
