"use client";

import {
  Suspense,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  Clock,
  Flame,
  Trophy,
  Sparkles,
  LogOut,
  Users,
  Loader2,
  Check,
  Lightbulb,
  Award,
  Zap,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  AVATAR_OPTIONS,
  getAnswerStyle,
  RoomState,
  TransportMessage,
} from "@/types/game";
import {
  ChannelConnectionStatus,
  createRoomChannel,
  fetchRoomState,
  RoomChannelHandle,
  sendClientMessage,
} from "@/lib/gameTransport";
import { soundFX } from "@/lib/sounds";
import { ProgressiveImageReveal } from "@/components/ProgressiveImageReveal";
import { AnimatedScore } from "@/components/AnimatedScore";
import { StageBackdrop } from "@/components/StageBackdrop";

function getOrCreateTabPlayerId(): string {
  if (typeof window === "undefined") return "player-ssr";
  const existing = sessionStorage.getItem("glq_player_id");
  if (existing) return existing;
  const fresh = `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  sessionStorage.setItem("glq_player_id", fresh);
  return fresh;
}

function PlayerGameInner() {
  const searchParams = useSearchParams();
  const initialPin = (searchParams.get("pin") || "")
    .replace(/\D/g, "")
    .slice(0, 6);

  const [playerId, setPlayerId] = useState<string>("");
  const [pinInput, setPinInput] = useState<string>(initialPin);
  const [nameInput, setNameInput] = useState<string>("");
  const [avatarInput, setAvatarInput] = useState<string>(
    AVATAR_OPTIONS[0].emoji
  );
  const [joinError, setJoinError] = useState<string>("");
  const [joining, setJoining] = useState<boolean>(false);

  const [joinedPin, setJoinedPin] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [roomClosed, setRoomClosed] = useState(false);
  const [connStatus, setConnStatus] =
    useState<ChannelConnectionStatus>("local");

  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const channelRef = useRef<RoomChannelHandle | null>(null);

  // Calibrated offset = hostClock - playerClock (prevents timer skew on different phones)
  const clockOffsetRef = useRef<number>(0);

  // Track local answer submission immediately for zero-lag UI
  const [localAnswer, setLocalAnswer] = useState<{
    questionIndex: number;
    answerIndex: number;
  } | null>(null);

  const [timeLeftMs, setTimeLeftMs] = useState(0);
  const lastFeedbackKeyRef = useRef<string>("");

  const applyRoomUpdate = useCallback((nextRoom: RoomState) => {
    if (typeof nextRoom.hostSentAt === "number") {
      clockOffsetRef.current = nextRoom.hostSentAt - Date.now();
    }
    setRoom(nextRoom);
  }, []);

  useEffect(() => {
    setPlayerId(getOrCreateTabPlayerId());
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Reset local answer whenever question index changes
  useEffect(() => {
    if (!room) return;
    if (localAnswer && localAnswer.questionIndex !== room.currentQuestionIndex) {
      setLocalAnswer(null);
    }
  }, [room?.currentQuestionIndex, localAnswer, room]);

  // Clean up channel on unmount
  useEffect(() => {
    return () => {
      channelRef.current?.close();
    };
  }, []);

  // Re-sync when unlocking phone or returning to browser tab
  useEffect(() => {
    if (!joinedPin || !playerId) return;

    const handleVisibility = async () => {
      if (document.visibilityState !== "visible") return;
      const latest = await fetchRoomState(joinedPin);
      if (!latest) {
        setRoomClosed(true);
        return;
      }
      applyRoomUpdate(latest);
      sendClientMessage(channelRef.current, {
        type: "REQUEST_SYNC",
        payload: { playerId },
      });
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [joinedPin, playerId, applyRoomUpdate]);

  // Countdown bar during question phase (using host-calibrated clock)
  useEffect(() => {
    if (!room || room.phase !== "question") return;
    const tick = () => {
      const hostNow = Date.now() + clockOffsetRef.current;
      setTimeLeftMs(Math.max(0, room.questionEndsAt - hostNow));
    };
    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [room?.phase, room?.questionEndsAt, room]);

  // Current player record, rank & rank delta derived from RoomState
  const { me, myRank, rankDelta, gapToAbove } = useMemo(() => {
    if (!room || !playerId) {
      return { me: null, myRank: 0, rankDelta: 0, gapToAbove: 0 };
    }
    const sorted = [...room.players].sort((a, b) =>
      b.score !== a.score ? b.score - a.score : a.joinedAt - b.joinedAt
    );
    const prevSorted = [...room.players].sort((a, b) => {
      const sa = Math.max(0, a.score - a.lastPointsEarned);
      const sb = Math.max(0, b.score - b.lastPointsEarned);
      return sb !== sa ? sb - sa : a.joinedAt - b.joinedAt;
    });

    const idx = sorted.findIndex((p) => p.id === playerId);
    const prevIdx = prevSorted.findIndex((p) => p.id === playerId);
    const playerObj = idx >= 0 ? sorted[idx] : null;
    const above = idx > 0 ? sorted[idx - 1] : null;
    return {
      me: playerObj,
      myRank: idx >= 0 ? idx + 1 : 0,
      rankDelta: idx >= 0 && prevIdx >= 0 ? prevIdx - idx : 0,
      gapToAbove:
        above && playerObj ? Math.max(0, above.score - playerObj.score) : 0,
    };
  }, [room, playerId]);

  // Play sound & confetti when reveal or finished arrives
  useEffect(() => {
    if (!room || !me) return;
    const key = `${room.pin}-${room.phase}-${room.currentQuestionIndex}`;
    if (lastFeedbackKeyRef.current === key) return;

    if (room.phase === "reveal") {
      lastFeedbackKeyRef.current = key;
      if (me.lastAnswerCorrect) {
        soundFX.correct(mutedRef.current);
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.65 },
        });
      } else {
        soundFX.wrong(mutedRef.current);
      }
    } else if (room.phase === "leaderboard") {
      lastFeedbackKeyRef.current = key;
      if ((me.lastPointsEarned ?? 0) > 0 && !mutedRef.current) {
        let count = 0;
        const total = 8;
        soundFX.scoreTick(false, 0);
        const iv = setInterval(() => {
          count += 1;
          soundFX.scoreTick(false, count / total);
          if (count >= total) clearInterval(iv);
        }, 80);
      }
    } else if (room.phase === "finished") {
      lastFeedbackKeyRef.current = key;
      if (myRank >= 1 && myRank <= 3) {
        soundFX.fanfare(mutedRef.current);
        confetti({
          particleCount: 90,
          spread: 85,
          origin: { y: 0.6 },
        });
      } else {
        soundFX.correct(mutedRef.current);
      }
    }
  }, [room, me, myRank]);

  const handleJoinRoom = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setJoinError("");
      const cleanPin = pinInput.replace(/\D/g, "").trim();
      const cleanName = nameInput.trim();

      if (cleanPin.length !== 6) {
        setJoinError(
          "Mã phòng cần đủ 6 chữ số. Bạn xem lại trên màn hình Quản trò nhé!"
        );
        return;
      }
      if (!cleanName) {
        setJoinError("Bạn hãy nhập tên/nickname trước khi vào phòng nhé!");
        return;
      }

      setJoining(true);
      try {
        const existingRoom = await fetchRoomState(cleanPin);
        if (!existingRoom) {
          setJoinError(
            `Không tìm thấy phòng có mã ${cleanPin}. Bạn hãy kiểm tra xem Quản trò đã tạo phòng chưa nhé!`
          );
          return;
        }
        if (existingRoom.phase === "finished") {
          setJoinError(
            "Trò chơi ở phòng này đã kết thúc rồi! Hãy xin Quản trò mã phòng mới nhé."
          );
          return;
        }

        const id = playerId || getOrCreateTabPlayerId();
        setPlayerId(id);

        channelRef.current?.close();
        const channel = createRoomChannel(
          cleanPin,
          (msg: TransportMessage) => {
            if (msg.type === "STATE_UPDATE") {
              applyRoomUpdate(msg.payload);
            } else if (msg.type === "ROOM_CLOSED") {
              setRoomClosed(true);
            }
          },
          (status) => setConnStatus(status)
        );
        channelRef.current = channel;

        applyRoomUpdate(existingRoom);
        setJoinedPin(cleanPin);
        setRoomClosed(false);
        soundFX.join(mutedRef.current);

        sendClientMessage(channel, {
          type: "JOIN_REQUEST",
          payload: {
            playerId: id,
            name: cleanName,
            avatar: avatarInput,
          },
        });

        setTimeout(async () => {
          const latest = await fetchRoomState(cleanPin);
          if (latest && !latest.players.some((p) => p.id === id)) {
            sendClientMessage(channel, {
              type: "JOIN_REQUEST",
              payload: {
                playerId: id,
                name: cleanName,
                avatar: avatarInput,
              },
            });
          } else if (latest) {
            applyRoomUpdate(latest);
          }
        }, 900);
      } finally {
        setJoining(false);
      }
    },
    [pinInput, nameInput, avatarInput, playerId, applyRoomUpdate]
  );

  const handleLeave = () => {
    if (channelRef.current && playerId) {
      sendClientMessage(channelRef.current, {
        type: "LEAVE_ROOM",
        payload: { playerId },
      });
      channelRef.current.close();
      channelRef.current = null;
    }
    setJoinedPin(null);
    setRoom(null);
    setRoomClosed(false);
    setLocalAnswer(null);
    lastFeedbackKeyRef.current = "";
  };

  const handleSelectAnswer = (answerIndex: number) => {
    if (!room || room.phase !== "question" || !playerId) return;
    if (
      localAnswer &&
      localAnswer.questionIndex === room.currentQuestionIndex
    ) {
      return;
    }
    if (room.currentAnswers[playerId]) return;

    soundFX.click(mutedRef.current);
    setLocalAnswer({
      questionIndex: room.currentQuestionIndex,
      answerIndex,
    });

    sendClientMessage(channelRef.current, {
      type: "SUBMIT_ANSWER",
      payload: {
        playerId,
        questionIndex: room.currentQuestionIndex,
        answerIndex,
        submittedAt: Date.now(),
      },
    });
  };

  // =========================================================================
  // VIEW 1: ROOM CLOSED NOTICE
  // =========================================================================
  if (roomClosed) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-amber-50 p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl border-2 border-slate-200 space-y-5 animate-pop-in">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
            <LogOut className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Quản Trò Đã Đóng Phòng
          </h1>
          <p className="text-sm font-semibold text-slate-500">
            Cảm ơn bạn đã tham gia trò chơi Giáo Lý! Hẹn gặp lại bạn ở phòng
            chơi tiếp theo.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleLeave}
              className="btn-3d w-full rounded-2xl bg-sky-500 hover:bg-sky-400 py-3.5 text-base font-extrabold text-white border-b-4 border-sky-700 cursor-pointer"
            >
              Nhập Mã Phòng Mới
            </button>
            <Link
              href="/"
              className="w-full rounded-2xl bg-slate-100 hover:bg-slate-200 py-3 text-sm font-extrabold text-slate-700"
            >
              Về Trang Chủ
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // =========================================================================
  // VIEW 2: JOIN FORM (Enter 6-digit PIN + Name + Avatar)
  // =========================================================================
  if (!joinedPin || !room) {
    return (
      <main className="min-h-screen flex flex-col justify-center bg-gradient-to-b from-sky-100 via-[#FFFDF7] to-amber-50 px-4 py-8">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-5 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-slate-600 shadow-sm border border-slate-200 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Trang chủ
            </Link>
            <span className="font-display text-lg font-extrabold text-sky-600">
              Giáo Lý Vui!
            </span>
          </div>

          <form
            onSubmit={handleJoinRoom}
            className="rounded-3xl bg-white p-6 sm:p-8 shadow-2xl shadow-sky-200/70 border-2 border-sky-200 space-y-5 animate-pop-in"
          >
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-4xl border-2 border-amber-200">
                {avatarInput}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Tham Gia Phòng Chơi
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
                Nhập mã 6 số trên màn hình Quản trò và tên của bạn nhé!
              </p>
            </div>

            {joinError && (
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-3 text-sm font-bold text-rose-700 text-center">
                {joinError}
              </div>
            )}

            <div>
              <label
                htmlFor="pin-input"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Mã Phòng (6 số)
              </label>
              <input
                id="pin-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) =>
                  setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-center font-display text-3xl font-black tracking-[0.28em] text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
              />
            </div>

            <div>
              <label
                htmlFor="name-input"
                className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Tên/ Nickname của bạn
              </label>
              <input
                id="name-input"
                type="text"
                maxLength={20}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-center text-lg font-extrabold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
              />
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                Chọn nhân vật dễ thương
              </p>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_OPTIONS.map((av) => {
                  const selected = avatarInput === av.emoji;
                  return (
                    <button
                      key={av.emoji}
                      type="button"
                      onClick={() => {
                        setAvatarInput(av.emoji);
                        soundFX.click(muted);
                      }}
                      title={av.label}
                      className={`flex h-12 items-center justify-center rounded-xl text-2xl transition-all cursor-pointer border-2 ${
                        selected
                          ? "bg-amber-100 border-amber-400 scale-110 shadow-md"
                          : "bg-slate-50 border-slate-100 hover:bg-sky-50 hover:border-sky-200"
                      }`}
                    >
                      {av.emoji}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={joining}
              className="btn-3d w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-70 py-4 text-lg font-extrabold text-white border-b-4 border-emerald-700 shadow-lg shadow-emerald-200 cursor-pointer"
            >
              {joining ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Đang tìm phòng...
                </>
              ) : (
                <span>Vào Phòng Ngay</span>
              )}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // =========================================================================
  // VIEW 3: LIVE PLAYER GAME SCREEN
  // =========================================================================
  const currentQuestion = room.quiz.questions[room.currentQuestionIndex];
  const submittedAnswerIndex =
    localAnswer?.questionIndex === room.currentQuestionIndex
      ? localAnswer.answerIndex
      : (room.currentAnswers[playerId]?.answerIndex ?? null);
  const hasSubmitted = submittedAnswerIndex !== null;
  const timeLeftSec = Math.ceil(timeLeftMs / 1000);
  const totalTimeMs = currentQuestion ? currentQuestion.timeLimit * 1000 : 1000;
  const timePercent = currentQuestion
    ? Math.max(0, Math.min(100, (timeLeftMs / totalTimeMs) * 100))
    : 0;
  const elapsedProgress = currentQuestion
    ? Math.max(0, Math.min(1, 1 - timeLeftMs / totalTimeMs))
    : 0;

  const displayAvatar = me?.avatar || avatarInput;
  const displayName = me?.name || nameInput;
  const displayScore = me?.score || 0;
  const previousScore = Math.max(0, displayScore - (me?.lastPointsEarned || 0));

  const answeredCount = Object.keys(room.currentAnswers).length;
  const totalPlayers = Math.max(1, room.players.length);
  const answeredPct = Math.min(100, Math.round((answeredCount / totalPlayers) * 100));

  const isAnsweringView = room.phase === "question" && !hasSubmitted;
  const isUrgent =
    room.phase === "question" && timeLeftSec <= 5 && timeLeftSec > 0;

  return (
    <main
      className={`relative flex flex-col overflow-hidden transition-colors duration-500 ${
        isAnsweringView
          ? "h-[100dvh] max-h-[100dvh] touch-manipulation"
          : "min-h-screen"
      } ${
        isUrgent
          ? "bg-gradient-to-b from-rose-700 via-rose-800 to-orange-800 text-white"
          : "bg-gradient-to-b from-sky-50 via-[#FFFDF7] to-indigo-50/70 text-slate-900"
      }`}
    >
      <StageBackdrop mood={isUrgent ? "urgent" : "player"} />

      {/* Compact Player Header */}
      <header
        className={`relative z-10 shrink-0 flex items-center justify-between gap-2 backdrop-blur-sm border-b transition-colors duration-500 ${
          isAnsweringView ? "px-3 py-2 sm:px-4 sm:py-3" : "px-4 py-3"
        } ${
          isUrgent
            ? "bg-black/25 border-white/15 text-white"
            : "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl sm:text-3xl">{displayAvatar}</span>
          <div className="min-w-0">
            <p
              className={`font-display text-base sm:text-lg font-extrabold truncate leading-none ${
                isUrgent ? "text-white" : "text-slate-900"
              }`}
            >
              {displayName}
            </p>
            <p
              className={`flex items-center gap-1.5 text-[11px] font-extrabold mt-0.5 ${
                isUrgent ? "text-rose-200" : "text-slate-400"
              }`}
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  connStatus === "connected"
                    ? "bg-emerald-500"
                    : connStatus === "connecting"
                      ? "bg-amber-400 animate-pulse"
                      : connStatus === "error"
                        ? "bg-rose-500"
                        : "bg-sky-400"
                }`}
              />
              Phòng {room.pin}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-black border ${
              isUrgent
                ? "bg-amber-400 text-slate-900 border-amber-200"
                : "bg-amber-100 text-amber-900 border-amber-300"
            }`}
          >
            <Trophy
              className={`h-3.5 w-3.5 ${
                isUrgent ? "text-slate-900" : "text-amber-600"
              }`}
            />
            {displayScore.toLocaleString("vi-VN")}
          </span>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer ${
              isUrgent
                ? "bg-white/15 hover:bg-white/25 text-white"
                : "bg-slate-100 hover:bg-slate-200 text-slate-600"
            }`}
            title={muted ? "Bật âm thanh" : "Tắt âm thanh"}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2
                className={`h-4 w-4 ${
                  isUrgent ? "text-emerald-300" : "text-emerald-600"
                }`}
              />
            )}
          </button>

          <button
            type="button"
            onClick={handleLeave}
            className={`flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer ${
              isUrgent
                ? "bg-white/15 hover:bg-rose-500 text-white"
                : "bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600"
            }`}
            title="Rời phòng"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Player Area */}
      <div
        className={`relative z-10 flex-1 flex flex-col max-w-2xl w-full mx-auto ${
          isAnsweringView
            ? "min-h-0 px-3 py-2.5 sm:px-4 sm:py-5 justify-between"
            : "justify-center px-4 py-6"
        }`}
      >
        {/* ---------------- LOBBY WAITING ---------------- */}
        {room.phase === "lobby" && (
          <div className="rounded-3xl bg-white p-7 sm:p-10 text-center shadow-xl border-2 border-sky-200 space-y-5 animate-pop-in">
            <div className="text-7xl animate-float-slow">{displayAvatar}</div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-extrabold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Đã vào phòng thành công
            </div>
            <h2 className="font-display text-3xl font-extrabold text-slate-900">
              Xin chào {displayName}!
            </h2>
            <p className="text-sm sm:text-base font-semibold text-slate-600">
              Bạn hãy nhìn tên của mình trên màn hình lớn và chờ Quản trò bấm{" "}
              <span className="font-extrabold text-indigo-600">Bắt Đầu</span>{" "}
              nhé.
            </p>

            <div className="rounded-2xl bg-indigo-50 p-4 border border-indigo-100 flex items-center justify-between text-left">
              <div>
                <p className="text-xs font-extrabold text-indigo-500 uppercase">
                  Chủ đề sắp chơi
                </p>
                <p className="font-display text-base font-extrabold text-slate-900">
                  {room.quiz.title}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-700 border border-indigo-200 shrink-0">
                <Users className="h-3.5 w-3.5" />
                {room.players.length} bạn
              </span>
            </div>
          </div>
        )}

        {/* ---------------- COUNTDOWN ---------------- */}
        {room.phase === "countdown" && (
          <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-8 sm:p-10 text-center text-white shadow-2xl space-y-4 animate-pop-in">
            <span className="inline-flex rounded-full bg-white/15 px-4 py-1.5 text-sm font-extrabold text-amber-300">
              Câu {room.currentQuestionIndex + 1} / {room.quiz.questions.length}
            </span>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-amber-300 animate-float-slow">
              <Zap className="h-9 w-9 fill-amber-300" />
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Chuẩn Bị Nhé!
            </h2>
            <p className="text-indigo-100 font-bold text-sm sm:text-base">
              Sẵn sàng để chọn đáp án thật nhanh nào!
            </p>
          </div>
        )}

        {/* ---------------- QUESTION ANSWERING ---------------- */}
        {room.phase === "question" && currentQuestion && (
          <div
            className={
              !hasSubmitted
                ? "flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-4"
                : "space-y-4"
            }
          >
            <div className="shrink-0 space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold">
                <span className={isUrgent ? "text-amber-200" : "text-indigo-700"}>
                  Câu {room.currentQuestionIndex + 1} /{" "}
                  {room.quiz.questions.length}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                    isUrgent
                      ? "bg-amber-400 text-slate-900 font-black animate-urgent-shake shadow"
                      : "text-slate-600"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  Còn {timeLeftSec} giây
                </span>
              </div>
              <div
                className={`h-2.5 sm:h-3 w-full overflow-hidden rounded-full ${
                  isUrgent ? "bg-black/30" : "bg-slate-200"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    isUrgent ? "bg-amber-300" : "bg-sky-500"
                  }`}
                  style={{ width: `${timePercent}%` }}
                />
              </div>
            </div>

            {!hasSubmitted ? (
              <>
                {/* Progressive image if image_reveal mode (fits neatly inside mobile 100dvh) */}
                {currentQuestion.type === "image_reveal" &&
                  currentQuestion.imageUrl && (
                    <ProgressiveImageReveal
                      imageUrl={currentQuestion.imageUrl}
                      revealStyle={currentQuestion.revealStyle || "tiles"}
                      progress={elapsedProgress}
                      revealed={false}
                      seed={currentQuestion.id}
                      mobileFit
                    />
                  )}

                <div
                  className={`shrink-0 rounded-2xl sm:rounded-3xl bg-white px-3.5 py-3 sm:p-6 text-center shadow-lg border-2 animate-pop-in ${
                    isUrgent ? "border-amber-300" : "border-indigo-100"
                  }`}
                >
                  <h2 className="font-reading text-[15px] sm:text-2xl font-bold text-slate-900 leading-snug line-clamp-3 sm:line-clamp-none">
                    {currentQuestion.prompt}
                  </h2>
                </div>

                {/* Zero-scroll 2x2 grid on Mobile (or 2 stacked big tiles for True/False) */}
                <div
                  className={`flex-1 min-h-0 grid gap-2.5 sm:gap-3.5 ${
                    currentQuestion.options.length === 2
                      ? "grid-cols-1 sm:grid-cols-2"
                      : "grid-cols-2"
                  }`}
                >
                  {currentQuestion.options.map((opt, idx) => {
                    const style = getAnswerStyle(currentQuestion, idx);
                    return (
                      <button
                        key={`${room.currentQuestionIndex}-${idx}`}
                        style={{ animationDelay: `${80 + idx * 75}ms` }}
                        type="button"
                        onClick={() => handleSelectAnswer(idx)}
                        className={`animate-card-enter btn-3d h-full min-h-0 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-3.5 rounded-2xl p-2.5 sm:p-5 text-center sm:text-left text-white shadow-lg border-b-4 cursor-pointer overflow-hidden ${style.bg} ${style.border}`}
                      >
                        <span className="flex h-9 w-9 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-black/20 font-display text-lg sm:text-2xl font-black">
                          {style.shape}
                        </span>
                        <span className="font-reading text-sm sm:text-xl font-bold leading-tight line-clamp-3 break-words">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              /* Clean, optimized Answer Submitted Waiting Card */
              <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-xl border-2 border-indigo-100 space-y-5 animate-pop-in">
                <div className="flex flex-col items-center text-center space-y-2.5">
                  <div className="relative flex h-16 w-16 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-emerald-200/70 animate-ping" />
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-200">
                      <Check className="h-8 w-8 stroke-[3]" />
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Đã ghi nhận câu trả lời
                  </h2>
                </div>

                {/* Selected Answer Summary Box */}
                {submittedAnswerIndex !== null && (
                  <div className="rounded-2xl bg-slate-50 border-2 border-slate-200/90 p-4 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Đáp án bạn đã chọn
                    </p>
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white shadow-sm ${
                          getAnswerStyle(currentQuestion, submittedAnswerIndex)
                            .solidBg
                        }`}
                      >
                        {
                          getAnswerStyle(currentQuestion, submittedAnswerIndex)
                            .shape
                        }
                      </span>
                      <p className="font-reading text-base sm:text-lg font-bold text-slate-900 leading-snug pt-1">
                        {currentQuestion.options[submittedAnswerIndex]}
                      </p>
                    </div>
                  </div>
                )}

                {/* Waiting Progress Bar */}
                <div className="rounded-2xl bg-indigo-50/80 border border-indigo-100 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                    <span className="text-indigo-700">
                      Đang chờ các bạn khác trả lời...
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 border border-indigo-200 shrink-0">
                      {answeredCount} / {room.players.length} đã xong
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-200/70">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${answeredPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------------- REVEAL FEEDBACK ---------------- */}
        {room.phase === "reveal" && currentQuestion && (
          <div className="space-y-4 animate-pop-in">
            {me?.lastAnswerCorrect ? (
              <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-7 sm:p-9 text-center text-white shadow-2xl space-y-4">
                <CheckCircle2 className="h-14 w-14 mx-auto text-amber-300" />
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                  CHÍNH XÁC! TUYỆT VỜI!
                </h2>
                <div className="inline-flex items-center gap-2 rounded-2xl bg-white/20 px-6 py-2.5 font-display text-2xl sm:text-3xl font-black text-amber-200 backdrop-blur-sm">
                  +{me.lastPointsEarned.toLocaleString("vi-VN")} điểm
                </div>
                {me.streak >= 2 && (
                  <div className="flex items-center justify-center gap-1.5 text-sm font-extrabold text-amber-200">
                    <Flame className="h-5 w-5 fill-amber-300 text-amber-300" />
                    Chuỗi {me.streak} câu đúng liên tiếp
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl bg-gradient-to-br from-rose-500 to-orange-500 p-7 sm:p-9 text-center text-white shadow-2xl space-y-4">
                <XCircle className="h-14 w-14 mx-auto text-white/90" />
                <h2 className="font-display text-3xl font-extrabold">
                  {me?.lastAnswerIndex === null
                    ? "Hết Giờ Mất Rồi!"
                    : "Tiếc Quá! Cố Lên Nhé"}
                </h2>
                <div className="rounded-2xl bg-black/15 px-4 py-3 text-sm sm:text-base font-bold">
                  Đáp án đúng:{" "}
                  <span className="font-extrabold text-amber-200">
                    {currentQuestion.options[currentQuestion.correctIndex]}
                  </span>
                </div>
              </div>
            )}

            {/* Show uncovered image in reveal phase if image_reveal */}
            {currentQuestion.type === "image_reveal" &&
              currentQuestion.imageUrl && (
                <ProgressiveImageReveal
                  imageUrl={currentQuestion.imageUrl}
                  revealStyle={currentQuestion.revealStyle || "tiles"}
                  progress={1}
                  revealed={true}
                  seed={currentQuestion.id}
                  compact
                />
              )}

            {currentQuestion.explanation && (
              <div className="rounded-2xl bg-amber-50 p-5 border-2 border-amber-200">
                <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-700 mb-1">
                  <Lightbulb className="h-4 w-4" />
                  Ghi nhớ Giáo Lý
                </p>
                <p className="text-sm sm:text-base font-bold text-slate-800">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            {myRank > 0 && (
              <div className="rounded-2xl bg-white px-5 py-3.5 shadow-sm border border-slate-200 flex items-center justify-between text-sm font-extrabold">
                <span className="text-slate-500">Vị trí hiện tại của bạn</span>
                <span className="text-indigo-700 font-display text-lg">
                  Hạng {myRank} / {room.players.length}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ---------------- LEADERBOARD RANK CARD ---------------- */}
        {room.phase === "leaderboard" && (
          <div className="rounded-3xl bg-white p-8 text-center shadow-xl border-2 border-indigo-200 space-y-5 animate-pop-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Trophy className="h-9 w-9" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-500">
                Bảng Xếp Hạng Tạm Thời
              </p>
              <h2 className="font-display text-4xl font-extrabold text-slate-900 mt-1">
                Hạng {myRank || "-"} / {room.players.length}
              </h2>
              {rankDelta !== 0 && (
                <div className="mt-2">
                  <span
                    className={`animate-points-bounce inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black ${
                      rankDelta > 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-600"
                    }`}
                  >
                    {rankDelta > 0 ? (
                      <>
                        <ArrowUp className="h-3.5 w-3.5 stroke-[3]" />
                        Tăng {rankDelta} hạng
                      </>
                    ) : (
                      <>
                        <ArrowDown className="h-3.5 w-3.5 stroke-[3]" />
                        Giảm {Math.abs(rankDelta)} hạng
                      </>
                    )}
                  </span>
                </div>
              )}
              <p className="font-display text-2xl font-black text-amber-600 mt-2">
                <AnimatedScore
                  from={previousScore}
                  to={displayScore}
                  durationMs={1050}
                  suffix=" điểm"
                />
              </p>
              {(me?.lastPointsEarned ?? 0) > 0 && (
                <span className="animate-points-bounce mt-1.5 inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-700">
                  +{me!.lastPointsEarned.toLocaleString("vi-VN")} điểm ở câu vừa rồi
                </span>
              )}
            </div>

            <div className="rounded-2xl bg-sky-50 p-4 border border-sky-200 text-sm font-bold text-sky-900">
              {myRank === 1 ? (
                <span>
                  Bạn đang dẫn đầu cả lớp! Giữ vững phong độ ở câu tiếp theo nhé.
                </span>
              ) : gapToAbove > 0 ? (
                <span>
                  Chỉ kém bạn xếp trên có{" "}
                  <strong className="text-indigo-700">
                    {gapToAbove.toLocaleString("vi-VN")} điểm
                  </strong>{" "}
                  thôi — câu sau bấm thật nhanh để vượt lên nhé!
                </span>
              ) : (
                <span>
                  Sẵn sàng cho câu hỏi tiếp theo! Hãy chú ý lên màn hình Quản trò.
                </span>
              )}
            </div>
          </div>
        )}

        {/* ---------------- FINISHED AWARD CARD ---------------- */}
        {room.phase === "finished" && (
          <div className="rounded-3xl bg-gradient-to-b from-indigo-600 via-indigo-700 to-violet-800 p-8 text-center text-white shadow-2xl space-y-5 animate-pop-in">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-400/20 text-amber-300 animate-float-slow">
              <Award className="h-12 w-12" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-4 py-1 text-xs font-extrabold text-amber-200 border border-amber-300/30">
                <Sparkles className="h-3.5 w-3.5" />
                Kết Quả Chung Cuộc
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
                {myRank === 1
                  ? "Quán Quân Giáo Lý!"
                  : myRank === 2
                    ? "Á Quân Xuất Sắc!"
                    : myRank === 3
                      ? "Hạng Ba Tuyệt Vời!"
                      : "Hoàn Thành Xuất Sắc!"}
              </h2>
              <p className="text-indigo-200 font-bold mt-1">
                Chúc mừng {displayName} đã hoàn thành trò chơi!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-2xl bg-white/15 p-3.5">
                <p className="text-[11px] font-bold text-indigo-200">Xếp hạng</p>
                <p className="font-display text-2xl font-black text-amber-300">
                  {myRank || "-"}/{room.players.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-3.5">
                <p className="text-[11px] font-bold text-indigo-200">Tổng điểm</p>
                <p className="font-display text-2xl font-black">
                  <AnimatedScore from={0} to={displayScore} durationMs={1100} />
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-3.5">
                <p className="text-[11px] font-bold text-indigo-200">
                  Trả lời đúng
                </p>
                <p className="font-display text-2xl font-black text-emerald-300">
                  {me?.correctCount ?? 0}/{room.quiz.questions.length}
                </p>
              </div>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleLeave}
                className="btn-3d flex-1 rounded-2xl bg-amber-400 hover:bg-amber-300 py-3.5 text-base font-extrabold text-slate-900 border-b-4 border-amber-600 cursor-pointer"
              >
                Vào Phòng Chơi Mới
              </button>
              <Link
                href="/"
                className="flex-1 rounded-2xl bg-white/15 hover:bg-white/25 py-3.5 text-base font-extrabold text-white border border-white/25"
              >
                Về Trang Chủ
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-sky-50">
          <p className="font-display text-xl font-extrabold text-sky-700">
            Đang tải phòng chơi...
          </p>
        </main>
      }
    >
      <PlayerGameInner />
    </Suspense>
  );
}
