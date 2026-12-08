"use client";

import { useEffect, useState } from "react";

interface AnimatedScoreProps {
  from: number;
  to: number;
  durationMs?: number;
  delayMs?: number;
  className?: string;
  suffix?: string;
}

export function AnimatedScore({
  from,
  to,
  durationMs = 1050,
  delayMs = 150,
  className = "",
  suffix = "",
}: AnimatedScoreProps) {
  const [displayValue, setDisplayValue] = useState(from);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    if (from === to) {
      setDisplayValue(to);
      return;
    }

    let rafId = 0;
    let startTime = 0;

    const timeoutId = setTimeout(() => {
      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(from + (to - from) * eased);
        setDisplayValue(current);

        if (progress < 1) {
          rafId = requestAnimationFrame(animate);
        } else {
          setPopping(true);
          setTimeout(() => setPopping(false), 320);
        }
      };
      rafId = requestAnimationFrame(animate);
    }, delayMs);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
    };
  }, [from, to, durationMs, delayMs]);

  return (
    <span
      className={`inline-block tabular-nums transition-transform duration-200 ${
        popping ? "scale-110" : "scale-100"
      } ${className}`}
    >
      {displayValue.toLocaleString("vi-VN")}
      {suffix}
    </span>
  );
}
