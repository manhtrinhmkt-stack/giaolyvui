// Synthesized cheerful game sounds via Web Audio API (no external MP3 files needed)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.14,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  join(muted = false) {
    if (muted) return;
    playTone(523.25, 0.12, "triangle", 0.14, 0);
    playTone(659.25, 0.16, "triangle", 0.14, 0.08);
  },

  click(muted = false) {
    if (muted) return;
    playTone(440, 0.08, "sine", 0.12, 0);
  },

  tick(muted = false) {
    if (muted) return;
    playTone(760, 0.06, "square", 0.06, 0);
  },

  countdownGo(muted = false) {
    if (muted) return;
    playTone(523.25, 0.1, "triangle", 0.15, 0);
    playTone(659.25, 0.1, "triangle", 0.15, 0.1);
    playTone(783.99, 0.25, "triangle", 0.18, 0.2);
  },

  correct(muted = false) {
    if (muted) return;
    playTone(523.25, 0.14, "triangle", 0.16, 0);
    playTone(659.25, 0.14, "triangle", 0.16, 0.1);
    playTone(783.99, 0.16, "triangle", 0.16, 0.2);
    playTone(1046.5, 0.35, "triangle", 0.18, 0.3);
  },

  wrong(muted = false) {
    if (muted) return;
    playTone(310, 0.18, "sawtooth", 0.09, 0);
    playTone(240, 0.28, "sawtooth", 0.09, 0.14);
  },

  drumroll(muted = false, durationSec = 1.4) {
    if (muted) return;
    const steps = Math.max(8, Math.floor(durationSec * 14));
    for (let i = 0; i < steps; i++) {
      const progress = i / steps;
      const t = progress * durationSec;
      const freq = 135 + progress * 110 + (i % 2 === 0 ? 12 : -6);
      const gain = 0.05 + progress * 0.09;
      playTone(freq, 0.06, "triangle", gain, t);
    }
  },

  podiumStep(muted = false, rank: 2 | 3) {
    if (muted) return;
    if (rank === 3) {
      playTone(440, 0.14, "triangle", 0.16, 0);
      playTone(554.37, 0.16, "triangle", 0.17, 0.11);
      playTone(659.25, 0.28, "triangle", 0.18, 0.22);
    } else {
      playTone(523.25, 0.14, "triangle", 0.16, 0);
      playTone(659.25, 0.16, "triangle", 0.17, 0.11);
      playTone(783.99, 0.3, "triangle", 0.19, 0.22);
    }
  },

  fanfare(muted = false) {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.38, 0.54, 0.66];
    const durs = [0.12, 0.12, 0.14, 0.16, 0.12, 0.45];
    notes.forEach((n, i) => {
      playTone(n, durs[i], "triangle", 0.16, times[i]);
    });
  },
};
