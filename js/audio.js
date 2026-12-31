// Tiny WebAudio synth: UI blips, race effects and an engine hum.
export class SoundEngine {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.ctx = null;
    this.master = null;
    this.engine = null;
    this.noiseBuf = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.9 : 0;
        this.master.connect(this.ctx.destination);
      } catch (err) { this.ctx = null; return; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.master) this.master.gain.value = this.enabled ? 0.9 : 0;
    if (!this.enabled) this.engineGain(0);
  }

  tone(freq, dur, opts = {}) {
    if (!this.ctx || !this.enabled) return;
    const { type = 'sine', vol = 0.12, when = 0, slideTo = null, attack = 0.008 } = opts;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.04);
  }

  noise(dur, opts = {}) {
    if (!this.ctx || !this.enabled) return;
    const { vol = 0.25, cutoff = 900, when = 0, rate = 0.45 } = opts;
    if (!this.noiseBuf) {
      const len = Math.floor(this.ctx.sampleRate * 1.2);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    const t0 = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff * rate), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter); filter.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  click() { this.tone(620, 0.06, { type: 'triangle', vol: 0.07 }); }
  soft() { this.tone(440, 0.05, { type: 'sine', vol: 0.05 }); }
  select() { this.tone(520, 0.07, { type: 'triangle', vol: 0.08 }); this.tone(780, 0.09, { type: 'triangle', vol: 0.07, when: 0.05 }); }
  deny() { this.tone(210, 0.16, { type: 'square', vol: 0.07, slideTo: 140 }); }
  countdown(n) { this.tone(n === 0 ? 880 : 440, 0.14, { type: 'square', vol: 0.08 }); }
  go() { this.tone(880, 0.42, { type: 'square', vol: 0.09 }); this.tone(1320, 0.42, { type: 'triangle', vol: 0.07, when: 0.02 }); }
  pickup() { this.tone(660, 0.07, { type: 'triangle', vol: 0.09 }); this.tone(990, 0.11, { type: 'triangle', vol: 0.08, when: 0.06 }); }
  use() { this.tone(380, 0.14, { type: 'sawtooth', vol: 0.07, slideTo: 820 }); }
  boost() { this.tone(200, 0.34, { type: 'sawtooth', vol: 0.09, slideTo: 760 }); this.noise(0.3, { vol: 0.12, cutoff: 1600, rate: 0.6 }); }
  hit() { this.noise(0.24, { vol: 0.22, cutoff: 900 }); this.tone(170, 0.28, { type: 'sawtooth', vol: 0.12, slideTo: 60 }); }
  explode() { this.noise(0.52, { vol: 0.36, cutoff: 1100 }); this.tone(105, 0.46, { type: 'sine', vol: 0.3, slideTo: 32 }); }
  lap() { this.tone(784, 0.11, { type: 'triangle', vol: 0.09 }); this.tone(1046, 0.16, { type: 'triangle', vol: 0.09, when: 0.09 }); }
  finish(place) {
    const notes = place === 1 ? [523, 659, 784, 1046, 1318, 1568] : place <= 3 ? [523, 659, 784, 988] : [440, 554, 659];
    notes.forEach((n, i) => this.tone(n, 0.22, { type: 'triangle', vol: 0.11, when: i * 0.11 }));
  }
  buy() { [660, 880, 1320].forEach((n, i) => this.tone(n, 0.17, { type: 'triangle', vol: 0.11, when: i * 0.08 })); }
  coin() { this.tone(1200, 0.06, { type: 'triangle', vol: 0.07 }); this.tone(1600, 0.1, { type: 'triangle', vol: 0.06, when: 0.05 }); }

  engineStart() {
    if (!this.ctx || this.engine) return;
    try {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth'; osc2.type = 'square';
      osc.frequency.value = 64; osc2.frequency.value = 32;
      filter.type = 'lowpass'; filter.frequency.value = 420; filter.Q.value = 3;
      gain.gain.value = 0;
      osc.connect(filter); osc2.connect(filter); filter.connect(gain); gain.connect(this.master);
      osc.start(); osc2.start();
      this.engine = { osc, osc2, filter, gain };
    } catch (err) { this.engine = null; }
  }

  engineGain(v) {
    if (!this.engine || !this.ctx) return;
    this.engine.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08);
  }

  engineUpdate(ratio, active) {
    if (!this.engine || !this.ctx) return;
    const r = Math.max(0, Math.min(1.4, ratio));
    const t = this.ctx.currentTime;
    const on = active && this.enabled;
    this.engine.osc.frequency.setTargetAtTime(58 + r * 110, t, 0.07);
    this.engine.osc2.frequency.setTargetAtTime(29 + r * 55, t, 0.07);
    this.engine.filter.frequency.setTargetAtTime(360 + r * 520, t, 0.08);
    this.engine.gain.gain.setTargetAtTime(on ? 0.022 + r * 0.022 : 0, t, 0.08);
  }

  engineStop() {
    const e = this.engine;
    this.engine = null;
    if (!e) return;
    try {
      e.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      setTimeout(() => { try { e.osc.stop(); e.osc2.stop(); e.osc.disconnect(); e.osc2.disconnect(); } catch (err) {} }, 250);
    } catch (err) {}
  }
}
