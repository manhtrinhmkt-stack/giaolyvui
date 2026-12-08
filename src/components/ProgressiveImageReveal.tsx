"use client";

import { useMemo } from "react";
import { ImageRevealStyle } from "@/types/game";

interface ProgressiveImageRevealProps {
  imageUrl: string;
  revealStyle?: ImageRevealStyle;
  /** 0 = start of question, 1 = time expired */
  progress: number;
  /** When true (Reveal phase), image is 100% uncovered & crisp */
  revealed?: boolean;
  /** Deterministic seed (question.id) so Host and all phones open the exact same tiles */
  seed: string;
  compact?: boolean;
  mobileFit?: boolean;
}

const TILE_COUNT = 12; // 4 columns x 3 rows

const TILE_COLORS = [
  "bg-indigo-600",
  "bg-sky-500",
  "bg-violet-600",
  "bg-amber-500",
  "bg-rose-500",
  "bg-emerald-500",
];

function deterministicTileOrder(seed: string, count: number): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const indices = Array.from({ length: count }, (_, i) => i);
  // Fisher-Yates with deterministic LCG
  let state = hash >>> 0;
  for (let i = indices.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }
  return indices;
}

export function ProgressiveImageReveal({
  imageUrl,
  revealStyle = "tiles",
  progress,
  revealed = false,
  seed,
  compact = false,
  mobileFit = false,
}: ProgressiveImageRevealProps) {
  const clamped = Math.max(0, Math.min(1, progress));

  // Map tile index -> step rank (0..11) indicating when it opens
  const tileRankMap = useMemo(() => {
    const order = deterministicTileOrder(seed, TILE_COUNT);
    const ranks = new Array<number>(TILE_COUNT);
    order.forEach((tileIndex, step) => {
      ranks[tileIndex] = step;
    });
    return ranks;
  }, [seed]);

  // Open from 1 tile at t=0 up to 11 tiles near end, and all 12 when revealed
  const openCount = revealed
    ? TILE_COUNT
    : Math.min(TILE_COUNT - 1, Math.max(1, Math.floor(1 + clamped * (TILE_COUNT - 1))));

  // Blur-to-sharp parameters
  const blurPx = revealed ? 0 : Math.max(1.5, Math.round((1 - clamped * 0.92) * 26));
  const zoomScale = revealed ? 1 : 1 + (1 - clamped) * 0.12;
  const sharpnessPct = revealed ? 100 : Math.min(95, Math.max(8, Math.round(clamped * 100)));

  return (
    <div
      className={`relative mx-auto overflow-hidden rounded-2xl bg-slate-900 shadow-xl border-4 border-white/80 ${
        mobileFit
          ? "h-[22dvh] sm:h-auto w-auto sm:w-full max-w-full sm:max-w-md aspect-[16/9] shrink-0"
          : compact
            ? "w-full max-w-md aspect-[16/9]"
            : "w-full max-w-xl aspect-[16/9]"
      }`}
    >
      {/* Underlying image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt="Hình ảnh câu hỏi Giáo Lý"
        className="h-full w-full object-cover transition-all duration-300 select-none pointer-events-none"
        style={
          revealStyle === "blur"
            ? {
                filter: `blur(${blurPx}px)`,
                transform: `scale(${zoomScale})`,
              }
            : undefined
        }
      />

      {/* Puzzle Tiles Overlay (when revealStyle === "tiles") */}
      {revealStyle === "tiles" && (
        <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 gap-0.5 p-0.5">
          {Array.from({ length: TILE_COUNT }, (_, idx) => {
            const isOpen = revealed || tileRankMap[idx] < openCount;
            const colorClass = TILE_COLORS[idx % TILE_COLORS.length];
            return (
              <div
                key={idx}
                className={`flex items-center justify-center rounded-md text-white font-display font-black transition-all duration-500 ${colorClass} ${
                  compact ? "text-base" : "text-xl sm:text-2xl"
                } ${
                  isOpen
                    ? "opacity-0 scale-50 pointer-events-none"
                    : "opacity-95 scale-100 shadow-inner"
                }`}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>
      )}

      {/* Subtle status badge */}
      <div className="absolute bottom-2.5 right-2.5 rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-sm border border-white/15">
        {revealed
          ? "Đã mở toàn bộ hình"
          : revealStyle === "tiles"
            ? `Đang mở mảnh ghép: ${openCount}/${TILE_COUNT}`
            : `Độ rõ nét: ${sharpnessPct}%`}
      </div>
    </div>
  );
}
