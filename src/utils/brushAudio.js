// Optional Web Audio API synthesizer for subtle sumi-e brush-on-paper whispers
// and hanko woodblock stamp thuds. Muted by default until the user toggles it on.

let audioCtx = null;
let noiseBuffer = null;
let lastWhisperTs = 0;

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    const len = Math.floor(audioCtx.sampleRate * 0.42);
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - (i / len) * 0.35);
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBrushWhisper(enabled, intensity = 0.028) {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastWhisperTs < 110) return;
  lastWhisperTs = now;
  const ctx = ensureCtx();
  if (!ctx || !noiseBuffer) return;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1100 + Math.random() * 720;
  filter.Q.value = 1.9;

  const gain = ctx.createGain();
  const t = ctx.currentTime;
  const peak = Math.min(0.05, Math.max(0.012, intensity));
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + 0.15);
}

export function playStampThud(enabled) {
  if (!enabled) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(145, t);
  osc.frequency.exponentialRampToValueAtTime(46, t + 0.13);
  gain.gain.setValueAtTime(0.14, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.16);
}
