/* Original procedural score for PARALLAX / Roko's Basilisk.
   The soundtrack is generated in the browser; there is no stock audio loop.
   A process-wide singleton prevents duplicate AudioContext instances. */

export type ScoreStatus = {
  supported: boolean;
  unlocked: boolean;
  running: boolean;
  audible: boolean;
  localMuted: boolean;
};

type Voice = { oscillator: OscillatorNode; gain: GainNode };

const DARK_CHORDS: number[][] = [
  [146.832, 174.614, 220.0, 329.628, 440.0], // Dm9
  [116.541, 146.832, 174.614, 220.0, 329.628], // Bb major 7
  [98.0, 116.541, 146.832, 196.0, 293.665], // Gm9
  [110.0, 164.814, 196.0, 261.626, 329.628], // A suspended colour
  [87.307, 130.813, 174.614, 220.0, 349.228], // F major
];
const GLASS_SCALE = [293.665, 349.228, 440.0, 523.251, 587.33, 698.456, 880.0];

class BasiliskScore {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private delay: DelayNode | null = null;
  private padVoices: Voice[] = [];
  private chordIndex = 0;
  private chordTimer: ReturnType<typeof setInterval> | null = null;
  private toneTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<() => void>();
  private unlockPending: Promise<void> | null = null;
  private desired = true;
  private localMuted = false;
  private volume = 34;
  unlocked = false;
  private status: ScoreStatus = {
    supported: typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window),
    unlocked: false,
    running: false,
    audible: false,
    localMuted: false,
  };

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  getStatus = () => this.status;

  private emit() {
    this.status = {
      supported: this.status.supported,
      unlocked: this.unlocked,
      running: this.ctx?.state === 'running',
      audible: this.unlocked && this.desired && !this.localMuted && this.ctx?.state === 'running',
      localMuted: this.localMuted,
    };
    this.listeners.forEach(fn => fn());
  }

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const early = i < ctx.sampleRate * 0.035 ? 0.35 : 1;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * early;
      }
    }
    return buffer;
  }

  private noiseBuffer(kind: 'white' | 'brown', seconds = 5) {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown') {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.4;
      } else data[i] = white;
    }
    return buffer;
  }

  async unlock() {
    if (this.unlockPending) return this.unlockPending;
    this.unlockPending = this.build().then(async () => {
      this.unlocked = true;
      this.localMuted = false;
      if (this.ctx?.state === 'suspended') await this.ctx.resume().catch(() => undefined);
      this.emit();
      await this.apply();
    }).finally(() => { this.unlockPending = null; });
    return this.unlockPending;
  }

  private async build() {
    if (this.ctx) return;
    const W = window as Window & { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext || W.webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio is not supported by this browser.');
    const ctx = new Ctor();
    this.ctx = ctx;
    ctx.onstatechange = () => this.emit();

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -23;
    compressor.knee.value = 24;
    compressor.ratio.value = 3.4;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.3;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.master = master;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(5.2, 2.65);
    const wet = ctx.createGain();
    wet.gain.value = 0.38;
    reverb.connect(wet);
    wet.connect(master);
    this.reverb = reverb;

    const delay = ctx.createDelay(2.0);
    delay.delayTime.value = 0.61;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1350;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.29;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.18;
    delay.connect(damp);
    damp.connect(feedback);
    feedback.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(master);
    delayWet.connect(reverb);
    this.delay = delay;

    const bus = ctx.createGain();
    bus.gain.value = 0.92;
    bus.connect(master);
    const verbSend = ctx.createGain();
    verbSend.gain.value = 0.52;
    bus.connect(verbSend);
    verbSend.connect(reverb);
    const echoSend = ctx.createGain();
    echoSend.gain.value = 0.16;
    bus.connect(echoSend);
    echoSend.connect(delay);
    this.bus = bus;

    this.startDrone();
    this.startRumble();
    this.startPads();
    this.startAirTexture();
    this.scheduleGlassTone(2400);
    this.emit();
  }

  private startDrone() {
    const ctx = this.ctx!, bus = this.bus!;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 205;
    filter.Q.value = 0.55;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.5;
    filter.connect(droneGain);
    droneGain.connect(bus);

    const frequencies = [36.708, 55.0, 73.416, 110.0, 110.35];
    const levels = [0.2, 0.135, 0.052, 0.016, 0.012];
    frequencies.forEach((frequency, i) => {
      const oscillator = ctx.createOscillator();
      oscillator.type = i < 2 ? 'sine' : i === 2 ? 'triangle' : 'sawtooth';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = (i - 2) * 4.2;
      const gain = ctx.createGain();
      gain.gain.value = levels[i];
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
    });

    const filterLfo = ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.value = 0.032;
    const filterDepth = ctx.createGain();
    filterDepth.gain.value = 92;
    filterLfo.connect(filterDepth);
    filterDepth.connect(filter.frequency);
    filterLfo.start();

    const amplitudeLfo = ctx.createOscillator();
    amplitudeLfo.type = 'sine';
    amplitudeLfo.frequency.value = 0.047;
    const amplitudeDepth = ctx.createGain();
    amplitudeDepth.gain.value = 0.045;
    amplitudeLfo.connect(amplitudeDepth);
    amplitudeDepth.connect(droneGain.gain);
    amplitudeLfo.start();
  }

  private startRumble() {
    const ctx = this.ctx!, bus = this.bus!;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer('brown', 6);
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 82;
    const gain = ctx.createGain();
    gain.gain.value = 0.052;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    source.start();

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.061;
    const depth = ctx.createGain();
    depth.gain.value = 0.022;
    lfo.connect(depth);
    depth.connect(gain.gain);
    lfo.start();
  }

  private startPads() {
    const ctx = this.ctx!, bus = this.bus!, reverb = this.reverb!;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1020;
    filter.Q.value = 0.35;
    const padBus = ctx.createGain();
    padBus.gain.value = 0.82;
    filter.connect(padBus);
    padBus.connect(bus);
    const send = ctx.createGain();
    send.gain.value = 0.72;
    filter.connect(send);
    send.connect(reverb);

    const baseLevels = [0.045, 0.038, 0.031, 0.021, 0.016];
    this.padVoices = DARK_CHORDS[0].map((frequency, i) => {
      const oscillator = ctx.createOscillator();
      oscillator.type = i % 2 === 0 ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = [-5, 4, -3, 6, 1][i];
      const gain = ctx.createGain();
      gain.gain.value = baseLevels[i];
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
      return { oscillator, gain };
    });

    this.chordTimer = setInterval(() => {
      this.chordIndex = (this.chordIndex + 1) % DARK_CHORDS.length;
      this.applyChord(this.chordIndex, 3.2);
    }, 17000);
  }

  private applyChord(index: number, glide: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const levels = [0.045, 0.038, 0.031, 0.021, 0.016];
    DARK_CHORDS[index].forEach((frequency, i) => {
      const voice = this.padVoices[i];
      if (!voice) return;
      voice.oscillator.frequency.cancelScheduledValues(now);
      voice.oscillator.frequency.setTargetAtTime(frequency, now, glide / 3);
      voice.gain.gain.setTargetAtTime(levels[i], now, 1.4);
    });
  }

  private startAirTexture() {
    const ctx = this.ctx!, bus = this.bus!;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer('white', 7);
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 860;
    filter.Q.value = 0.65;
    const gain = ctx.createGain();
    gain.gain.value = 0.011;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    source.start();

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.024;
    const depth = ctx.createGain();
    depth.gain.value = 470;
    lfo.connect(depth);
    depth.connect(filter.frequency);
    lfo.start();
  }

  private scheduleGlassTone(delay = 5200 + Math.random() * 7600) {
    if (this.toneTimer) clearTimeout(this.toneTimer);
    this.toneTimer = setTimeout(() => {
      this.glassTone();
      this.scheduleGlassTone(6200 + Math.random() * 9200);
    }, delay);
  }

  private glassTone() {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.delay || ctx.state !== 'running' || !this.desired || this.localMuted) return;
    const now = ctx.currentTime + 0.04;
    const frequency = GLASS_SCALE[Math.floor(Math.random() * GLASS_SCALE.length)];
    const voice = ctx.createGain();
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = Math.random() * 1.35 - 0.675;
      voice.connect(pan);
      pan.connect(this.bus);
      pan.connect(this.delay);
    } else {
      voice.connect(this.bus);
      voice.connect(this.delay);
    }

    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.value = frequency;
    const modulator = ctx.createOscillator();
    modulator.type = 'sine';
    modulator.frequency.value = frequency * 2.003;
    const modulation = ctx.createGain();
    modulation.gain.value = frequency * 0.68;
    modulator.connect(modulation);
    modulation.connect(carrier.frequency);

    const partial = ctx.createOscillator();
    partial.type = 'sine';
    partial.frequency.value = frequency * 2.761;
    const partialGain = ctx.createGain();
    partialGain.gain.value = 0.24;
    partial.connect(partialGain);
    partialGain.connect(voice);

    carrier.connect(voice);
    const peak = 0.018 + Math.random() * 0.017;
    const duration = 4.8 + Math.random() * 2.8;
    voice.gain.setValueAtTime(0.0001, now);
    voice.gain.exponentialRampToValueAtTime(peak, now + 0.09);
    voice.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    carrier.start(now);
    modulator.start(now);
    partial.start(now);
    carrier.stop(now + duration + 0.2);
    modulator.stop(now + duration + 0.2);
    partial.stop(now + duration + 0.2);
  }

  setRemote(enabled: boolean, volume: number) {
    this.desired = enabled;
    this.volume = Math.max(0, Math.min(100, volume));
    this.emit();
    void this.apply();
  }

  async setLocalMuted(muted: boolean) {
    this.localMuted = muted;
    if (!muted && this.ctx?.state === 'suspended') await this.ctx.resume().catch(() => undefined);
    this.emit();
    await this.apply();
  }

  private async apply() {
    const ctx = this.ctx, master = this.master;
    if (!ctx || !master) return;
    const audible = this.unlocked && this.desired && !this.localMuted;
    if (audible && ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
    const target = audible ? Math.pow(this.volume / 100, 1.35) * 0.5 : 0.0001;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(target, now, audible ? 1.05 : 0.42);
    if (!audible) {
      window.setTimeout(() => {
        if (this.ctx?.state === 'running' && (!this.desired || this.localMuted)) void this.ctx.suspend().catch(() => undefined);
      }, 1500);
    }
    this.emit();
  }
}

const globalForScore = globalThis as typeof globalThis & { __parallaxBasiliskScore?: BasiliskScore };
export const score = globalForScore.__parallaxBasiliskScore ??= new BasiliskScore();
