"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  Mail,
  User,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { HostUser } from "@/types/game";
import { signInHost, signUpHost } from "@/lib/hostAuth";
import { getTransportMode } from "@/lib/gameTransport";

interface HostAuthGateProps {
  onAuthenticated: (user: HostUser) => void;
}

export function HostAuthGate({ onAuthenticated }: HostAuthGateProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isOnline = getTransportMode() === "supabase";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "signin") {
        const res = await signInHost(email, password);
        if (res.error) {
          setError(res.error);
          return;
        }
        if (res.user) {
          onAuthenticated(res.user);
        }
      } else {
        const res = await signUpHost({ email, password, displayName });
        if (res.error) {
          setError(res.error);
          return;
        }
        if (res.needsEmailConfirm) {
          setSuccessMsg(
            "Tạo tài khoản thành công! Vui lòng mở email xác nhận rồi quay lại đăng nhập (hoặc tắt mục Confirm email trong Supabase → Authentication → Providers → Email để đăng nhập ngay)."
          );
          setMode("signin");
          return;
        }
        if (res.user) {
          onAuthenticated(res.user);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-center bg-gradient-to-b from-indigo-50 via-[#FFFDF7] to-amber-50/60 px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-slate-600 shadow-sm border border-slate-200 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Trang chủ
          </Link>
          <span className="font-display text-lg font-extrabold text-indigo-700">
            Quản Trò Giáo Lý
          </span>
        </div>

        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-2xl shadow-indigo-100/80 border-2 border-indigo-100 animate-pop-in">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {mode === "signin"
                ? "Đăng Nhập Quản Trò"
                : "Tạo Tài Khoản Quản Trò"}
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              Mỗi tài khoản sẽ có thư viện bộ câu hỏi Giáo Lý riêng biệt
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError("");
              }}
              className={`rounded-xl py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                mode === "signin"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
                setSuccessMsg("");
              }}
              className={`rounded-xl py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                mode === "signup"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Đăng ký mới
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="host-name"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Tên hiển thị / Lớp hoặc Giáo xứ
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="host-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="VD: Huynh trưởng Minh - Lớp Ấu 2"
                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="host-email"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="host-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="huynhtruong@example.com"
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="host-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Mật khẩu (tối thiểu 6 ký tự)
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="host-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-3d w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 py-3.5 text-base font-extrabold text-white border-b-4 border-indigo-800 shadow-lg shadow-indigo-200 cursor-pointer"
            >
              {loading && <Loader2 className="h-5 w-5 animate-spin" />}
              <span>
                {mode === "signin" ? "Đăng Nhập Vào Quản Trò" : "Tạo Tài Khoản"}
              </span>
            </button>
          </form>

          {!isOnline && (
            <p className="mt-4 text-center text-xs font-semibold text-slate-400">
              Đang dùng chế độ tài khoản Local trên trình duyệt này.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
