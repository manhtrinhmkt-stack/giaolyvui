// Synthesized cheerful game sounds & background music via Web Audio API (zero external audio files)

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
  if (!ctx || freq <= 0) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0008, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playPercussionTick(gainPeak = 0.03, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const bufferSize = Math.floor(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(5500, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now);
}

// ---------------------------------------------------------------------------
// Background Music Sequencer (Lobby groove + Upbeat Question groove)
// ---------------------------------------------------------------------------

type BgmTrack = "none" | "lobby" | "question";

let activeTrack: BgmTrack = "none";
let bgmMuted = false;
let bgmUrgent = false;
let bgmStep = 0;
let bgmTimer: ReturnType<typeof setTimeout> | null = null;

// Cheerful lobby marimba pattern (C major pentatonic)
const LOBBY_MELODY = [
  523.25, 0, 659.25, 587.33, 783.99, 0, 659.25, 0,
  587.33, 0, 659.25, 523.25, 440.0, 0, 523.25, 0,
];
const LOBBY_BASS = [
  130.81, 0, 0, 0, 196.0, 0, 0, 0,
  174.61, 0, 0, 0, 196.0, 0, 0, 0,
];

// Upbeat Kahoot-inspired rhythmic question loop (16-step pattern)
const QUESTION_BASS = [
  146.83, 0, 146.83, 0, 174.61, 0, 196.0, 0,
  220.0, 0, 196.0, 0, 174.61, 0, 164.81, 0,
];
const QUESTION_LEAD = [
  587.33, 0, 659.25, 0, 698.46, 0, 880.0, 783.99,
  698.46, 0, 659.25, 587.33, 523.25, 0, 659.25, 0,
];

function clearBgmTimer() {
  if (bgmTimer !== null) {
    clearTimeout(bgmTimer);
    bgmTimer = null;
  }
}

function scheduleNextBgmStep() {
  clearBgmTimer();
  if (bgmMuted || activeTrack === "none") return;

  const step = bgmStep;
  bgmStep = (bgmStep + 1) % 16;

  if (activeTrack === "lobby") {
    const mel = LOBBY_MELODY[step];
    const bass = LOBBY_BASS[step];
    if (mel > 0) playTone(mel, 0.22, "sine", 0.045, 0);
    if (bass > 0) playTone(bass, 0.35, "triangle", 0.05, 0);
    if (step % 4 === 2) playPercussionTick(0.015, 0);
    bgmTimer = setTimeout(scheduleNextBgmStep, 260);
  } else if (activeTrack === "question") {
    // Pitch shifts up slightly and tempo accelerates in final 5 seconds!
    const pitchBoost = bgmUrgent ? 1.05946 : 1; // +1 semitone when urgent
    const stepMs = bgmUrgent ? 165 : 210;

    const bass = QUESTION_BASS[step] * pitchBoost;
    const lead = QUESTION_LEAD[step] * pitchBoost;

    if (bass > 0) {
      playTone(bass, 0.16, "triangle", 0.085, 0);
    }
    if (lead > 0) {
      playTone(lead, 0.14, "sine", 0.06, 0);
      // Soft octave sparkle
      playTone(lead * 2, 0.08, "sine", 0.018, 0.01);
    }
    if (step % 2 === 1) {
      playPercussionTick(bgmUrgent ? 0.032 : 0.02, 0);
    }

    bgmTimer = setTimeout(scheduleNextBgmStep, stepMs);
  }
}

export const bgm = {
  startLobby(muted = false) {
    bgmMuted = muted;
    bgmUrgent = false;
    if (activeTrack === "lobby" && bgmTimer !== null) return;
    activeTrack = "lobby";
    bgmStep = 0;
    if (!bgmMuted) {
      scheduleNextBgmStep();
    }
  },

  startQuestion(muted = false) {
    bgmMuted = muted;
    bgmUrgent = false;
    activeTrack = "question";
    bgmStep = 0;
    clearBgmTimer();
    if (!bgmMuted) {
      scheduleNextBgmStep();
    }
  },

  setUrgent(urgent: boolean) {
    bgmUrgent = urgent;
  },

  setMuted(muted: boolean) {
    bgmMuted = muted;
    if (muted) {
      clearBgmTimer();
    } else if (activeTrack !== "none" && bgmTimer === null) {
      scheduleNextBgmStep();
    }
  },

  stop() {
    activeTrack = "none";
    bgmUrgent = false;
    clearBgmTimer();
  },
};

// ---------------------------------------------------------------------------
// One-shot Sound Effects
// ---------------------------------------------------------------------------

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

  /** Crisp rising counter blip while leaderboard numbers roll up */
  scoreTick(muted = false, progress = 0.5) {
    if (muted) return;
    const clamped = Math.max(0, Math.min(1, progress));
    const freq = 520 + clamped * 440;
    playTone(freq, 0.055, "triangle", 0.09, 0);
  },

  /** Celebratory chime when ranks glide into their new order */
  rankSwap(muted = false, climbed = true) {
    if (muted) return;
    if (climbed) {
      playTone(587.33, 0.11, "triangle", 0.13, 0);
      playTone(783.99, 0.13, "triangle", 0.14, 0.09);
      playTone(1046.5, 0.24, "triangle", 0.15, 0.18);
    } else {
      playTone(523.25, 0.12, "sine", 0.11, 0);
      playTone(659.25, 0.18, "sine", 0.11, 0.09);
    }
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
