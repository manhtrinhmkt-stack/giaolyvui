"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  RotateCcw,
  LayoutGrid,
  Crown,
  CheckCircle2,
  Trophy,
  Sparkles,
  SkipForward,
} from "lucide-react";
import { Player } from "@/types/game";
import { AnimatedScore } from "@/components/AnimatedScore";
import { soundFX } from "@/lib/sounds";

interface PodiumViewProps {
  players: Player[];
  totalQuestions: number;
  quizTitle: string;
  muted?: boolean;
  /** Incremented by Host when Space is pressed during the suspenseful reveal */
  advanceSignal?: number;
  onPlayAgain: () => void;
  onChangeQuiz: () => void;
}

/**
 * Dramatic multi-stage podium reveal:
 * 0: Suspense drumroll (mystery "?" pillars)
 * 1: 3rd place revealed (skipped if < 3 players)
 * 2: 2nd place revealed (skipped if < 2 players)
 * 3: Intense spotlight drumroll for 1st place ("Và Quán Quân Hôm Nay Là...")
 * 4: 1st place revealed + giant confetti cannon + fanfare!
 * 5: Full standings table + replay controls shown
 */
export function PodiumView({
  players,
  totalQuestions,
  quizTitle,
  muted = false,
  advanceSignal = 0,
  onPlayAgain,
  onChangeQuiz,
}: PodiumViewProps) {
  const sorted = useMemo(
    () =>
      [...players].sort((a, b) =>
        b.score !== a.score ? b.score - a.score : a.joinedAt - b.joinedAt
      ),
    [players]
  );

  const first = sorted[0];
  const second = sorted[1];
  const third = sorted[2];

  // Ordered sequence of stages based on how many players exist
  const stageSequence = useMemo(() => {
    if (sorted.length === 0) return [5];
    const seq: number[] = [0];
    if (third) seq.push(1);
    if (second) seq.push(2);
    seq.push(3, 4, 5);
    return seq;
  }, [sorted.length, second, third]);

  const [seqIndex, setSeqIndex] = useState(0);
  const stage = stageSequence[Math.min(seqIndex, stageSequence.length - 1)];

  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Advance manually when Space is pressed
  const lastSignalRef = useRef(advanceSignal);
  useEffect(() => {
    if (advanceSignal !== lastSignalRef.current) {
      lastSignalRef.current = advanceSignal;
      setSeqIndex((prev) =>
        prev < stageSequence.length - 1 ? prev + 1 : prev
      );
    }
  }, [advanceSignal, stageSequence.length]);

  // Automatic timed progression through dramatic stages
  useEffect(() => {
    if (seqIndex >= stageSequence.length - 1) return;

    const currentStage = stageSequence[seqIndex];
    const delayByStage: Record<number, number> = {
      0: 1500, // Opening drumroll
      1: 1900, // Admire 3rd place
      2: 1900, // Admire 2nd place
      3: 1700, // Intense tension for 1st place
      4: 1500, // Celebrate 1st place before showing full table
    };
    const delay = delayByStage[currentStage] ?? 1500;

    const timer = setTimeout(() => {
      setSeqIndex((prev) =>
        prev < stageSequence.length - 1 ? prev + 1 : prev
      );
    }, delay);

    return () => clearTimeout(timer);
  }, [seqIndex, stageSequence]);

  // Trigger audio + confetti effects as each stage activates
  useEffect(() => {
    if (sorted.length === 0) return;

    if (stage === 0) {
      soundFX.drumroll(mutedRef.current, 1.3);
    } else if (stage === 1) {
      soundFX.podiumStep(mutedRef.current, 3);
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { x: 0.72, y: 0.65 },
        colors: ["#FB923C", "#FDE047", "#FFFFFF"],
      });
    } else if (stage === 2) {
      soundFX.podiumStep(mutedRef.current, 2);
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { x: 0.28, y: 0.6 },
        colors: ["#E2E8F0", "#38BDF8", "#FFFFFF"],
      });
    } else if (stage === 3) {
      soundFX.drumroll(mutedRef.current, 1.55);
    } else if (stage === 4) {
      soundFX.fanfare(mutedRef.current);
      // Center blast + dual side cannons
      confetti({
        particleCount: 110,
        spread: 90,
        origin: { x: 0.5, y: 0.55 },
        colors: ["#F59E0B", "#FDE047", "#38BDF8", "#10B981", "#F43F5E"],
      });

      const end = Date.now() + 2400;
      const colors = ["#F59E0B", "#38BDF8", "#10B981", "#F43F5E", "#8B5CF6"];
      const frame = () => {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 60,
          origin: { x: 0, y: 0.72 },
          colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 60,
          origin: { x: 1, y: 0.72 },
          colors,
        });
        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [stage, sorted.length]);

  const showThird = stage >= 1 && Boolean(third);
  const showSecond = stage >= 2 && Boolean(second);
  const suspenseFirst = stage === 3 && Boolean(first);
  const showFirst = stage >= 4 && Boolean(first);
  const showTableAndControls = stage >= 5;

  const headline =
    stage === 0
      ? "Sẵn Sàng Công Bố Kết Quả..."
      : stage === 1
        ? "Chúc Mừng Hạng 3!"
        : stage === 2
          ? "Xin Chúc Mừng Á Quân — Hạng 2!"
          : stage === 3
            ? "Và Quán Quân Hôm Nay Là..."
            : "Chúc Mừng Các Quán Quân!";

  return (
    <div className="mx-auto max-w-5xl w-full space-y-7">
      {/* Header + Skip / Advance button aligned consistently to top-right */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-1 text-xs sm:text-sm font-bold text-amber-200 border border-amber-300/30 mb-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            Bục Vinh Quang Chung Cuộc
          </span>
          <h2
            key={stage}
            className="font-reading text-3xl sm:text-4xl font-extrabold text-white tracking-tight animate-pop-in"
          >
            {headline}
          </h2>
          <p className="mt-1 text-indigo-200 font-semibold text-sm sm:text-base">
            {quizTitle} ({totalQuestions} câu hỏi)
          </p>
        </div>

        {!showTableAndControls && (
          <button
            type="button"
            onClick={() =>
              setSeqIndex((prev) =>
                prev < stageSequence.length - 1 ? prev + 1 : prev
              )
            }
            className="btn-3d shrink-0 self-center sm:self-auto inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 px-4 py-2.5 text-sm font-bold text-white border border-white/25 cursor-pointer"
          >
            <span>Mở tiếp</span>
            <SkipForward className="h-4 w-4" />
            <kbd className="hidden sm:inline-block rounded-md bg-black/25 px-1.5 py-0.5 text-[11px] font-bold text-amber-200">
              Space
            </kbd>
          </button>
        )}
      </div>

      {/* Dramatic Podium Stage: 2nd - 1st - 3rd */}
      {sorted.length > 0 ? (
        <div className="flex items-end justify-center gap-3 sm:gap-7 pt-6 pb-2 px-2 min-h-[340px] sm:min-h-[400px]">
          {/* 2ND PLACE (Left) */}
          <div className="flex flex-col items-center w-28 sm:w-44">
            {second ? (
              showSecond ? (
                <>
                  <div className="mb-3 text-center animate-pop-in">
                    <div className="text-4xl sm:text-5xl mb-1">
                      {second.avatar}
                    </div>
                    <div className="font-reading font-extrabold text-white text-base sm:text-xl truncate max-w-[155px]">
                      {second.name}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-sky-200 mt-0.5">
                      <AnimatedScore
                        from={0}
                        to={second.score}
                        durationMs={950}
                        suffix=" điểm"
                      />
                    </div>
                  </div>
                  <div className="animate-podium-rise w-full h-32 sm:h-44 rounded-t-3xl bg-gradient-to-b from-slate-100 to-slate-400 border-t-4 border-white shadow-2xl flex flex-col items-center justify-center text-slate-800">
                    <span className="font-display text-2xl sm:text-3xl font-black">
                      Hạng 2
                    </span>
                  </div>
                </>
              ) : (
                <div className="w-full h-24 sm:h-32 rounded-t-3xl bg-white/10 border-2 border-dashed border-white/25 flex items-center justify-center">
                  <span className="font-display text-3xl sm:text-4xl font-black text-white/40 animate-pulse">
                    ?
                  </span>
                </div>
              )
            ) : (
              <div className="w-full h-20 rounded-t-3xl bg-white/5 border border-white/10" />
            )}
          </div>

          {/* 1ST PLACE (Center) */}
          <div className="flex flex-col items-center w-36 sm:w-52">
            {first &&
              (showFirst ? (
                <>
                  <div className="mb-3 text-center animate-pop-in">
                    <Crown className="h-9 w-9 sm:h-11 sm:w-11 text-amber-300 mx-auto mb-1 animate-float-slow fill-amber-300 drop-shadow" />
                    <div className="text-5xl sm:text-6xl mb-1">
                      {first.avatar}
                    </div>
                    <div className="font-reading font-extrabold text-amber-200 text-lg sm:text-2xl truncate max-w-[190px]">
                      {first.name}
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                      <AnimatedScore
                        from={0}
                        to={first.score}
                        durationMs={1200}
                        suffix=" điểm"
                      />
                    </div>
                  </div>
                  <div className="animate-podium-rise w-full h-44 sm:h-60 rounded-t-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-t-4 border-amber-100 shadow-2xl shadow-amber-500/40 flex flex-col items-center justify-center text-slate-900">
                    <span className="font-display text-3xl sm:text-4xl font-black">
                      Hạng 1
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center w-full">
                  {suspenseFirst && (
                    <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-xs sm:text-sm font-extrabold text-slate-900 shadow-lg animate-bounce">
                      <Sparkles className="h-4 w-4" />
                      Ai sẽ vô địch?
                    </div>
                  )}
                  <div
                    className={`w-full rounded-t-3xl flex flex-col items-center justify-center transition-all duration-500 ${
                      suspenseFirst
                        ? "h-44 sm:h-56 bg-gradient-to-b from-amber-400/35 to-amber-500/20 border-4 border-amber-300 animate-spotlight-pulse"
                        : "h-32 sm:h-44 bg-white/10 border-2 border-dashed border-amber-300/40"
                    }`}
                  >
                    <Crown
                      className={`h-8 w-8 mb-2 ${
                        suspenseFirst
                          ? "text-amber-300 animate-bounce"
                          : "text-amber-300/40"
                      }`}
                    />
                    <span
                      className={`font-display text-4xl sm:text-6xl font-black ${
                        suspenseFirst
                          ? "text-amber-200 animate-pulse"
                          : "text-white/40"
                      }`}
                    >
                      ?
                    </span>
                  </div>
                </div>
              ))}
          </div>

          {/* 3RD PLACE (Right) */}
          <div className="flex flex-col items-center w-28 sm:w-44">
            {third ? (
              showThird ? (
                <>
                  <div className="mb-3 text-center animate-pop-in">
                    <div className="text-4xl sm:text-5xl mb-1">
                      {third.avatar}
                    </div>
                    <div className="font-reading font-extrabold text-white text-base sm:text-xl truncate max-w-[155px]">
                      {third.name}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-orange-200 mt-0.5">
                      <AnimatedScore
                        from={0}
                        to={third.score}
                        durationMs={850}
                        suffix=" điểm"
                      />
                    </div>
                  </div>
                  <div className="animate-podium-rise w-full h-24 sm:h-34 rounded-t-3xl bg-gradient-to-b from-orange-300 to-orange-600 border-t-4 border-orange-100 shadow-2xl flex flex-col items-center justify-center text-white">
                    <span className="font-display text-2xl sm:text-3xl font-black">
                      Hạng 3
                    </span>
                  </div>
                </>
              ) : (
                <div className="w-full h-20 sm:h-24 rounded-t-3xl bg-white/10 border-2 border-dashed border-white/25 flex items-center justify-center">
                  <span className="font-display text-3xl font-black text-white/40 animate-pulse">
                    ?
                  </span>
                </div>
              )
            ) : (
              <div className="w-full h-16 rounded-t-3xl bg-white/5 border border-white/10" />
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white/10 p-8 text-center text-indigo-100 font-bold">
          Chưa có người chơi nào ghi điểm trong phòng này.
        </div>
      )}

      {/* Full Leaderboard Table & Replay Controls (revealed smoothly after 1st place) */}
      {showTableAndControls && (
        <div className="space-y-6 animate-pop-in">
          {sorted.length > 0 && (
            <div className="rounded-3xl bg-white/95 p-5 sm:p-6 text-slate-800 shadow-2xl">
              <h3 className="font-reading text-lg font-extrabold text-slate-900 mb-3">
                Bảng Tổng Sắp Tất Cả Người Chơi ({sorted.length} bạn)
              </h3>
              <div className="divide-y divide-slate-100">
                {sorted.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between py-2.5 gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                          idx === 0
                            ? "bg-amber-100 text-amber-700"
                            : idx === 1
                              ? "bg-slate-200 text-slate-700"
                              : idx === 2
                                ? "bg-orange-100 text-orange-700"
                                : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-2xl">{p.avatar}</span>
                      <span className="font-reading font-bold text-slate-900 truncate">
                        {p.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {p.correctCount}/{totalQuestions} đúng
                      </span>
                      <span className="font-display text-lg font-extrabold text-indigo-700 min-w-[80px] text-right">
                        {p.score.toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={onPlayAgain}
              className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 px-6 py-3.5 text-base font-extrabold text-slate-900 border-b-4 border-amber-600 shadow-lg cursor-pointer"
            >
              <RotateCcw className="h-5 w-5" />
              Chơi Lại Bộ Này (Phòng Mới)
            </button>
            <button
              type="button"
              onClick={onChangeQuiz}
              className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 px-6 py-3.5 text-base font-extrabold text-white border-2 border-white/30 cursor-pointer"
            >
              <LayoutGrid className="h-5 w-5" />
              Chọn Bộ Câu Hỏi Khác
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
