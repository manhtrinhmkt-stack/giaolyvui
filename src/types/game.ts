export type RoomPhase =
  | "lobby"
  | "countdown"
  | "question"
  | "reveal"
  | "leaderboard"
  | "finished";

export type QuestionType = "multiple_choice" | "true_false" | "image_reveal";
export type ImageRevealStyle = "tiles" | "blur";

export interface QuizQuestion {
  id: string;
  type?: QuestionType; // default "multiple_choice"
  prompt: string;
  options: string[]; // 4 options for multiple_choice/image_reveal, 2 options ["Đúng", "Sai"] for true_false
  correctIndex: number;
  timeLimit: number; // seconds
  explanation: string;
  imageUrl?: string; // data URL or http(s) URL for image_reveal
  revealStyle?: ImageRevealStyle; // "tiles" (lật từng mảnh) | "blur" (rõ nét dần)
}

export interface QuizSet {
  id: string;
  ownerId?: string;
  title: string;
  subtitle: string;
  category: string;
  badgeColor: string;
  icon: string;
  questions: QuizQuestion[];
}

export interface HostUser {
  id: string;
  email: string;
  displayName: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  correctCount: number;
  lastPointsEarned: number;
  lastAnswerIndex: number | null;
  lastAnswerCorrect: boolean | null;
  joinedAt: number;
}

export interface RoomState {
  pin: string;
  quiz: QuizSet;
  phase: RoomPhase;
  currentQuestionIndex: number;
  phaseStartedAt: number; // epoch ms (host clock)
  questionEndsAt: number; // epoch ms (host clock)
  hostSentAt?: number; // epoch ms stamped when Host broadcasts, used to sync phone clocks
  players: Player[];
  // Map of playerId -> answerIndex for the CURRENT question
  currentAnswers: Record<string, { answerIndex: number; submittedAt: number }>;
  createdAt: number;
}

export type ClientMessage =
  | {
      type: "JOIN_REQUEST";
      payload: { playerId: string; name: string; avatar: string };
    }
  | {
      type: "SUBMIT_ANSWER";
      payload: {
        playerId: string;
        questionIndex: number;
        answerIndex: number;
        submittedAt: number;
      };
    }
  | {
      type: "REQUEST_SYNC";
      payload: { playerId: string };
    }
  | {
      type: "LEAVE_ROOM";
      payload: { playerId: string };
    };

export type HostMessage =
  | {
      type: "STATE_UPDATE";
      payload: RoomState;
    }
  | {
      type: "ROOM_CLOSED";
      payload: { pin: string };
    };

export type TransportMessage = ClientMessage | HostMessage;

export interface AvatarOption {
  emoji: string;
  label: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { emoji: "🕊️", label: "Bồ Câu" },
  { emoji: "🐑", label: "Chiên Con" },
  { emoji: "🌟", label: "Ngôi Sao" },
  { emoji: "👼", label: "Thiên Thần" },
  { emoji: "🦁", label: "Sư Tử" },
  { emoji: "🐝", label: "Ong Chăm" },
  { emoji: "🦋", label: "Bướm Xinh" },
  { emoji: "🐬", label: "Cá Heo" },
  { emoji: "🌻", label: "Hướng Dương" },
  { emoji: "🌈", label: "Cầu Vồng" },
  { emoji: "🦊", label: "Cáo Nhỏ" },
  { emoji: "🎸", label: "Đàn Vui" },
];

export const ANSWER_STYLES = [
  {
    label: "A",
    shape: "▲",
    name: "Đỏ",
    bg: "bg-rose-500 hover:bg-rose-400",
    solidBg: "bg-rose-500",
    border: "border-rose-700",
    ring: "ring-rose-300",
    lightBg: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    label: "B",
    shape: "◆",
    name: "Xanh dương",
    bg: "bg-sky-500 hover:bg-sky-400",
    solidBg: "bg-sky-500",
    border: "border-sky-700",
    ring: "ring-sky-300",
    lightBg: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    label: "C",
    shape: "●",
    name: "Vàng cam",
    bg: "bg-amber-400 hover:bg-amber-300",
    solidBg: "bg-amber-400",
    border: "border-amber-600",
    ring: "ring-amber-200",
    lightBg: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    label: "D",
    shape: "■",
    name: "Xanh lá",
    bg: "bg-emerald-500 hover:bg-emerald-400",
    solidBg: "bg-emerald-500",
    border: "border-emerald-700",
    ring: "ring-emerald-300",
    lightBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
] as const;

export const TRUE_FALSE_STYLES = [
  {
    label: "ĐÚNG",
    shape: "✓",
    name: "Đúng",
    bg: "bg-emerald-500 hover:bg-emerald-400",
    solidBg: "bg-emerald-500",
    border: "border-emerald-700",
    ring: "ring-emerald-300",
    lightBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    label: "SAI",
    shape: "✕",
    name: "Sai",
    bg: "bg-rose-500 hover:bg-rose-400",
    solidBg: "bg-rose-500",
    border: "border-rose-700",
    ring: "ring-rose-300",
    lightBg: "bg-rose-50 text-rose-700 border-rose-200",
  },
] as const;

export function getAnswerStyle(question: QuizQuestion, idx: number) {
  if (question.type === "true_false") {
    return TRUE_FALSE_STYLES[idx] ?? TRUE_FALSE_STYLES[0];
  }
  return ANSWER_STYLES[idx] ?? ANSWER_STYLES[0];
}
