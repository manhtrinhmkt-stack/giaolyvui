"use client";

import { useEffect, useState } from "react";
import {
  X,
  User,
  Lock,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { HostUser } from "@/types/game";
import {
  updateHostDisplayName,
  updateHostPassword,
} from "@/lib/hostAuth";

interface ProfileModalProps {
  open: boolean;
  user: HostUser;
  onClose: () => void;
  onUserUpdated: (user: HostUser) => void;
}

export function ProfileModal({
  open,
  user,
  onClose,
  onUserUpdated,
}: ProfileModalProps) {
  const [tab, setTab] = useState<"name" | "password">("name");
  const [displayName, setDisplayName] = useState(user.displayName);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (open) {
      setDisplayName(user.displayName);
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setSuccess("");
    }
  }, [open, user.displayName]);

  if (!open) return null;

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await updateHostDisplayName(displayName);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.user) {
        onUserUpdated(res.user);
        setSuccess("Đã cập nhật tên hiển thị thành công!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("Mật khẩu mới cần có ít nhất 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu nhập lại chưa khớp. Vui lòng kiểm tra lại.");
      return;
    }

    setSaving(true);
    try {
      const res = await updateHostPassword(newPassword);
      if (!res.ok) {
        setError(res.error || "Không thể đổi mật khẩu lúc này.");
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Đã đổi mật khẩu thành công!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border-2 border-slate-200 overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-indigo-50/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900 leading-tight">
                Chỉnh Sửa Hồ Sơ
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                {user.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab("name");
                setError("");
                setSuccess("");
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                tab === "name"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <User className="h-4 w-4" />
              Đổi tên
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("password");
                setError("");
                setSuccess("");
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                tab === "password"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Lock className="h-4 w-4" />
              Đổi mật khẩu
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {tab === "name" ? (
            <form onSubmit={handleSaveName} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-display-name"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Tên hiển thị Quản trò
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-display-name"
                    type="text"
                    maxLength={50}
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="VD: Huynh trưởng Minh - Lớp Ấu 2"
                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-3d inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-5 py-2.5 text-sm font-extrabold text-white border-b-4 border-indigo-800 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Lưu tên mới
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSavePassword} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-new-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Mật khẩu mới (tối thiểu 6 ký tự)
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-new-password"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nhập mật khẩu mới..."
                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-confirm-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Nhập lại mật khẩu mới
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-confirm-password"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới..."
                    className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-3d inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 px-5 py-2.5 text-sm font-extrabold text-white border-b-4 border-emerald-700 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Cập nhật mật khẩu
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
