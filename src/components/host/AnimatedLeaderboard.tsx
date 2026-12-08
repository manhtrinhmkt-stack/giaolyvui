"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Flame, Minus } from "lucide-react";
import { Player } from "@/types/game";
import { AnimatedScore } from "@/components/AnimatedScore";
import { soundFX } from "@/lib/sounds";

interface AnimatedLeaderboardProps {
  players: Player[];
  questionIndex: number;
  maxVisible?: number;
  muted?: boolean;
}

const ROW_HEIGHT = 80; // px
const ROW_GAP = 12; // px
const ROW_STEP = ROW_HEIGHT + ROW_GAP;

function sortByScore(list: Player[], usePrevious: boolean): Player[] {
  return [...list].sort((a, b) => {
    const scoreA = usePrevious ? Math.max(0, a.score - a.lastPointsEarned) : a.score;
    const scoreB = usePrevious ? Math.max(0, b.score - b.lastPointsEarned) : b.score;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return a.joinedAt - b.joinedAt;
  });
}

export function AnimatedLeaderboard({
  players,
  questionIndex,
  maxVisible = 6,
  muted = false,
}: AnimatedLeaderboardProps) {
  // "initial" = positioned at previous ranks; "scoring" = points counting up; "reordered" = sliding to new ranks
  const [stage, setStage] = useState<"initial" | "scoring" | "reordered">("initial");

  const { items, visibleCount } = useMemo(() => {
    const oldSorted = sortByScore(players, true);
    const newSorted = sortByScore(players, false);

    const oldRankMap = new Map<string, number>();
    oldSorted.forEach((p, idx) => oldRankMap.set(p.id, idx));

    const newRankMap = new Map<string, number>();
    newSorted.forEach((p, idx) => newRankMap.set(p.id, idx));

    // Include everyone in either old Top N or new Top N so entrants glide in & dropouts glide out
    const relevantIds = new Set<string>();
    oldSorted.slice(0, maxVisible).forEach((p) => relevantIds.add(p.id));
    newSorted.slice(0, maxVisible).forEach((p) => relevantIds.add(p.id));

    const built = players
      .filter((p) => relevantIds.has(p.id))
      .map((p) => {
        const oldRank = oldRankMap.get(p.id) ?? maxVisible;
        const newRank = newRankMap.get(p.id) ?? maxVisible;
        const prevScore = Math.max(0, p.score - p.lastPointsEarned);
        const rankDelta = oldRank - newRank; // > 0 means climbed UP
        return {
          player: p,
          oldRank,
          newRank,
          prevScore,
          rankDelta,
        };
      });

    return {
      items: built,
      visibleCount: Math.min(maxVisible, Math.max(1, newSorted.length)),
    };
  }, [players, maxVisible]);

  useEffect(() => {
    setStage("initial");
    const hasScoreGains = items.some((it) => it.player.lastPointsEarned > 0);
    const hasRankChange = items.some((it) => it.rankDelta !== 0);
    let tickInterval: ReturnType<typeof setInterval> | null = null;

    const t1 = setTimeout(() => {
      setStage("scoring");
      if (hasScoreGains && !muted) {
        let tickCount = 0;
        const totalTicks = 10;
        soundFX.scoreTick(false, 0);
        tickInterval = setInterval(() => {
          tickCount += 1;
          soundFX.scoreTick(false, tickCount / totalTicks);
          if (tickCount >= totalTicks && tickInterval) {
            clearInterval(tickInterval);
            tickInterval = null;
          }
        }, 70);
      }
    }, 220);

    const t2 = setTimeout(() => {
      setStage("reordered");
      if (tickInterval) {
        clearInterval(tickInterval);
        tickInterval = null;
      }
      if (!muted && (hasRankChange || hasScoreGains)) {
        soundFX.rankSwap(false, hasRankChange);
      }
    }, 980);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (tickInterval) clearInterval(tickInterval);
    };
  }, [questionIndex, players, items, muted]);

  const containerHeight = visibleCount * ROW_STEP - ROW_GAP + 16;

  return (
    <div
      className="relative w-full overflow-hidden px-1 py-2"
      style={{ height: `${containerHeight}px` }}
    >
      {items.map(({ player, oldRank, newRank, prevScore, rankDelta }) => {
        const isReordered = stage === "reordered";
        const activeRank = isReordered ? newRank : oldRank;

        // Clamp off-screen entrants/dropouts to slot `maxVisible` so they slide cleanly from/to bottom
        const visualSlot = Math.min(activeRank, maxVisible);
        const isOffscreen = activeRank >= maxVisible;

        const isMovingUp = isReordered && rankDelta > 0;
        const isMovingDown = isReordered && rankDelta < 0;
        const isFirst = activeRank === 0;

        const translateY = visualSlot * ROW_STEP;

        return (
          <div
            key={player.id}
            style={{
              height: `${ROW_HEIGHT}px`,
              transform: `translateY(${translateY}px) scale(${
                isMovingUp ? 1.02 : 1
              })`,
              zIndex: isMovingUp ? 30 : isFirst ? 20 : isMovingDown ? 5 : 10,
              opacity: isOffscreen ? 0 : 1,
            }}
            className={`absolute left-1 right-1 top-2 flex items-center justify-between gap-4 rounded-2xl px-5 shadow-lg transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isFirst
                ? "bg-gradient-to-r from-amber-300 to-amber-400 text-slate-900 ring-2 ring-amber-200"
                : isMovingUp
                  ? "bg-white text-slate-900 ring-2 ring-emerald-400 shadow-emerald-500/25"
                  : "bg-white text-slate-900"
            }`}
          >
            {/* Left: Rank Badge + Delta + Avatar + Name */}
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex flex-col items-center shrink-0">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl font-display text-xl font-black transition-colors duration-500 ${
                    isFirst
                      ? "bg-slate-900 text-amber-300"
                      : activeRank === 1
                        ? "bg-slate-200 text-slate-700"
                        : activeRank === 2
                          ? "bg-orange-100 text-orange-700"
                          : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {activeRank + 1}
                </span>
              </div>

              <span className="text-3xl shrink-0">{player.avatar}</span>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-reading text-lg sm:text-xl font-bold truncate">
                    {player.name}
                  </p>

                  {/* Rank Movement Indicator (appears as rows slide to new order) */}
                  {isReordered && rankDelta !== 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-black shrink-0 animate-pop-in ${
                        rankDelta > 0
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-600"
                      }`}
                    >
                      {rankDelta > 0 ? (
                        <>
                          <ArrowUp className="h-3 w-3 stroke-[3]" />
                          {rankDelta}
                        </>
                      ) : (
                        <>
                          <ArrowDown className="h-3 w-3 stroke-[3]" />
                          {Math.abs(rankDelta)}
                        </>
                      )}
                    </span>
                  )}

                  {isReordered && rankDelta === 0 && questionIndex > 0 && (
                    <span className="hidden sm:inline-flex items-center rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                      <Minus className="h-3 w-3" />
                    </span>
                  )}
                </div>

                {player.streak >= 2 && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600">
                    <Flame className="h-3.5 w-3.5 fill-orange-500" />
                    Chuỗi {player.streak} câu đúng liên tiếp
                  </span>
                )}
              </div>
            </div>

            {/* Right: Jumping Score + Earned Points */}
            <div className="text-right shrink-0">
              <p className="font-display text-2xl sm:text-3xl font-black leading-none">
                {stage === "initial" ? (
                  <span className="tabular-nums">
                    {prevScore.toLocaleString("vi-VN")}
                  </span>
                ) : (
                  <AnimatedScore
                    from={prevScore}
                    to={player.score}
                    durationMs={750}
                    delayMs={0}
                  />
                )}
              </p>
              {player.lastPointsEarned > 0 && stage !== "initial" && (
                <span className="animate-points-bounce mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700">
                  +{player.lastPointsEarned.toLocaleString("vi-VN")} điểm
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
