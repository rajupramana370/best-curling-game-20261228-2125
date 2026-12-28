// Synthesised rink sounds with WebAudio — no audio files, nothing loaded.
// Granite rumble while a stone runs, a clack on contact, broom swish while
// sweeping, and a little two-note chime when an end is scored.

const rinkAudio = {
  ctx: null, rumbleGain: null, swishGain: null, muted: false,

  ensure() {
    if (this.ctx || typeof window === 'undefined' || !window.AudioContext) return;
    const ctx = new window.AudioContext();
    this.ctx = ctx;
    const noise = this.noiseBuffer();
    // Low rumble loop for the running stone.
    const rumble = ctx.createBufferSource();
    rumble.buffer = noise; rumble.loop = true;
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass'; rumbleFilter.frequency.value = 240;
    this.rumbleGain = ctx.createGain(); this.rumbleGain.gain.value = 0;
    rumble.connect(rumbleFilter).connect(this.rumbleGain).connect(ctx.destination);
    rumble.start();
    // Band-passed swish loop for the brooms.
    const swish = ctx.createBufferSource();
    swish.buffer = noise; swish.loop = true; swish.playbackRate.value = 0.7;
    const swishFilter = ctx.createBiquadFilter();
    swishFilter.type = 'bandpass'; swishFilter.frequency.value = 2600; swishFilter.Q.value = 0.8;
    this.swishGain = ctx.createGain(); this.swishGain.gain.value = 0;
    swish.connect(swishFilter).connect(this.swishGain).connect(ctx.destination);
    swish.start();
  },

  noiseBuffer() {
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    const rng = makeRng(987654);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = rng() * 2 - 1;
      last = last * 0.72 + white * 0.28; // soften toward brown noise
      data[i] = last * 1.6;
    }
    return buffer;
  },

  setSlide(speed, sweeping) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const rumble = this.muted ? 0 : clamp(speed / 520, 0, 1) * 0.16;
    const swish = this.muted || !sweeping ? 0 : 0.11;
    this.rumbleGain.gain.setTargetAtTime(rumble, t, 0.08);
    this.swishGain.gain.setTargetAtTime(swish, t, 0.05);
  },

  clack(strength) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150 + strength * 700, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.09);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.16);
  },

  chime(good) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const notes = good ? [659, 880] : [440, 349];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine'; osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, t + i * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.16 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + i * 0.16); osc.stop(t + i * 0.16 + 0.55);
    });
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.setSlide(0, false);
    return this.muted;
  },
};
