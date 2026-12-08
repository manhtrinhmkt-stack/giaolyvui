"use client";

interface CircularTimerProps {
  secondsLeft: number;
  percent: number; // 0..100
  urgent?: boolean;
}

export function CircularTimer({
  secondsLeft,
  percent,
  urgent = false,
}: CircularTimerProps) {
  const size = 68;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.max(0, Math.min(100, percent));
  const strokeDashoffset = circumference * (1 - clampedPct / 100);

  return (
    <div
      className={`relative flex items-center justify-center rounded-full shadow-lg transition-colors ${
        urgent
          ? "bg-rose-600 text-white animate-urgent-shake shadow-rose-500/40"
          : "bg-slate-900/50 text-white backdrop-blur-sm"
      }`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90 transform"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={urgent ? "#FEF08A" : "#FBBF24"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-100"
        />
      </svg>
      <span className="absolute font-display text-2xl font-black tabular-nums">
        {secondsLeft}
      </span>
    </div>
  );
}
