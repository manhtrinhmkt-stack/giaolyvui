"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  Copy,
  Check,
  ExternalLink,
  Play,
  Users,
  Volume2,
  VolumeX,
  Eye,
  Plus,
  Sparkles,
  LogOut,
  SkipForward,
  Trophy,
  CheckCircle2,
  Bot,
  Trash2,
  X,
  Wifi,
  Link2,
  AlertTriangle,
  Loader2,
  UserCircle2,
  Lightbulb,
  FolderHeart,
  Library,
  Maximize2,
  Minimize2,
  UserCog,
  Pencil,
  CopyPlus,
} from "lucide-react";
import {
  getAnswerStyle,
  HostUser,
  Player,
  QuizSet,
  RoomState,
  TransportMessage,
} from "@/types/game";
import { SAMPLE_QUIZZES } from "@/data/quizzes";
import {
  calculateScore,
  ChannelConnectionStatus,
  createCustomQuiz,
  createRoomChannel,
  createRoomInStore,
  fetchCustomQuizzes,
  generatePin,
  getTransportMode,
  removeCustomQuiz,
  RoomChannelHandle,
  sendHostMessage,
  updateCustomQuiz,
} from "@/lib/gameTransport";
import {
  getCurrentHostUser,
  onHostAuthChange,
  signOutHost,
} from "@/lib/hostAuth";
import { bgm, soundFX } from "@/lib/sounds";
import { StageBackdrop, StageMood } from "@/components/StageBackdrop";
import { CircularTimer } from "@/components/CircularTimer";
import {
  CreateQuizModal,
  QuizPreviewModal,
} from "@/components/host/QuizModals";
import { HostAuthGate } from "@/components/host/HostAuthGate";
import { ProfileModal } from "@/components/host/ProfileModal";
import { PodiumView } from "@/components/host/PodiumView";
import { ProgressiveImageReveal } from "@/components/ProgressiveImageReveal";
import { AnimatedLeaderboard } from "@/components/host/AnimatedLeaderboard";

const SAMPLE_BOTS = [
  { name: "Bé Tê-rê-sa", avatar: "🐑" },
  { name: "Bé Phê-rô", avatar: "🦁" },
  { name: "Bé Ma-ri-a", avatar: "🕊️" },
  { name: "Bé Giu-se", avatar: "🌟" },
  { name: "Bé An-rê", avatar: "🐬" },
];

export default function HostPage() {
  const transportMode = getTransportMode();

  // Host Auth State
  const [hostUser, setHostUser] = useState<HostUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [customQuizzes, setCustomQuizzes] = useState<QuizSet[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [dbNotice, setDbNotice] = useState<string>("");

  const [previewQuiz, setPreviewQuiz] = useState<QuizSet | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<QuizSet | null>(null);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);

  const [room, setRoom] = useState<RoomState | null>(null);
  const roomRef = useRef<RoomState | null>(null);
  const channelRef = useRef<RoomChannelHandle | null>(null);
  const [connStatus, setConnStatus] =
    useState<ChannelConnectionStatus>("local");

  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [origin, setOrigin] = useState("");
  const [podiumAdvanceSignal, setPodiumAdvanceSignal] = useState(0);

  // Countdown & Question Timer display states
  const [countdownNum, setCountdownNum] = useState(3);
  const [timeLeftMs, setTimeLeftMs] = useState(0);
  const lastTickSecRef = useRef<number>(-1);

  useEffect(() => {
    mutedRef.current = muted;
    bgm.setMuted(muted);
  }, [muted]);

  // Background Music choreography synced to game phase
  useEffect(() => {
    if (!room) {
      bgm.stop();
      return;
    }
    if (room.phase === "lobby") {
      bgm.startLobby(mutedRef.current);
    } else if (room.phase === "question") {
      bgm.startQuestion(mutedRef.current);
    } else {
      bgm.stop();
    }
  }, [room?.phase, room?.currentQuestionIndex, room?.pin]);

  // Stop music cleanly on unmount
  useEffect(() => {
    return () => {
      bgm.stop();
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  // Track Fullscreen API state
  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  }, []);

  // Load current host user + listen to Supabase auth changes
  useEffect(() => {
    let mounted = true;
    (async () => {
      const user = await getCurrentHostUser();
      if (mounted) {
        setHostUser(user);
        setAuthChecking(false);
      }
    })();

    const unsubscribe = onHostAuthChange((user) => {
      if (mounted) {
        setHostUser(user);
        setAuthChecking(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // Load account-specific quizzes whenever hostUser changes
  useEffect(() => {
    if (!hostUser) {
      setCustomQuizzes([]);
      return;
    }
    let active = true;
    (async () => {
      setLoadingQuizzes(true);
      setDbNotice("");
      const res = await fetchCustomQuizzes(hostUser.id);
      if (!active) return;
      setCustomQuizzes(res.quizzes);
      if (res.dbError) {
        setDbNotice(
          `Chưa đồng bộ được bảng bộ câu hỏi trên Supabase (${res.dbError}). Hãy chạy file supabase/schema.sql mới nhất trong Supabase SQL Editor.`
        );
      }
      setLoadingQuizzes(false);
    })();
    return () => {
      active = false;
    };
  }, [hostUser?.id]);

  // Central state updater + broadcaster
  const updateAndBroadcast = useCallback(
    (updater: (prev: RoomState) => RoomState) => {
      const current = roomRef.current;
      if (!current) return;
      const next = updater(current);
      roomRef.current = next;
      setRoom(next);
      sendHostMessage(channelRef.current, {
        type: "STATE_UPDATE",
        payload: next,
      });
    },
    []
  );

  // Score and reveal the current question
  const revealCurrentQuestion = useCallback(() => {
    const current = roomRef.current;
    if (!current || current.phase !== "question") return;

    const q = current.quiz.questions[current.currentQuestionIndex];
    if (!q) return;

    const updatedPlayers: Player[] = current.players.map((p) => {
      const submission = current.currentAnswers[p.id];
      if (!submission) {
        return {
          ...p,
          streak: 0,
          lastPointsEarned: 0,
          lastAnswerIndex: null,
          lastAnswerCorrect: false,
        };
      }
      const isCorrect = submission.answerIndex === q.correctIndex;
      const { points, newStreak } = calculateScore({
        isCorrect,
        submittedAt: submission.submittedAt,
        questionStartedAt: current.phaseStartedAt,
        timeLimitSec: q.timeLimit,
        previousStreak: p.streak,
      });

      return {
        ...p,
        score: p.score + points,
        streak: newStreak,
        correctCount: p.correctCount + (isCorrect ? 1 : 0),
        lastPointsEarned: points,
        lastAnswerIndex: submission.answerIndex,
        lastAnswerCorrect: isCorrect,
      };
    });

    soundFX.correct(mutedRef.current);

    updateAndBroadcast((prev) => ({
      ...prev,
      phase: "reveal",
      phaseStartedAt: Date.now(),
      players: updatedPlayers,
    }));
  }, [updateAndBroadcast]);

  // Handle incoming messages from Player phones/tabs
  const handleTransportMessage = useCallback(
    (msg: TransportMessage) => {
      const current = roomRef.current;
      if (!current) return;

      if (msg.type === "JOIN_REQUEST") {
        const { playerId, name, avatar } = msg.payload;
        if (current.phase === "finished") {
          sendHostMessage(channelRef.current, {
            type: "STATE_UPDATE",
            payload: current,
          });
          return;
        }

        const exists = current.players.some((p) => p.id === playerId);
        if (exists) {
          updateAndBroadcast((prev) => ({
            ...prev,
            players: prev.players.map((p) =>
              p.id === playerId ? { ...p, name, avatar } : p
            ),
          }));
        } else {
          soundFX.join(mutedRef.current);
          const newPlayer: Player = {
            id: playerId,
            name,
            avatar,
            score: 0,
            streak: 0,
            correctCount: 0,
            lastPointsEarned: 0,
            lastAnswerIndex: null,
            lastAnswerCorrect: null,
            joinedAt: Date.now(),
          };
          updateAndBroadcast((prev) => ({
            ...prev,
            players: [...prev.players, newPlayer],
          }));
        }
      } else if (msg.type === "SUBMIT_ANSWER") {
        const { playerId, questionIndex, answerIndex } = msg.payload;
        if (
          current.phase !== "question" ||
          current.currentQuestionIndex !== questionIndex
        ) {
          return;
        }
        if (current.currentAnswers[playerId]) return;
        if (!current.players.some((p) => p.id === playerId)) return;

        soundFX.click(mutedRef.current);
        const receivedAt = Date.now();
        updateAndBroadcast((prev) => ({
          ...prev,
          currentAnswers: {
            ...prev.currentAnswers,
            [playerId]: { answerIndex, submittedAt: receivedAt },
          },
        }));
      } else if (msg.type === "REQUEST_SYNC") {
        sendHostMessage(channelRef.current, {
          type: "STATE_UPDATE",
          payload: current,
        });
      } else if (msg.type === "LEAVE_ROOM") {
        const { playerId } = msg.payload;
        if (current.phase === "lobby") {
          updateAndBroadcast((prev) => ({
            ...prev,
            players: prev.players.filter((p) => p.id !== playerId),
          }));
        }
      }
    },
    [updateAndBroadcast]
  );

  // Create a new live room for a selected QuizSet
  const startHostingQuiz = useCallback(
    async (quiz: QuizSet) => {
      setCreatingRoom(true);
      setDbNotice("");
      setPodiumAdvanceSignal(0);

      if (channelRef.current) {
        channelRef.current.close();
      }
      const pin = generatePin();
      const now = Date.now();
      const initialRoom: RoomState = {
        pin,
        quiz,
        phase: "lobby",
        currentQuestionIndex: 0,
        phaseStartedAt: now,
        questionEndsAt: 0,
        hostSentAt: now,
        players: [],
        currentAnswers: {},
        createdAt: now,
      };

      const persisted = await createRoomInStore(initialRoom);
      if (!persisted.ok && persisted.error) {
        setDbNotice(
          `Không thể lưu phòng lên Supabase (${persisted.error}). Vui lòng kiểm tra đã chạy supabase/schema.sql chưa.`
        );
      }

      roomRef.current = initialRoom;
      setRoom(initialRoom);

      const channel = createRoomChannel(
        pin,
        handleTransportMessage,
        (status) => setConnStatus(status)
      );
      channelRef.current = channel;
      sendHostMessage(channel, {
        type: "STATE_UPDATE",
        payload: initialRoom,
      });

      setCreatingRoom(false);
    },
    [handleTransportMessage]
  );

  const closeRoom = useCallback(() => {
    const current = roomRef.current;
    if (current && channelRef.current) {
      sendHostMessage(channelRef.current, {
        type: "ROOM_CLOSED",
        payload: { pin: current.pin },
      });
      channelRef.current.close();
      channelRef.current = null;
    }
    roomRef.current = null;
    setRoom(null);
  }, []);

  useEffect(() => {
    return () => {
      if (channelRef.current) {
        channelRef.current.close();
      }
    };
  }, []);

  // Countdown sequence (3 -> 2 -> 1 -> Question)
  useEffect(() => {
    if (!room || room.phase !== "countdown") return;

    setCountdownNum(3);
    soundFX.tick(mutedRef.current);

    const t1 = setTimeout(() => {
      setCountdownNum(2);
      soundFX.tick(mutedRef.current);
    }, 800);

    const t2 = setTimeout(() => {
      setCountdownNum(1);
      soundFX.tick(mutedRef.current);
    }, 1600);

    const t3 = setTimeout(() => {
      const current = roomRef.current;
      if (!current || current.phase !== "countdown") return;
      const q = current.quiz.questions[current.currentQuestionIndex];
      if (!q) return;
      const now = Date.now();
      soundFX.countdownGo(mutedRef.current);
      lastTickSecRef.current = -1;
      updateAndBroadcast((prev) => ({
        ...prev,
        phase: "question",
        phaseStartedAt: now,
        questionEndsAt: now + q.timeLimit * 1000,
        currentAnswers: {},
      }));
    }, 2400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [room?.phase, room?.currentQuestionIndex, updateAndBroadcast]);

  // Question countdown timer & auto-reveal when time expires
  useEffect(() => {
    if (!room || room.phase !== "question") return;

    const tick = () => {
      const current = roomRef.current;
      if (!current || current.phase !== "question") return;
      const remaining = Math.max(0, current.questionEndsAt - Date.now());
      setTimeLeftMs(remaining);

      const secLeft = Math.ceil(remaining / 1000);
      bgm.setUrgent(secLeft <= 5 && secLeft > 0);
      if (secLeft <= 5 && secLeft >= 1 && secLeft !== lastTickSecRef.current) {
        lastTickSecRef.current = secLeft;
        soundFX.tick(mutedRef.current);
      }

      if (remaining <= 0) {
        revealCurrentQuestion();
      }
    };

    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [room?.phase, room?.questionEndsAt, revealCurrentQuestion]);

  // Auto-reveal once every player in the room has answered
  useEffect(() => {
    if (!room || room.phase !== "question") return;
    if (room.players.length === 0) return;

    const answeredCount = Object.keys(room.currentAnswers).length;
    if (answeredCount >= room.players.length) {
      const timer = setTimeout(() => {
        revealCurrentQuestion();
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [
    room?.phase,
    room?.players.length,
    room?.currentAnswers,
    revealCurrentQuestion,
  ]);

  // Simulate sample bot players answering during "question" phase
  useEffect(() => {
    if (!room || room.phase !== "question") return;
    const q = room.quiz.questions[room.currentQuestionIndex];
    if (!q) return;

    const bots = room.players.filter((p) => p.id.startsWith("bot-"));
    if (bots.length === 0) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    bots.forEach((bot) => {
      const maxDelay = Math.max(2500, (q.timeLimit - 2) * 1000);
      const delay = 1800 + Math.random() * (maxDelay - 1800);
      const t = setTimeout(() => {
        const current = roomRef.current;
        if (!current || current.phase !== "question") return;
        if (current.currentAnswers[bot.id]) return;

        const optionCount = q.options.length;
        const picksRight = Math.random() < 0.72;
        let chosen = q.correctIndex;
        if (!picksRight) {
          const wrongs = Array.from({ length: optionCount }, (_, i) => i).filter(
            (i) => i !== q.correctIndex
          );
          chosen = wrongs[Math.floor(Math.random() * wrongs.length)] ?? 0;
        }
        soundFX.click(mutedRef.current);
        updateAndBroadcast((prev) => ({
          ...prev,
          currentAnswers: {
            ...prev.currentAnswers,
            [bot.id]: { answerIndex: chosen, submittedAt: Date.now() },
          },
        }));
      }, delay);
      timers.push(t);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [room?.phase, room?.currentQuestionIndex, updateAndBroadcast]);

  // Host Controls
  const beginGame = useCallback(() => {
    updateAndBroadcast((prev) => ({
      ...prev,
      phase: "countdown",
      currentQuestionIndex: 0,
      phaseStartedAt: Date.now(),
      currentAnswers: {},
    }));
  }, [updateAndBroadcast]);

  const goToLeaderboard = useCallback(() => {
    const current = roomRef.current;
    if (!current) return;
    const isLast =
      current.currentQuestionIndex >= current.quiz.questions.length - 1;
    if (isLast) {
      setPodiumAdvanceSignal(0);
    }
    updateAndBroadcast((prev) => ({
      ...prev,
      phase: isLast ? "finished" : "leaderboard",
      phaseStartedAt: Date.now(),
    }));
  }, [updateAndBroadcast]);

  const goToNextQuestion = useCallback(() => {
    const current = roomRef.current;
    if (!current) return;
    const nextIdx = current.currentQuestionIndex + 1;
    if (nextIdx >= current.quiz.questions.length) {
      setPodiumAdvanceSignal(0);
      updateAndBroadcast((prev) => ({
        ...prev,
        phase: "finished",
        phaseStartedAt: Date.now(),
      }));
      return;
    }
    updateAndBroadcast((prev) => ({
      ...prev,
      phase: "countdown",
      currentQuestionIndex: nextIdx,
      phaseStartedAt: Date.now(),
      currentAnswers: {},
    }));
  }, [updateAndBroadcast]);

  // Press SPACEBAR to advance through game steps on Host screen!
  useEffect(() => {
    if (!room) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.repeat) return;
      if (createOpen || profileOpen || previewQuiz) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const current = roomRef.current;
      if (!current) return;

      // Prevent page scroll or accidental re-click of previously focused secondary button
      e.preventDefault();

      if (current.phase === "lobby") {
        if (current.players.length > 0) {
          beginGame();
        }
      } else if (current.phase === "question") {
        revealCurrentQuestion();
      } else if (current.phase === "reveal") {
        goToLeaderboard();
      } else if (current.phase === "leaderboard") {
        goToNextQuestion();
      } else if (current.phase === "finished") {
        setPodiumAdvanceSignal((n) => n + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    room,
    createOpen,
    profileOpen,
    previewQuiz,
    beginGame,
    revealCurrentQuestion,
    goToLeaderboard,
    goToNextQuestion,
  ]);

  const addSampleBots = () => {
    const current = roomRef.current;
    if (!current || current.phase !== "lobby") return;
    const existingNames = new Set(current.players.map((p) => p.name));
    const available = SAMPLE_BOTS.filter((b) => !existingNames.has(b.name)).slice(
      0,
      2
    );
    if (available.length === 0) return;
    soundFX.join(mutedRef.current);
    const newBots: Player[] = available.map((b, i) => ({
      id: `bot-${Date.now()}-${i}`,
      name: b.name,
      avatar: b.avatar,
      score: 0,
      streak: 0,
      correctCount: 0,
      lastPointsEarned: 0,
      lastAnswerIndex: null,
      lastAnswerCorrect: null,
      joinedAt: Date.now() + i,
    }));
    updateAndBroadcast((prev) => ({
      ...prev,
      players: [...prev.players, ...newBots],
    }));
  };

  const removePlayer = (playerId: string) => {
    updateAndBroadcast((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== playerId),
    }));
  };

  const copyPin = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.pin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 1800);
  };

  const joinUrl = room
    ? `${origin || "http://localhost:3000"}/play?pin=${room.pin}`
    : "";

  const copyJoinLink = () => {
    if (!joinUrl) return;
    navigator.clipboard?.writeText(joinUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const openNewQuizModal = () => {
    setEditingQuiz(null);
    setIsEditingExisting(false);
    setCreateOpen(true);
  };

  const openEditQuizModal = (quiz: QuizSet, cloneAsNew: boolean) => {
    setEditingQuiz(quiz);
    setIsEditingExisting(!cloneAsNew);
    setCreateOpen(true);
  };

  const handleSaveCustomQuiz = async (quiz: QuizSet, isUpdate: boolean) => {
    if (!hostUser) return;
    if (isUpdate) {
      setCustomQuizzes((prev) =>
        prev.map((q) => (q.id === quiz.id ? quiz : q))
      );
      const res = await updateCustomQuiz(quiz, hostUser.id);
      if (!res.ok && res.error) {
        setDbNotice(
          `Đã cập nhật bộ câu hỏi trên máy, nhưng chưa đồng bộ lên Supabase được (${res.error}).`
        );
      }
    } else {
      setCustomQuizzes((prev) => [quiz, ...prev]);
      const res = await createCustomQuiz(quiz, hostUser.id);
      if (!res.ok && res.error) {
        setDbNotice(
          `Đã lưu bộ câu hỏi tạm trên máy, nhưng chưa lưu lên Supabase được (${res.error}).`
        );
      }
    }
  };

  const handleDeleteCustomQuiz = async (quizId: string) => {
    if (!hostUser) return;
    setCustomQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    await removeCustomQuiz(quizId, hostUser.id);
  };

  const handleSignOut = async () => {
    closeRoom();
    await signOutHost();
    setHostUser(null);
  };

  // =========================================================================
  // VIEW 0: AUTH LOADING OR AUTH GATE
  // =========================================================================
  if (authChecking) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-indigo-50">
        <div className="flex items-center gap-2 font-reading text-lg font-bold text-indigo-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          Đang kiểm tra tài khoản Quản trò...
        </div>
      </main>
    );
  }

  if (!hostUser) {
    return <HostAuthGate onAuthenticated={setHostUser} />;
  }

  // Helper renderer for quiz cards
  const renderQuizCard = (quiz: QuizSet, isCustom: boolean) => (
    <div
      key={quiz.id}
      className="group flex flex-col justify-between rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/70 border-2 border-slate-100 hover:border-indigo-300 transition-all"
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-3xl border border-slate-100">
            {quiz.icon}
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold border ${quiz.badgeColor}`}
            >
              {quiz.category}
            </span>
            {isCustom ? (
              <>
                <button
                  type="button"
                  onClick={() => openEditQuizModal(quiz, false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                  title="Chỉnh sửa bộ câu hỏi"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomQuiz(quiz.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  title="Xóa bộ câu hỏi"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openEditQuizModal(quiz, true)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                title="Nhân bản bộ mẫu này để chỉnh sửa theo ý bạn"
              >
                <CopyPlus className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <h3 className="font-reading text-xl font-extrabold text-slate-900">
          {quiz.title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-slate-500 line-clamp-2">
          {quiz.subtitle}
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 border border-slate-100">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          {quiz.questions.length} câu hỏi
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setPreviewQuiz(quiz)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-3 text-xs font-extrabold text-slate-700 cursor-pointer"
        >
          <Eye className="h-4 w-4" />
          Xem đề
        </button>
        <button
          type="button"
          disabled={creatingRoom}
          onClick={() => startHostingQuiz(quiz)}
          className="btn-3d flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 px-4 py-3 text-sm font-extrabold text-slate-900 border-b-4 border-amber-600 cursor-pointer"
        >
          {creatingRoom ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-slate-900" />
          )}
          Tạo Phòng
        </button>
      </div>
    </div>
  );

  // =========================================================================
  // VIEW 1: QUIZ SELECTOR (Per-Account Library + Built-in Samples)
  // =========================================================================
  if (!room) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-indigo-50 via-[#FFFDF7] to-amber-50/50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-8">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm border border-slate-200 hover:bg-slate-50"
                title="Về trang chủ"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-reading text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                    Bảng Điều Khiển Quản Trò
                  </h1>
                  {transportMode === "supabase" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
                      <Wifi className="h-3 w-3" />
                      Trực tuyến
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                      Local
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-500">
                  Xin chào{" "}
                  <span className="font-bold text-indigo-700">
                    {hostUser.displayName}
                  </span>{" "}
                  ({hostUser.email})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openNewQuizModal}
                className="btn-3d inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white border-b-4 border-indigo-800 shadow-md cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Soạn Bộ Câu Hỏi Mới
              </button>

              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white hover:bg-indigo-50 px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:text-indigo-700 border border-slate-200 shadow-sm cursor-pointer"
                title="Chỉnh sửa tên hiển thị hoặc mật khẩu"
              >
                <UserCog className="h-4 w-4" />
                Hồ sơ
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 shadow-sm cursor-pointer"
                title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white hover:bg-rose-50 px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:text-rose-600 border border-slate-200 shadow-sm cursor-pointer"
                title="Đăng xuất tài khoản"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          </div>

          {dbNotice && (
            <div className="flex items-start gap-3 rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-sm font-bold text-amber-900">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <span>{dbNotice}</span>
            </div>
          )}

          {/* Section 1: My Account's Custom Quizzes */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderHeart className="h-5 w-5 text-indigo-600" />
                <h2 className="font-reading text-xl font-extrabold text-slate-900">
                  Bộ Câu Hỏi Của Bạn ({customQuizzes.length})
                </h2>
              </div>
            </div>

            {loadingQuizzes ? (
              <div className="flex items-center justify-center py-10 text-slate-500 font-bold gap-2 rounded-3xl bg-white/70 border border-slate-200">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                Đang tải bộ câu hỏi riêng của bạn...
              </div>
            ) : customQuizzes.length === 0 ? (
              <div className="rounded-3xl bg-white/80 border-2 border-dashed border-indigo-200 p-8 text-center space-y-3">
                <p className="font-reading text-lg font-extrabold text-slate-700">
                  Tài khoản của bạn chưa có bộ câu hỏi tự soạn nào
                </p>
                <p className="text-sm font-medium text-slate-500 max-w-md mx-auto">
                  Hãy bấm nút &ldquo;Soạn Bộ Câu Hỏi Mới&rdquo; để tự tạo bộ đề
                  Trắc nghiệm, Đúng/Sai hoặc Đoán hình hiện ra từ từ cho lớp của
                  bạn.
                </p>
                <button
                  type="button"
                  onClick={openNewQuizModal}
                  className="btn-3d inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white border-b-4 border-indigo-800 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Tạo Bộ Câu Hỏi Đầu Tiên
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customQuizzes.map((q) => renderQuizCard(q, true))}
              </div>
            )}
          </section>

          {/* Section 2: Built-in Catechism Sample Quizzes */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Library className="h-5 w-5 text-amber-600" />
              <h2 className="font-reading text-xl font-extrabold text-slate-900">
                Kho Bộ Câu Hỏi Giáo Lý Mẫu ({SAMPLE_QUIZZES.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SAMPLE_QUIZZES.map((q) => renderQuizCard(q, false))}
            </div>
          </section>
        </div>

        <QuizPreviewModal
          quiz={previewQuiz}
          isCustom={Boolean(
            previewQuiz && customQuizzes.some((q) => q.id === previewQuiz.id)
          )}
          onClose={() => setPreviewQuiz(null)}
          onStartHost={startHostingQuiz}
          onEditQuiz={openEditQuizModal}
        />

        <CreateQuizModal
          open={createOpen}
          initialQuiz={editingQuiz}
          isEditing={isEditingExisting}
          onClose={() => {
            setCreateOpen(false);
            setEditingQuiz(null);
            setIsEditingExisting(false);
          }}
          onSave={handleSaveCustomQuiz}
        />

        <ProfileModal
          open={profileOpen}
          user={hostUser}
          onClose={() => setProfileOpen(false)}
          onUserUpdated={setHostUser}
        />
      </main>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE LIVE ROOM (TV / Projector Host Stage — crisp sans-serif)
  // =========================================================================
  const currentQuestion = room.quiz.questions[room.currentQuestionIndex];
  const answeredCount = Object.keys(room.currentAnswers).length;
  const formattedPin = `${room.pin.slice(0, 3)} ${room.pin.slice(3)}`;
  const timeLeftSec = Math.ceil(timeLeftMs / 1000);
  const totalTimeMs = currentQuestion ? currentQuestion.timeLimit * 1000 : 1000;
  const timePercent = currentQuestion
    ? Math.max(0, Math.min(100, (timeLeftMs / totalTimeMs) * 100))
    : 0;
  const elapsedProgress = currentQuestion
    ? Math.max(0, Math.min(1, 1 - timeLeftMs / totalTimeMs))
    : 0;

  const isUrgent = room.phase === "question" && timeLeftSec <= 5 && timeLeftSec > 0;
  const stageMood: StageMood = isUrgent ? "urgent" : room.phase;

  return (
    <main
      className={`relative min-h-screen flex flex-col overflow-hidden text-white font-reading transition-colors duration-700 ${
        isUrgent
          ? "bg-gradient-to-br from-rose-900 via-indigo-900 to-violet-950"
          : "bg-gradient-to-br from-indigo-700 via-indigo-800 to-violet-900"
      }`}
    >
      <StageBackdrop mood={stageMood} />

      {/* Persistent Top Stage HUD */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/15 px-4 py-3 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl shrink-0">{room.quiz.icon}</span>
          <div className="min-w-0">
            <p className="font-reading text-base sm:text-lg font-extrabold leading-none truncate">
              {room.quiz.title}
            </p>
            <p className="text-xs font-semibold text-indigo-200 mt-0.5">
              Mã phòng:{" "}
              <span className="font-mono font-bold text-amber-300 tracking-wider">
                {formattedPin}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">
            <UserCircle2 className="h-3.5 w-3.5 text-amber-300" />
            {hostUser.displayName}
          </span>

          <span
            className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              connStatus === "connected"
                ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/30"
                : connStatus === "connecting"
                  ? "bg-amber-400/20 text-amber-200 border border-amber-300/30"
                  : connStatus === "error"
                    ? "bg-rose-500/30 text-rose-200 border border-rose-400/30"
                    : "bg-white/15 text-indigo-100 border border-white/15"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                connStatus === "connected"
                  ? "bg-emerald-400 animate-pulse"
                  : connStatus === "connecting"
                    ? "bg-amber-300 animate-pulse"
                    : connStatus === "error"
                      ? "bg-rose-400"
                      : "bg-sky-300"
              }`}
            />
            {connStatus === "connected"
              ? "Trực tuyến"
              : connStatus === "connecting"
                ? "Đang kết nối..."
                : connStatus === "error"
                  ? "Mất kết nối"
                  : "Local"}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs sm:text-sm font-bold">
            <Users className="h-4 w-4 text-amber-300" />
            {room.players.length} người chơi
          </span>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
            title={isFullscreen ? "Thoát toàn màn hình (Esc)" : "Toàn màn hình"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4 text-amber-300" />
            ) : (
              <Maximize2 className="h-4 w-4 text-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
            title={muted ? "Bật âm thanh" : "Tắt âm thanh"}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-300" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-300" />
            )}
          </button>

          <button
            type="button"
            onClick={closeRoom}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Đóng phòng</span>
          </button>
        </div>
      </header>

      {/* Main Stage Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-4 py-6 sm:px-8">
        {/* ---------------- LOBBY PHASE ---------------- */}
        {room.phase === "lobby" && (
          <div className="mx-auto w-full max-w-5xl space-y-6 animate-pop-in">
            {dbNotice && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-amber-400/20 border border-amber-300/40 px-4 py-3 text-sm font-bold text-amber-100">
                <AlertTriangle className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
                <span>{dbNotice}</span>
              </div>
            )}

            {/* PIN + QR Code Display Card */}
            <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-8 shadow-2xl border-4 border-amber-300">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="text-center lg:text-left space-y-3 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3.5 py-1 text-xs font-bold text-indigo-700">
                    Chiếu màn hình này lên TV hoặc Máy chiếu
                  </span>
                  <h2 className="font-reading text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Quét mã QR hoặc vào{" "}
                    <span className="text-sky-600 underline decoration-wavy decoration-amber-400">
                      /play
                    </span>{" "}
                    nhập Mã Phòng:
                  </h2>

                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                    <button
                      type="button"
                      onClick={copyPin}
                      className="group flex items-center gap-4 rounded-2xl bg-slate-900 hover:bg-slate-800 px-6 py-3.5 text-white shadow-xl cursor-pointer transition-all"
                      title="Bấm để sao chép mã phòng"
                    >
                      <span className="font-display text-4xl sm:text-5xl font-black tracking-[0.18em] text-amber-300">
                        {formattedPin}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 group-hover:bg-white/20">
                        {copiedPin ? (
                          <Check className="h-5 w-5 text-emerald-400" />
                        ) : (
                          <Copy className="h-5 w-5 text-white" />
                        )}
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                    <a
                      href={`/play?pin=${room.pin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-3d inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs sm:text-sm font-bold text-white border-b-4 border-sky-700"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Mở Tab Người Chơi (Test)
                    </a>

                    <button
                      type="button"
                      onClick={copyJoinLink}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 border border-slate-200 cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          Đã sao chép link!
                        </>
                      ) : (
                        <>
                          <Link2 className="h-4 w-4" />
                          Chép link mời
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={addSampleBots}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 text-xs sm:text-sm font-bold text-indigo-700 border border-indigo-200 cursor-pointer"
                    >
                      <Bot className="h-4 w-4" />
                      + Bạn mẫu (Bot)
                    </button>
                  </div>
                </div>

                {/* Scannable QR Code for Phones */}
                <div className="flex flex-col items-center rounded-2xl bg-slate-50 p-4 border-2 border-slate-200 shrink-0">
                  <QRCodeSVG
                    value={joinUrl}
                    size={136}
                    bgColor="#F8FAFC"
                    fgColor="#0F172A"
                    level="M"
                  />
                  <span className="mt-2 text-xs font-bold text-slate-600">
                    Quét QR vào phòng nhanh
                  </span>
                </div>
              </div>
            </div>

            {/* Joined Players Grid */}
            <div className="rounded-3xl bg-white/10 backdrop-blur-md p-6 border border-white/15">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-reading text-xl sm:text-2xl font-extrabold">
                    Danh Sách Đã Vào Phòng
                  </h3>
                  <span className="rounded-full bg-amber-400 px-3 py-0.5 text-sm font-black text-slate-900">
                    {room.players.length}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={room.players.length === 0}
                  onClick={beginGame}
                  className="btn-3d shrink-0 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-500/50 disabled:border-slate-600/50 disabled:cursor-not-allowed px-7 py-3.5 text-lg font-extrabold text-white border-b-4 border-emerald-700 shadow-xl cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-white" />
                  <span>Bắt Đầu Trò Chơi!</span>
                  {room.players.length > 0 && (
                    <kbd className="hidden sm:inline-block rounded-md bg-black/20 px-2 py-0.5 text-xs font-bold text-emerald-100">
                      Space
                    </kbd>
                  )}
                </button>
              </div>

              {room.players.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="text-5xl mb-3 animate-float-slow">🕊️</div>
                  <p className="font-reading text-xl font-bold text-indigo-100">
                    Đang chờ người chơi nhập mã phòng...
                  </p>
                  <p className="mt-1 text-sm font-medium text-indigo-200/80">
                    Quét mã QR, gửi link mời hoặc bấm &ldquo;Mở Tab Người Chơi
                    (Test)&rdquo; để vào phòng ngay.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {room.players.map((p) => (
                    <div
                      key={p.id}
                      className="group relative flex items-center gap-3 rounded-2xl bg-white pl-4 pr-8 py-3 text-slate-900 shadow-md animate-pop-in"
                    >
                      <span className="text-3xl shrink-0">{p.avatar}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-reading font-bold text-sm sm:text-base truncate">
                          {p.name}
                        </p>
                        {p.id.startsWith("bot-") && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                            Bạn mẫu
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removePlayer(p.id)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 rounded-lg p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-opacity cursor-pointer"
                        title="Xóa khỏi phòng"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---------------- COUNTDOWN PHASE ---------------- */}
        {room.phase === "countdown" && currentQuestion && (
          <div className="mx-auto max-w-2xl text-center space-y-6">
            <span className="inline-flex rounded-full bg-white/15 px-5 py-2 text-base font-bold text-amber-300">
              Câu hỏi {room.currentQuestionIndex + 1} /{" "}
              {room.quiz.questions.length}
            </span>
            <h2 className="font-reading text-3xl sm:text-5xl font-extrabold">
              Chuẩn Bị Sẵn Sàng Nào!
            </h2>
            <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
              <span className="animate-ripple-out absolute inset-2 rounded-full border-4 border-amber-300/80" />
              <span
                style={{ animationDelay: "0.45s" }}
                className="animate-ripple-out absolute inset-2 rounded-full border-4 border-white/60"
              />
              <div
                key={countdownNum}
                className="animate-countdown-pop relative flex h-36 w-36 items-center justify-center rounded-full bg-amber-400 text-slate-900 font-display text-7xl font-black shadow-2xl border-8 border-amber-200"
              >
                {countdownNum}
              </div>
            </div>
            <p className="text-indigo-200 font-semibold text-base sm:text-lg">
              {currentQuestion.type === "image_reveal"
                ? "Quan sát thật kỹ bức hình sắp hiện ra từ từ nhé!"
                : currentQuestion.type === "true_false"
                  ? "Câu hỏi nhanh Đúng hay Sai — sẵn sàng bấm!"
                  : "Đọc kỹ câu hỏi và chọn đáp án thật nhanh nhé!"}
            </p>
          </div>
        )}

        {/* ---------------- QUESTION PHASE ---------------- */}
        {room.phase === "question" && currentQuestion && (
          <div className="mx-auto w-full max-w-5xl space-y-5">
            {/* Consistent Top Action Row (button locked to top-right) */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="rounded-2xl bg-white/15 px-4 py-2 font-reading text-base sm:text-lg font-extrabold backdrop-blur-sm border border-white/10">
                  Câu {room.currentQuestionIndex + 1} /{" "}
                  {room.quiz.questions.length}
                </span>
                <CircularTimer
                  secondsLeft={timeLeftSec}
                  percent={timePercent}
                  urgent={isUrgent}
                />
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div
                  key={answeredCount}
                  className="animate-badge-bump rounded-2xl bg-white/15 px-4 py-2 text-sm sm:text-base font-bold backdrop-blur-sm border border-white/15"
                >
                  <span className="text-amber-300 text-xl font-black tabular-nums">
                    {answeredCount}
                  </span>{" "}
                  / {room.players.length} bạn đã trả lời
                </div>
                <button
                  type="button"
                  onClick={revealCurrentQuestion}
                  className="btn-3d shrink-0 inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-slate-100 px-5 py-3 text-sm font-extrabold text-slate-900 border-b-4 border-slate-300 cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                  <span>Hiện đáp án</span>
                  <kbd className="hidden sm:inline-block rounded-md bg-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-600">
                    Space
                  </kbd>
                </button>
              </div>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full transition-all duration-100 ${
                  timeLeftSec <= 5 ? "bg-rose-400" : "bg-amber-400"
                }`}
                style={{ width: `${timePercent}%` }}
              />
            </div>

            {/* Progressive Image Reveal Stage */}
            {currentQuestion.type === "image_reveal" &&
              currentQuestion.imageUrl && (
                <ProgressiveImageReveal
                  imageUrl={currentQuestion.imageUrl}
                  revealStyle={currentQuestion.revealStyle || "tiles"}
                  progress={elapsedProgress}
                  revealed={false}
                  seed={currentQuestion.id}
                />
              )}

            {/* Question Prompt Card — Crisp high-legibility Be Vietnam Pro */}
            <div className="rounded-3xl bg-white p-6 sm:p-9 text-center text-slate-900 shadow-2xl border-b-8 border-indigo-200 animate-pop-in">
              <h2 className="font-reading text-2xl sm:text-4xl font-bold leading-snug tracking-tight">
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* Answer Option Tiles — Crisp high-legibility Be Vietnam Pro with staggered wave */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQuestion.options.map((opt, idx) => {
                const style = getAnswerStyle(currentQuestion, idx);
                return (
                  <div
                    key={`${room.currentQuestionIndex}-${idx}`}
                    style={{ animationDelay: `${110 + idx * 85}ms` }}
                    className={`animate-card-enter flex items-center gap-4 rounded-2xl p-5 sm:p-6 text-white shadow-xl border-b-4 ${style.solidBg} ${style.border}`}
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-black/20 font-display text-2xl font-black">
                      {style.shape}
                    </span>
                    <span className="font-reading text-lg sm:text-2xl font-bold leading-snug">
                      {opt}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- REVEAL ANSWER PHASE ---------------- */}
        {room.phase === "reveal" && currentQuestion && (
          <div className="mx-auto w-full max-w-5xl space-y-5 animate-pop-in">
            {/* Fixed Top Header Row: Left text flex-1 min-w-0, Right CTA NEVER wraps left! */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Kết quả Câu {room.currentQuestionIndex + 1} /{" "}
                  {room.quiz.questions.length}
                </span>
                <h2 className="font-reading text-xl sm:text-3xl font-bold leading-snug mt-0.5">
                  {currentQuestion.prompt}
                </h2>
              </div>

              <button
                type="button"
                onClick={goToLeaderboard}
                className="btn-3d shrink-0 self-end sm:self-center inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 px-6 py-3.5 text-base font-extrabold text-slate-900 border-b-4 border-amber-600 shadow-xl cursor-pointer"
              >
                <Trophy className="h-5 w-5" />
                <span>
                  {room.currentQuestionIndex >= room.quiz.questions.length - 1
                    ? "Xem Bục Vinh Quang"
                    : "Xem Bảng Xếp Hạng"}
                </span>
                <kbd className="hidden sm:inline-block rounded-md bg-black/15 px-1.5 py-0.5 text-[11px] font-bold text-slate-900">
                  Space
                </kbd>
              </button>
            </div>

            {/* Uncovered Full Image + Bar Chart side-by-side when image_reveal */}
            <div
              className={
                currentQuestion.type === "image_reveal" &&
                currentQuestion.imageUrl
                  ? "grid grid-cols-1 lg:grid-cols-2 gap-5 items-center"
                  : ""
              }
            >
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

              <div className="rounded-3xl bg-white/10 backdrop-blur-md p-6 border border-white/15">
                <div
                  className={`grid gap-3 sm:gap-6 items-end h-44 pt-6 ${
                    currentQuestion.options.length === 2
                      ? "grid-cols-2 max-w-md mx-auto"
                      : "grid-cols-4"
                  }`}
                >
                  {currentQuestion.options.map((_, idx) => {
                    const style = getAnswerStyle(currentQuestion, idx);
                    const count = Object.values(room.currentAnswers).filter(
                      (a) => a.answerIndex === idx
                    ).length;
                    const maxCount = Math.max(
                      1,
                      ...currentQuestion.options.map(
                        (__, i) =>
                          Object.values(room.currentAnswers).filter(
                            (a) => a.answerIndex === i
                          ).length
                      )
                    );
                    const heightPct =
                      count === 0
                        ? 8
                        : Math.max(18, Math.round((count / maxCount) * 100));
                    const isCorrect = idx === currentQuestion.correctIndex;

                    return (
                      <div
                        key={idx}
                        className="flex flex-col items-center justify-end h-full gap-2"
                      >
                        <span className="font-display text-lg sm:text-2xl font-black flex items-center gap-1">
                          {isCorrect && (
                            <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                          )}
                          {count}
                        </span>
                        <div
                          className={`animate-bar-grow w-full max-w-[110px] rounded-t-2xl ${style.solidBg} ${
                            isCorrect
                              ? "ring-4 ring-emerald-300 shadow-lg"
                              : "opacity-55"
                          }`}
                          style={{
                            height: `${heightPct}%`,
                            animationDelay: `${idx * 90}ms`,
                          }}
                        />
                        <span className="font-reading text-sm sm:text-base font-bold">
                          {style.shape} {style.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQuestion.options.map((opt, idx) => {
                const style = getAnswerStyle(currentQuestion, idx);
                const isCorrect = idx === currentQuestion.correctIndex;
                return (
                  <div
                    key={idx}
                    className={`relative overflow-hidden flex items-center justify-between gap-3 rounded-2xl p-4 sm:p-5 text-white border-b-4 transition-all ${style.solidBg} ${style.border} ${
                      isCorrect
                        ? "ring-4 ring-white shadow-2xl scale-[1.01]"
                        : "opacity-45"
                    }`}
                  >
                    {isCorrect && (
                      <span
                        aria-hidden="true"
                        className="animate-winner-shine pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      />
                    )}
                    <div className="relative flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/20 font-display text-xl font-black">
                        {style.shape}
                      </span>
                      <span className="font-reading text-lg sm:text-xl font-bold leading-snug">
                        {opt}
                      </span>
                    </div>
                    {isCorrect && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shrink-0">
                        <CheckCircle2 className="h-4 w-4" />
                        ĐÚNG
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {currentQuestion.explanation && (
              <div className="rounded-2xl bg-amber-50 text-slate-900 px-6 py-4 border-2 border-amber-300 shadow-lg">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700 mb-1">
                  <Lightbulb className="h-4 w-4" />
                  Ghi nhớ Giáo Lý
                </p>
                <p className="font-reading text-base sm:text-lg font-semibold text-slate-800 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ---------------- LEADERBOARD PHASE (Consistent max-w-5xl + Top-Right Button!) ---------------- */}
        {room.phase === "leaderboard" && (
          <div className="mx-auto w-full max-w-5xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-pop-in">
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Sau câu {room.currentQuestionIndex + 1} /{" "}
                  {room.quiz.questions.length}
                </span>
                <h2 className="font-reading text-3xl sm:text-4xl font-extrabold flex items-center gap-2.5 mt-0.5">
                  <Trophy className="h-8 w-8 text-amber-300 shrink-0" />
                  Bảng Xếp Hạng Tạm Thời
                </h2>
              </div>

              <button
                type="button"
                onClick={goToNextQuestion}
                className="btn-3d shrink-0 self-end sm:self-center inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3.5 text-base font-extrabold text-white border-b-4 border-emerald-700 shadow-xl cursor-pointer"
              >
                <span>Câu Tiếp Theo</span>
                <SkipForward className="h-5 w-5" />
                <kbd className="hidden sm:inline-block rounded-md bg-black/20 px-1.5 py-0.5 text-[11px] font-bold text-emerald-100">
                  Space
                </kbd>
              </button>
            </div>

            <div className="mx-auto max-w-3xl">
              <AnimatedLeaderboard
                players={room.players}
                questionIndex={room.currentQuestionIndex}
                maxVisible={6}
                muted={muted}
              />
            </div>
          </div>
        )}

        {/* ---------------- FINISHED DRAMATIC PODIUM PHASE ---------------- */}
        {room.phase === "finished" && (
          <PodiumView
            players={room.players}
            totalQuestions={room.quiz.questions.length}
            quizTitle={room.quiz.title}
            muted={muted}
            advanceSignal={podiumAdvanceSignal}
            onPlayAgain={() => startHostingQuiz(room.quiz)}
            onChangeQuiz={closeRoom}
          />
        )}
      </div>
    </main>
  );
}
