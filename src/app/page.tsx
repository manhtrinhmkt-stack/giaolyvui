"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Tv,
  Gamepad2,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Trophy,
  Wifi,
} from "lucide-react";
import { getTransportMode } from "@/lib/gameTransport";

export default function HomePage() {
  const router = useRouter();
  const [quickPin, setQuickPin] = useState("");
  const isOnline = getTransportMode() === "supabase";

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickPin.replace(/\D/g, "").slice(0, 6);
    if (cleaned.length > 0) {
      router.push(`/play?pin=${cleaned}`);
    } else {
      router.push("/play");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-50 via-[#FFFDF7] to-amber-50/70">
      {/* Decorative soft background shapes */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="pointer-events-none absolute top-32 -right-24 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Brand Bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl shadow-md shadow-amber-200 border-b-4 border-orange-600">
              🕊️
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 leading-none">
                Giáo Lý <span className="text-sky-600">Vui!</span>
              </h1>
              <p className="text-xs font-bold text-slate-500 mt-0.5">
                Đố vui trực tiếp cho Thiếu Nhi Thánh Thể
              </p>
            </div>
          </div>

          {isOnline && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-700 shadow-sm border border-emerald-200">
              <Wifi className="h-3.5 w-3.5 text-emerald-600" />
              Trực tuyến
            </span>
          )}
        </header>

        {/* Hero Section */}
        <section className="my-8 sm:my-10">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-extrabold text-amber-800 border border-amber-200 mb-4 animate-pop-in">
              Học Giáo Lý thật vui như chơi game
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Nhập mã phòng &amp; cùng{" "}
              <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                tranh tài Giáo Lý
              </span>
            </h2>
            <p className="mt-3 text-base sm:text-lg font-semibold text-slate-600">
              Quản trò tạo phòng chiếu lên màn hình lớn — người chơi nhập mã 6 số
              để cùng trả lời câu hỏi và đua top bảng xếp hạng.
            </p>
          </div>

          {/* Two Main Role Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* PLAYER CARD */}
            <div className="group relative flex flex-col justify-between rounded-3xl bg-white p-6 sm:p-8 shadow-xl shadow-sky-100/80 border-2 border-sky-200 hover:border-sky-400 transition-all">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
                    <Gamepad2 className="h-8 w-8" />
                  </div>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-700 border border-sky-200">
                    Dành cho Người Chơi
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Tham Gia Trò Chơi
                </h3>
                <p className="mt-2 text-sm sm:text-base font-semibold text-slate-500">
                  Nhập mã phòng 6 số trên màn hình Quản trò, chọn nhân vật yêu
                  thích và bắt đầu trả lời thật nhanh.
                </p>

                <form onSubmit={handleQuickJoin} className="mt-6 space-y-3">
                  <div>
                    <label htmlFor="quick-pin" className="sr-only">
                      Mã phòng 6 số
                    </label>
                    <input
                      id="quick-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={quickPin}
                      onChange={(e) =>
                        setQuickPin(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder="Nhập mã phòng (VD: 123456)"
                      className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-center font-display text-2xl font-extrabold tracking-[0.25em] text-slate-900 placeholder:tracking-normal placeholder:font-sans placeholder:text-base placeholder:font-bold placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-3d w-full flex items-center justify-center gap-2 rounded-2xl bg-sky-500 hover:bg-sky-400 px-6 py-4 text-lg font-extrabold text-white border-b-4 border-sky-700 shadow-lg shadow-sky-200 cursor-pointer"
                  >
                    <span>Vào Phòng Chơi Ngay</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </form>
              </div>
            </div>

            {/* HOST CARD */}
            <div className="group relative flex flex-col justify-between rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-6 sm:p-8 text-white shadow-xl shadow-indigo-200/80 border-2 border-indigo-500">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-amber-300 backdrop-blur-sm">
                    <Tv className="h-8 w-8" />
                  </div>
                  <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-200 border border-amber-300/30">
                    Dành cho Quản Trò / Huynh Trưởng
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
                  Tạo Phòng &amp; Điều Khiển
                </h3>
                <p className="mt-2 text-sm sm:text-base font-semibold text-indigo-100">
                  Đăng nhập tài khoản để quản lý bộ câu hỏi riêng, tạo mã phòng
                  và điều khiển trò chơi trực tiếp cho cả lớp.
                </p>

                <ul className="mt-5 space-y-2.5 text-sm font-bold text-indigo-100">
                  <li className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>Quản lý bộ câu hỏi riêng theo từng tài khoản</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <BookOpen className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>Trắc nghiệm, Đúng/Sai &amp; Đoán hình hiện từ từ</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Trophy className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>Chấm điểm tốc độ, bảng xếp hạng &amp; bục vinh quang</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6">
                <Link
                  href="/host"
                  className="btn-3d w-full flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 px-6 py-4 text-lg font-extrabold text-slate-900 border-b-4 border-amber-600 shadow-lg shadow-indigo-900/30"
                >
                  <span>Mở Màn Hình Quản Trò</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-xs font-bold text-slate-400 pb-2">
          Giáo Lý Vui! — Trò chơi sinh hoạt &amp; ôn tập Giáo Lý trực tiếp
        </footer>
      </div>
    </main>
  );
}
