// Gentle, non-intrusive procedural ambient study music via Web Audio API

let musicCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let loopTimer: number | null = null;
let stepIndex = 0;
let isPlaying = false;

// Warm C-major pentatonic / Fmaj7 gentle lo-fi progression frequencies
const CHORD_PROGRESSIONS: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0],  // G6
];

const MELODY_NOTES: number[] = [
  523.25, 659.25, 587.33, 523.25,
  440.0, 523.25, 659.25, 783.99,
  698.46, 659.25, 523.25, 440.0,
  392.0, 493.88, 587.33, 523.25,
];

function ensureAudio(): { ctx: AudioContext; gain: GainNode } | null {
  if (typeof window === 'undefined') return null;
  if (!musicCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    musicCtx = new AudioContextClass();
    masterGain = musicCtx.createGain();
    masterGain.gain.setValueAtTime(0.14, musicCtx.currentTime);
    masterGain.connect(musicCtx.destination);
  }
  if (musicCtx.state === 'suspended') {
    musicCtx.resume().catch(() => {});
  }
  if (!masterGain) return null;
  return { ctx: musicCtx, gain: masterGain };
}

function playSoftPad(ctx: AudioContext, dest: AudioNode, freqs: number[]) {
  const now = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(820, now);
  filter.connect(dest);

  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 3.55);

    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    osc.stop(now + 3.65);
  });
}

function playSoftChime(ctx: AudioContext, dest: AudioNode, freq: number) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.075, now + 0.035);
  g.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);

  osc.connect(g);
  g.connect(dest);
  osc.start(now);
  osc.stop(now + 1.45);
}

function tickStep() {
  if (!isPlaying) return;
  const audio = ensureAudio();
  if (!audio) return;

  if (stepIndex % 4 === 0) {
    const chord = CHORD_PROGRESSIONS[Math.floor(stepIndex / 4) % CHORD_PROGRESSIONS.length];
    playSoftPad(audio.ctx, audio.gain, chord);
  }

  const note = MELODY_NOTES[stepIndex % MELODY_NOTES.length];
  playSoftChime(audio.ctx, audio.gain, note);
  stepIndex = (stepIndex + 1) % 16;
}

export function resumeAmbientAudioIfNeeded(): void {
  if (!isPlaying || !musicCtx) return;
  if (musicCtx.state === 'suspended') {
    musicCtx.resume().catch(() => {});
  }
}

export function setAmbientMusicEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;

  if (enabled) {
    if (isPlaying) {
      resumeAmbientAudioIfNeeded();
      return;
    }
    const audio = ensureAudio();
    if (!audio) return;
    isPlaying = true;
    stepIndex = 0;
    tickStep();
    loopTimer = window.setInterval(tickStep, 900);
  } else {
    isPlaying = false;
    if (loopTimer !== null) {
      window.clearInterval(loopTimer);
      loopTimer = null;
    }
    if (musicCtx && musicCtx.state === 'running') {
      musicCtx.suspend().catch(() => {});
    }
  }
}
