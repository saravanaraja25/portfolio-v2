// A tiny 4-stem loop synthesized with Web Audio. 96 BPM, A minor (Am F C G).
// Each stem has its own gain (for mute/solo) and analyser (for the visuals).

export type Stem = { id: 'vocals' | 'drums' | 'bass' | 'other'; label: string; color: string };

export const STEMS: Stem[] = [
  { id: 'vocals', label: 'Vocals', color: '#ff8fd8' },
  { id: 'drums', label: 'Drums', color: '#3b6cff' },
  { id: 'bass', label: 'Bass', color: '#74e8b5' },
  { id: 'other', label: 'Other', color: '#ff8a3d' },
];

const BPM = 96;
const STEP = 60 / BPM / 4; // 16th note
const STEPS = 64; // 4 bars
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

const CHORDS = [
  [57, 60, 64], // Am
  [53, 57, 60], // F
  [60, 64, 67], // C
  [55, 59, 62], // G
];
const ROOTS = [45, 41, 48, 43];

// [step, midi, lengthInSteps]
const MELODY: [number, number, number][] = [
  [0, 76, 3], [3, 74, 1], [4, 72, 2], [6, 69, 4], [12, 72, 2], [14, 74, 2],
  [16, 76, 3], [19, 74, 1], [20, 72, 2], [22, 69, 2], [24, 67, 6],
  [32, 67, 2], [34, 69, 2], [36, 72, 4], [40, 76, 2], [42, 74, 2], [44, 72, 4],
  [48, 74, 3], [51, 72, 1], [52, 71, 2], [54, 67, 6],
];
const melodyAt = new Map<number, [number, number]>(MELODY.map(([s, m, l]) => [s, [m, l]]));

type Nodes = Record<string, { gain: GainNode; analyser: AnalyserNode; data: Uint8Array<ArrayBuffer> }>;

export type Engine = ReturnType<typeof createEngine>;

export function createEngine() {
  let ctx!: AudioContext;
  let master!: GainNode;
  let noise!: AudioBuffer;
  let timer: ReturnType<typeof setInterval> | undefined;
  let step = 0;
  let nextTime = 0;
  let playing = false;
  const muted = new Set<string>();
  let solo: string | null = null;
  const nodes: Nodes = {};
  let masterAnalyser!: AnalyserNode;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.8;
    masterAnalyser = ctx.createAnalyser();
    masterAnalyser.fftSize = 128;
    masterAnalyser.smoothingTimeConstant = 0.75;
    master.connect(comp).connect(masterAnalyser).connect(ctx.destination);

    for (const s of STEMS) {
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.7;
      gain.connect(analyser).connect(master);
      nodes[s.id] = { gain, analyser, data: new Uint8Array(analyser.frequencyBinCount) };
    }

    const len = ctx.sampleRate;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    applyMix(true);
  }

  /* ----- instruments ----- */
  function env(g: GainNode, t: number, peak: number, attack: number, release: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  }

  function kick(t: number) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    env(g, t, 1, 0.003, 0.32);
    o.connect(g).connect(nodes.drums.gain);
    o.start(t);
    o.stop(t + 0.4);
  }

  function noiseHit(t: number, type: BiquadFilterType, freq: number, peak: number, release: number) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    env(g, t, peak, 0.002, release);
    src.connect(f).connect(g).connect(nodes.drums.gain);
    src.start(t, Math.random() * 0.5);
    src.stop(t + release + 0.05);
  }

  function snare(t: number) {
    noiseHit(t, 'highpass', 1200, 0.5, 0.18);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = 190;
    env(g, t, 0.35, 0.002, 0.1);
    o.connect(g).connect(nodes.drums.gain);
    o.start(t);
    o.stop(t + 0.15);
  }

  function bass(t: number, f: number, dur: number) {
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = f;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(220, t + dur);
    lp.Q.value = 6;
    env(g, t, 0.42, 0.008, dur);
    o.connect(lp).connect(g).connect(nodes.bass.gain);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function chord(t: number, notes: number[], dur: number) {
    for (const m of notes) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = hz(m);
      o.detune.value = (Math.random() - 0.5) * 8;
      env(g, t, 0.075, 0.01, dur);
      o.connect(g).connect(nodes.other.gain);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  function lead(t: number, m: number, dur: number) {
    const f = hz(m);
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const formant = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'sine';
    o2.type = 'sawtooth';
    o.frequency.value = f;
    o2.frequency.value = f;
    lfo.frequency.value = 5.5;
    lfoGain.gain.setValueAtTime(0, t);
    lfoGain.gain.linearRampToValueAtTime(f * 0.012, t + 0.25);
    lfo.connect(lfoGain);
    lfoGain.connect(o.frequency);
    lfoGain.connect(o2.frequency);
    formant.type = 'bandpass';
    formant.frequency.value = 900;
    formant.Q.value = 1.4;
    const mix2 = ctx.createGain();
    mix2.gain.value = 0.35;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.05);
    g.gain.setValueAtTime(0.32, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);
    o.connect(g);
    o2.connect(formant).connect(mix2).connect(g);
    g.connect(nodes.vocals.gain);
    for (const x of [o, o2, lfo]) {
      x.start(t);
      x.stop(t + dur + 0.2);
    }
  }

  /* ----- sequencer ----- */
  function schedule(s: number, t: number) {
    const bar = Math.floor(s / 16);
    const b = s % 16;
    // drums
    if (b === 0 || b === 7 || b === 8 || (b === 10 && bar % 2)) kick(t);
    if (b === 4 || b === 12) snare(t);
    if (b % 2 === 0) noiseHit(t, 'highpass', 7500, b === 14 ? 0.16 : 0.1, b === 14 ? 0.22 : 0.04);
    // bass
    const root = hz(ROOTS[bar]);
    if ([0, 3, 6, 8, 10, 14].includes(b)) bass(t, root, STEP * 1.6);
    if (b === 11) bass(t, root * 2, STEP * 0.9);
    // keys
    if ([2, 6, 10, 14].includes(b)) chord(t, CHORDS[bar], STEP * 1.5);
    if (b === 0) chord(t, CHORDS[bar].map((m) => m - 12), STEP * 6);
    // lead
    const note = melodyAt.get(s);
    if (note) lead(t, note[0], note[1] * STEP);
  }

  function tick() {
    while (nextTime < ctx.currentTime + 0.12) {
      schedule(step, nextTime);
      nextTime += STEP;
      step = (step + 1) % STEPS;
    }
  }

  function applyMix(instant = false) {
    if (!ctx) return;
    for (const s of STEMS) {
      const on = solo ? solo === s.id : !muted.has(s.id);
      const g = nodes[s.id].gain.gain;
      if (instant) g.value = on ? 1 : 0;
      else g.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.03);
    }
  }

  return {
    get playing() {
      return playing;
    },
    async start() {
      init();
      await ctx.resume();
      if (playing) return;
      playing = true;
      step = 0;
      nextTime = ctx.currentTime + 0.06;
      timer = setInterval(tick, 25);
      tick();
    },
    stop() {
      playing = false;
      clearInterval(timer);
    },
    dispose() {
      playing = false;
      clearInterval(timer);
      ctx?.close();
    },
    toggleMute(id: string) {
      solo = null;
      muted.has(id) ? muted.delete(id) : muted.add(id);
      applyMix();
    },
    toggleSolo(id: string) {
      solo = solo === id ? null : id;
      applyMix();
    },
    isOn(id: string) {
      return solo ? solo === id : !muted.has(id);
    },
    state() {
      return { muted: new Set(muted), solo };
    },
    // 0..255 per bin, or null when idle
    levels(id: string) {
      if (!ctx || !playing) return null;
      const n = nodes[id];
      n.analyser.getByteFrequencyData(n.data);
      return n.data;
    },
    masterLevels() {
      if (!ctx || !playing) return null;
      const data = new Uint8Array(masterAnalyser.frequencyBinCount);
      masterAnalyser.getByteFrequencyData(data);
      return data;
    },
  };
}
