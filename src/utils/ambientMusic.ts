/**
 * Softer acoustic harp & warm orchestral string ensemble synthesizer (Web Audio API).
 * Performs a serene, tender worship progression (Dmaj9 -> A/C# -> Bm7 -> Gmaj7)
 * with gently plucked stereo-panned harp melodies layered over lush, slow-swelling
 * bowed strings and sanctuary hall reverb.
 * Zero external audio files — works offline and cleanly on mobile WhatsApp browsers.
 */

interface ChordVoicing {
  cello: number;
  strings: number[];
  harpMotif: Array<{ freq: number; offset: number; pan: number; vol: number }>;
}

const BAR_DURATION_SEC = 8.0;

// Tender, breathing devotional melody in D major (I - V - vi - IV)
const CHORD_PROGRESSION: ChordVoicing[] = [
  {
    // Dmaj9
    cello: 73.42, // D2
    strings: [146.83, 220.0, 277.18, 369.99], // D3 A3 C#4 F#4
    harpMotif: [
      { freq: 293.66, offset: 0.25, pan: -0.32, vol: 0.11 }, // D4
      { freq: 369.99, offset: 1.05, pan: -0.1, vol: 0.095 }, // F#4
      { freq: 440.0, offset: 1.95, pan: 0.18, vol: 0.105 }, // A4
      { freq: 554.37, offset: 3.15, pan: 0.34, vol: 0.088 }, // C#5
      { freq: 659.25, offset: 4.35, pan: 0.08, vol: 0.075 }, // E5
      { freq: 440.0, offset: 5.55, pan: -0.18, vol: 0.082 }, // A4
      { freq: 369.99, offset: 6.65, pan: -0.28, vol: 0.072 }, // F#4
    ],
  },
  {
    // A/C# (warm peaceful inversion)
    cello: 69.3, // C#2
    strings: [138.59, 220.0, 246.94, 329.63], // C#3 A3 B3 E4
    harpMotif: [
      { freq: 277.18, offset: 0.25, pan: -0.28, vol: 0.1 }, // C#4
      { freq: 329.63, offset: 1.15, pan: -0.05, vol: 0.095 }, // E4
      { freq: 440.0, offset: 2.1, pan: 0.24, vol: 0.105 }, // A4
      { freq: 493.88, offset: 3.25, pan: 0.35, vol: 0.086 }, // B4
      { freq: 659.25, offset: 4.5, pan: 0.06, vol: 0.074 }, // E5
      { freq: 554.37, offset: 5.75, pan: -0.16, vol: 0.08 }, // C#5
      { freq: 440.0, offset: 6.85, pan: -0.3, vol: 0.07 }, // A4
    ],
  },
  {
    // Bm7 (reflective warmth)
    cello: 61.74, // B1
    strings: [123.47, 185.0, 220.0, 293.66], // B2 F#3 A3 D4
    harpMotif: [
      { freq: 246.94, offset: 0.25, pan: -0.34, vol: 0.105 }, // B3
      { freq: 293.66, offset: 1.05, pan: -0.08, vol: 0.095 }, // D4
      { freq: 369.99, offset: 2.0, pan: 0.16, vol: 0.1 }, // F#4
      { freq: 440.0, offset: 3.15, pan: 0.3, vol: 0.088 }, // A4
      { freq: 587.33, offset: 4.4, pan: 0.1, vol: 0.078 }, // D5
      { freq: 493.88, offset: 5.65, pan: -0.14, vol: 0.076 }, // B4
      { freq: 369.99, offset: 6.75, pan: -0.26, vol: 0.068 }, // F#4
    ],
  },
  {
    // Gmaj7 (luminous resolution)
    cello: 98.0, // G2
    strings: [146.83, 196.0, 246.94, 369.99], // D3 G3 B3 F#4
    harpMotif: [
      { freq: 293.66, offset: 0.25, pan: -0.3, vol: 0.105 }, // D4
      { freq: 392.0, offset: 1.1, pan: -0.06, vol: 0.098 }, // G4
      { freq: 493.88, offset: 2.05, pan: 0.22, vol: 0.105 }, // B4
      { freq: 587.33, offset: 3.25, pan: 0.34, vol: 0.086 }, // D5
      { freq: 739.99, offset: 4.5, pan: 0.08, vol: 0.072 }, // F#5
      { freq: 587.33, offset: 5.7, pan: -0.15, vol: 0.08 }, // D5
      { freq: 493.88, offset: 6.8, pan: -0.28, vol: 0.072 }, // B4
    ],
  },
];

function createSanctuaryImpulse(ctx: AudioContext, duration = 4.6, decay = 2.65): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      // One-pole low-pass filtered noise tail for silky, warm wooden-hall acoustics
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * env * 2.4;
    }
  }
  return impulse;
}

class AmbientWorshipPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private chordIndex = 0;
  private isPlayingState = false;

  public get playing(): boolean {
    return this.isPlayingState;
  }

  private initContext() {
    if (this.ctx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    // Gentle warmth shelf keeping the overall tone intimate & soothing
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 2150;
    masterFilter.Q.value = 0.35;

    // Silky wooden sanctuary reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = createSanctuaryImpulse(ctx, 4.6, 2.65);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.48;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.58;

    dryGain.connect(masterFilter);
    convolver.connect(wetGain);
    wetGain.connect(masterFilter);
    masterFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.dryGain = dryGain;
    this.wetGain = wetGain;
  }

  /**
   * Warm bowed string ensemble voice using slightly detuned sawtooth/triangle
   * pairs sculpted through cascading gentle low-pass filters.
   */
  private playWarmStringVoice(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    panValue: number
  ) {
    if (!this.ctx || !this.dryGain || !this.wetGain) return;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const oscC = this.ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscB.type = 'triangle';
    oscC.type = 'sine';

    oscA.frequency.setValueAtTime(freq, startTime);
    oscB.frequency.setValueAtTime(freq * 1.0032, startTime);
    oscC.frequency.setValueAtTime(freq * 0.9972, startTime);

    const sawTrim = this.ctx.createGain();
    sawTrim.gain.value = 0.16;

    // Cascading low-pass filters yield a velvety orchestral bow tone
    const filter1 = this.ctx.createBiquadFilter();
    filter1.type = 'lowpass';
    filter1.frequency.setValueAtTime(420, startTime);
    filter1.frequency.linearRampToValueAtTime(780, startTime + duration * 0.44);
    filter1.frequency.linearRampToValueAtTime(440, startTime + duration);
    filter1.Q.value = 0.5;

    const filter2 = this.ctx.createBiquadFilter();
    filter2.type = 'lowpass';
    filter2.frequency.setValueAtTime(640, startTime);
    filter2.Q.value = 0.35;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 2.35);
    env.gain.setValueAtTime(volume * 0.92, startTime + duration - 2.4);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.9);

    oscA.connect(sawTrim);
    sawTrim.connect(filter1);
    oscB.connect(filter1);
    oscC.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(env);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = panValue;
      env.connect(panner);
      panner.connect(this.dryGain);
      panner.connect(this.wetGain);
    } else {
      env.connect(this.dryGain);
      env.connect(this.wetGain);
    }

    oscA.start(startTime);
    oscB.start(startTime);
    oscC.start(startTime);
    const stopAt = startTime + duration + 1.05;
    oscA.stop(stopAt);
    oscB.stop(stopAt);
    oscC.stop(stopAt);

    oscA.onended = () => {
      oscA.disconnect();
      oscB.disconnect();
      oscC.disconnect();
      sawTrim.disconnect();
      filter1.disconnect();
      filter2.disconnect();
      env.disconnect();
      panner?.disconnect();
    };
  }

  /**
   * Soft acoustic harp pluck: rounded fundamental sine + quiet woody triangle
   * overtone + decaying brightness filter, stereo-positioned gently.
   */
  private playAcousticHarpNote(freq: number, startTime: number, volume: number, panValue: number) {
    if (!this.ctx || !this.dryGain || !this.wetGain) return;

    const fund = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    fund.type = 'triangle';
    overtone.type = 'sine';
    fund.frequency.setValueAtTime(freq, startTime);
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.24, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.015, startTime + 1.4);

    // Warm pluck damping envelope
    const pluckFilter = this.ctx.createBiquadFilter();
    pluckFilter.type = 'lowpass';
    pluckFilter.frequency.setValueAtTime(Math.min(freq * 4.2, 2600), startTime);
    pluckFilter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.15, 420), startTime + 2.8);
    pluckFilter.Q.value = 0.65;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(volume * 0.42, startTime + 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 4.3);

    fund.connect(pluckFilter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(pluckFilter);
    pluckFilter.connect(env);

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = panValue;
      env.connect(panner);
      panner.connect(this.dryGain);
      panner.connect(this.wetGain);
    } else {
      env.connect(this.dryGain);
      env.connect(this.wetGain);
    }

    fund.start(startTime);
    overtone.start(startTime);
    const stopAt = startTime + 4.55;
    fund.stop(stopAt);
    overtone.stop(stopAt);

    fund.onended = () => {
      fund.disconnect();
      overtone.disconnect();
      overtoneGain.disconnect();
      pluckFilter.disconnect();
      env.disconnect();
      panner?.disconnect();
    };
  }

  private scheduleNextBar() {
    if (!this.isPlayingState || !this.ctx) return;

    const now = this.ctx.currentTime + 0.08;
    const voicing = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
    this.chordIndex++;

    // Deep cello anchor
    this.playWarmStringVoice(voicing.cello, now, BAR_DURATION_SEC + 1.0, 0.14, 0);

    // Wide warm bowed string chord bed
    const spread = [-0.45, -0.15, 0.18, 0.45];
    voicing.strings.forEach((freq, i) => {
      this.playWarmStringVoice(
        freq,
        now + i * 0.16,
        BAR_DURATION_SEC + 0.85,
        0.048,
        spread[i % spread.length]
      );
    });

    // Tender stereo-panned acoustic harp melody
    voicing.harpMotif.forEach((note) => {
      this.playAcousticHarpNote(note.freq, now + note.offset, note.vol, note.pan);
    });

    this.schedulerTimer = window.setTimeout(
      () => this.scheduleNextBar(),
      BAR_DURATION_SEC * 1000
    );
  }

  public async start(): Promise<boolean> {
    this.initContext();
    if (!this.ctx || !this.masterGain) return false;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.isPlayingState) return true;
    this.isPlayingState = true;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.46, now + 1.9);

    this.scheduleNextBar();
    return true;
  }

  public stop() {
    if (!this.isPlayingState) return;
    this.isPlayingState = false;

    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlayingState) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const ambientPlayer = new AmbientWorshipPlayer();
