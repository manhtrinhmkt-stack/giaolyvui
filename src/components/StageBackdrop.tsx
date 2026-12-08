"use client";

export type StageMood =
  | "lobby"
  | "countdown"
  | "question"
  | "urgent"
  | "reveal"
  | "leaderboard"
  | "finished"
  | "player";

interface StageBackdropProps {
  mood: StageMood;
}

const FLOATING_SHAPES = [
  { char: "▲", top: "10%", left: "6%", size: "text-5xl", delay: "0s", cls: "animate-drift-slow" },
  { char: "◆", top: "18%", left: "86%", size: "text-6xl", delay: "-2.5s", cls: "animate-drift-med" },
  { char: "●", top: "74%", left: "9%", size: "text-5xl", delay: "-4s", cls: "animate-drift-med" },
  { char: "■", top: "78%", left: "88%", size: "text-5xl", delay: "-1.2s", cls: "animate-drift-slow" },
  { char: "★", top: "45%", left: "93%", size: "text-4xl", delay: "-5.5s", cls: "animate-drift-slow" },
  { char: "◆", top: "48%", left: "3%", size: "text-4xl", delay: "-3s", cls: "animate-drift-med" },
];

export function StageBackdrop({ mood }: StageBackdropProps) {
  const isLight = mood === "player";

  const orbColors: Record<StageMood, [string, string]> = {
    lobby: ["bg-sky-400/25", "bg-amber-300/20"],
    countdown: ["bg-amber-400/35", "bg-fuchsia-400/30"],
    question: ["bg-sky-400/25", "bg-violet-400/25"],
    urgent: ["bg-rose-500/40", "bg-amber-500/35"],
    reveal: ["bg-emerald-400/30", "bg-amber-300/25"],
    leaderboard: ["bg-amber-400/30", "bg-sky-400/25"],
    finished: ["bg-amber-400/35", "bg-rose-400/25"],
    player: ["bg-sky-300/30", "bg-amber-200/35"],
  };

  const [orb1, orb2] = orbColors[mood];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Glowing drifting bokeh orbs */}
      <div
        className={`absolute -top-24 -left-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-700 animate-drift-slow ${orb1}`}
      />
      <div
        style={{ animationDelay: "-3.5s" }}
        className={`absolute -bottom-28 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl transition-colors duration-700 animate-drift-med ${orb2}`}
      />

      {/* Urgent crimson pulse vignette in final 5 seconds */}
      {mood === "urgent" && (
        <div className="absolute inset-0 bg-gradient-to-t from-rose-600/25 via-transparent to-rose-600/20 animate-pulse" />
      )}

      {/* Subtle floating game shapes */}
      {FLOATING_SHAPES.map((s, idx) => (
        <span
          key={idx}
          style={{
            top: s.top,
            left: s.left,
            animationDelay: s.delay,
          }}
          className={`absolute font-display font-black ${s.size} ${s.cls} ${
            isLight ? "text-indigo-400/12" : "text-white/[0.08]"
          }`}
        >
          {s.char}
        </span>
      ))}
    </div>
  );
}
