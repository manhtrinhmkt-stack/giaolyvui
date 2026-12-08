"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import { RotateCcw, LayoutGrid, Crown, CheckCircle2, Trophy } from "lucide-react";
import { Player } from "@/types/game";
import { AnimatedScore } from "@/components/AnimatedScore";

interface PodiumViewProps {
  players: Player[];
  totalQuestions: number;
  quizTitle: string;
  onPlayAgain: () => void;
  onChangeQuiz: () => void;
}

export function PodiumView({
  players,
  totalQuestions,
  quizTitle,
  onPlayAgain,
  onChangeQuiz,
}: PodiumViewProps) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const first = sorted[0];
  const second = sorted[1];
  const third = sorted[2];

  useEffect(() => {
    const end = Date.now() + 2600;
    const colors = ["#F59E0B", "#38BDF8", "#10B981", "#F43F5E", "#8B5CF6"];

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors,
      });
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  return (
    <div className="mx-auto max-w-4xl w-full space-y-8 animate-pop-in">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-1.5 text-sm font-extrabold text-amber-200 border border-amber-300/30 mb-3">
          <Trophy className="h-4 w-4 text-amber-300" />
          Bục Vinh Quang Chung Cuộc
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
          Chúc Mừng Các Quán Quân!
        </h2>
        <p className="mt-1.5 text-indigo-200 font-bold text-sm sm:text-base">
          Bộ câu hỏi: {quizTitle} ({totalQuestions} câu)
        </p>
      </div>

      {/* Podium Pillars: 2nd - 1st - 3rd */}
      {sorted.length > 0 ? (
        <div className="flex items-end justify-center gap-3 sm:gap-6 pt-8 pb-2 px-2">
          {/* 2ND PLACE */}
          <div className="flex flex-col items-center w-28 sm:w-40">
            {second ? (
              <>
                <div className="mb-3 text-center animate-pop-in">
                  <div className="text-4xl sm:text-5xl mb-1">{second.avatar}</div>
                  <div className="font-display font-extrabold text-white text-base sm:text-lg truncate max-w-[130px]">
                    {second.name}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-sky-200">
                    <AnimatedScore from={0} to={second.score} durationMs={1100} suffix=" điểm" />
                  </div>
                </div>
                <div className="animate-podium-rise w-full h-32 sm:h-40 rounded-t-3xl bg-gradient-to-b from-slate-200 to-slate-400 border-t-4 border-white shadow-xl flex flex-col items-center justify-center text-slate-800">
                  <span className="font-display text-3xl sm:text-4xl font-black">
                    Hạng 2
                  </span>
                </div>
              </>
            ) : (
              <div className="w-full h-24 rounded-t-3xl bg-white/10 border border-white/10" />
            )}
          </div>

          {/* 1ST PLACE */}
          <div className="flex flex-col items-center w-32 sm:w-48">
            {first && (
              <>
                <div className="mb-3 text-center animate-pop-in">
                  <Crown className="h-8 w-8 sm:h-10 sm:w-10 text-amber-300 mx-auto mb-1 animate-float-slow fill-amber-300" />
                  <div className="text-5xl sm:text-6xl mb-1">{first.avatar}</div>
                  <div className="font-display font-extrabold text-amber-200 text-lg sm:text-2xl truncate max-w-[170px]">
                    {first.name}
                  </div>
                  <div className="text-sm sm:text-base font-black text-white">
                    <AnimatedScore from={0} to={first.score} durationMs={1300} suffix=" điểm" />
                  </div>
                </div>
                <div className="animate-podium-rise w-full h-44 sm:h-56 rounded-t-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-t-4 border-amber-100 shadow-2xl shadow-amber-500/30 flex flex-col items-center justify-center text-slate-900">
                  <span className="font-display text-3xl sm:text-4xl font-black">
                    Hạng 1
                  </span>
                </div>
              </>
            )}
          </div>

          {/* 3RD PLACE */}
          <div className="flex flex-col items-center w-28 sm:w-40">
            {third ? (
              <>
                <div className="mb-3 text-center animate-pop-in">
                  <div className="text-4xl sm:text-5xl mb-1">{third.avatar}</div>
                  <div className="font-display font-extrabold text-white text-base sm:text-lg truncate max-w-[130px]">
                    {third.name}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-orange-200">
                    <AnimatedScore from={0} to={third.score} durationMs={950} suffix=" điểm" />
                  </div>
                </div>
                <div className="animate-podium-rise w-full h-24 sm:h-32 rounded-t-3xl bg-gradient-to-b from-orange-300 to-orange-600 border-t-4 border-orange-100 shadow-xl flex flex-col items-center justify-center text-white">
                  <span className="font-display text-2xl sm:text-3xl font-black">
                    Hạng 3
                  </span>
                </div>
              </>
            ) : (
              <div className="w-full h-20 rounded-t-3xl bg-white/10 border border-white/10" />
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white/10 p-8 text-center text-indigo-100 font-bold">
          Chưa có người chơi nào ghi điểm trong phòng này.
        </div>
      )}

      {/* Full Leaderboard Table */}
      {sorted.length > 0 && (
        <div className="rounded-3xl bg-white/95 p-5 sm:p-6 text-slate-800 shadow-2xl">
          <h3 className="font-display text-lg font-extrabold text-slate-900 mb-3">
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
                  <span className="font-extrabold text-slate-900 truncate">
                    {p.name}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700">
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
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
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
  );
}
