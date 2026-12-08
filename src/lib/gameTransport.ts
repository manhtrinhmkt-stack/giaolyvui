import { RealtimeChannel } from "@supabase/supabase-js";
import {
  ClientMessage,
  HostMessage,
  QuizQuestion,
  QuizSet,
  RoomState,
  TransportMessage,
} from "@/types/game";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Dual-mode real-time game transport & persistence layer:
 * - Online mode (Supabase Realtime Broadcast + Postgres tables `rooms` & `quizzes`)
 *   when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are configured.
 * - Local fallback mode (BroadcastChannel + localStorage) for instant 2-tab testing
 *   before Supabase keys are added.
 */

const ROOM_STORAGE_PREFIX = "glq_room_";
const CUSTOM_QUIZZES_PREFIX = "glq_custom_quizzes_v2_";

function customQuizKey(ownerId: string) {
  return `${CUSTOM_QUIZZES_PREFIX}${ownerId}`;
}

export type TransportMode = "supabase" | "local";
export type ChannelConnectionStatus = "connecting" | "connected" | "local" | "error";

export function getTransportMode(): TransportMode {
  return isSupabaseConfigured() ? "supabase" : "local";
}

function roomKey(pin: string) {
  return `${ROOM_STORAGE_PREFIX}${pin.trim()}`;
}

function channelName(pin: string) {
  return `glq_channel_${pin.trim()}`;
}

export function generatePin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ---------------------------------------------------------------------------
// Local cache helpers
// ---------------------------------------------------------------------------

function saveRoomLocal(state: RoomState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(roomKey(state.pin), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function loadRoomLocal(pin: string): RoomState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(roomKey(pin));
    if (!raw) return null;
    return JSON.parse(raw) as RoomState;
  } catch {
    return null;
  }
}

function deleteRoomLocal(pin: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(roomKey(pin));
  } catch {
    // Ignore
  }
}

export function loadCustomQuizzesLocal(ownerId: string): QuizSet[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(customQuizKey(ownerId));
    if (!raw) return [];
    return JSON.parse(raw) as QuizSet[];
  } catch {
    return [];
  }
}

function saveCustomQuizzesLocal(ownerId: string, quizzes: QuizSet[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(customQuizKey(ownerId), JSON.stringify(quizzes));
  } catch {
    // Ignore
  }
}

// ---------------------------------------------------------------------------
// Room State Persistence (Coalesced Postgres Upsert + Local Cache)
// ---------------------------------------------------------------------------

const pendingRoomWrites = new Map<string, RoomState>();
const inFlightRoomWrites = new Set<string>();

async function flushRoomWrite(pin: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || inFlightRoomWrites.has(pin)) return;

  inFlightRoomWrites.add(pin);
  try {
    while (pendingRoomWrites.has(pin)) {
      const nextState = pendingRoomWrites.get(pin)!;
      pendingRoomWrites.delete(pin);

      const { error } = await supabase.from("rooms").upsert(
        {
          pin: nextState.pin,
          state: nextState,
          status: nextState.phase === "finished" ? "finished" : "active",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "pin" }
      );

      if (error) {
        console.warn("[Supabase] Lỗi lưu phòng:", error.message);
      }
    }
  } finally {
    inFlightRoomWrites.delete(pin);
  }
}

export async function saveRoomState(
  state: RoomState
): Promise<{ ok: boolean; error?: string }> {
  saveRoomLocal(state);

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: true };

  pendingRoomWrites.set(state.pin, state);
  await flushRoomWrite(state.pin);
  return { ok: true };
}

export async function createRoomInStore(
  state: RoomState
): Promise<{ ok: boolean; error?: string }> {
  saveRoomLocal(state);

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: true };

  const { error } = await supabase.from("rooms").upsert(
    {
      pin: state.pin,
      state,
      status: "active",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "pin" }
  );

  if (error) {
    console.warn("[Supabase] Không thể tạo phòng trên DB:", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function fetchRoomState(pin: string): Promise<RoomState | null> {
  const cleanPin = pin.trim();
  if (!cleanPin) return null;

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("rooms")
      .select("state")
      .eq("pin", cleanPin)
      .maybeSingle();

    if (error) {
      console.warn("[Supabase] Lỗi tìm phòng:", error.message);
      return loadRoomLocal(cleanPin);
    }

    if (!data?.state) return null;
    const roomState = data.state as RoomState;
    saveRoomLocal(roomState);
    return roomState;
  }

  return loadRoomLocal(cleanPin);
}

export async function deleteRoomState(pin: string): Promise<void> {
  const cleanPin = pin.trim();
  pendingRoomWrites.delete(cleanPin);
  deleteRoomLocal(cleanPin);

  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase.from("rooms").delete().eq("pin", cleanPin);
  if (error) {
    console.warn("[Supabase] Lỗi xóa phòng:", error.message);
  }
}

// ---------------------------------------------------------------------------
// Custom Quiz Persistence (Supabase `quizzes` table + Local Cache)
// ---------------------------------------------------------------------------

interface SupabaseQuizRow {
  id: string;
  owner_id: string | null;
  title: string;
  subtitle: string | null;
  category: string | null;
  badge_color: string | null;
  icon: string | null;
  questions: QuizQuestion[];
}

export async function fetchCustomQuizzes(ownerId: string): Promise<{
  quizzes: QuizSet[];
  source: TransportMode;
  dbError?: string;
}> {
  if (!ownerId) {
    return { quizzes: [], source: getTransportMode() };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      quizzes: loadCustomQuizzesLocal(ownerId),
      source: "local",
    };
  }

  const { data, error } = await supabase
    .from("quizzes")
    .select(
      "id, owner_id, title, subtitle, category, badge_color, icon, questions"
    )
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      quizzes: loadCustomQuizzesLocal(ownerId),
      source: "supabase",
      dbError: error.message,
    };
  }

  const mapped: QuizSet[] = ((data || []) as SupabaseQuizRow[]).map((row) => ({
    id: row.id,
    ownerId: row.owner_id || ownerId,
    title: row.title,
    subtitle: row.subtitle || "Bộ câu hỏi Giáo Lý tự soạn",
    category: row.category || "Tự soạn",
    badgeColor:
      row.badge_color || "bg-violet-100 text-violet-800 border-violet-300",
    icon: row.icon || "✏️",
    questions: Array.isArray(row.questions) ? row.questions : [],
  }));

  saveCustomQuizzesLocal(ownerId, mapped);
  return { quizzes: mapped, source: "supabase" };
}

export async function createCustomQuiz(
  quiz: QuizSet,
  ownerId: string
): Promise<{ ok: boolean; error?: string }> {
  const withOwner: QuizSet = { ...quiz, ownerId };
  const existing = loadCustomQuizzesLocal(ownerId);
  saveCustomQuizzesLocal(ownerId, [
    withOwner,
    ...existing.filter((q) => q.id !== quiz.id),
  ]);

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: true };

  const { error } = await supabase.from("quizzes").insert({
    id: quiz.id,
    owner_id: ownerId,
    title: quiz.title,
    subtitle: quiz.subtitle,
    category: quiz.category,
    badge_color: quiz.badgeColor,
    icon: quiz.icon,
    questions: quiz.questions,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function updateCustomQuiz(
  quiz: QuizSet,
  ownerId: string
): Promise<{ ok: boolean; error?: string }> {
  const withOwner: QuizSet = { ...quiz, ownerId };
  const existing = loadCustomQuizzesLocal(ownerId);
  saveCustomQuizzesLocal(
    ownerId,
    existing.map((q) => (q.id === quiz.id ? withOwner : q))
  );

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: true };

  const { error } = await supabase
    .from("quizzes")
    .update({
      title: quiz.title,
      subtitle: quiz.subtitle,
      category: quiz.category,
      badge_color: quiz.badgeColor,
      icon: quiz.icon,
      questions: quiz.questions,
    })
    .eq("id", quiz.id)
    .eq("owner_id", ownerId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function removeCustomQuiz(
  quizId: string,
  ownerId: string
): Promise<{ ok: boolean; error?: string }> {
  const existing = loadCustomQuizzesLocal(ownerId);
  saveCustomQuizzesLocal(
    ownerId,
    existing.filter((q) => q.id !== quizId)
  );

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: true };

  const { error } = await supabase
    .from("quizzes")
    .delete()
    .eq("id", quizId)
    .eq("owner_id", ownerId);
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Realtime Messaging Channel (Supabase Realtime Broadcast OR Local BroadcastChannel)
// ---------------------------------------------------------------------------

export interface RoomChannelHandle {
  send: (msg: TransportMessage) => void;
  close: () => void;
}

export function createRoomChannel(
  pin: string,
  onMessage: (msg: TransportMessage) => void,
  onStatus?: (status: ChannelConnectionStatus) => void
): RoomChannelHandle {
  const cleanPin = pin.trim();
  const supabase = getSupabaseClient();

  // ---- ONLINE MODE: SUPABASE REALTIME ----
  if (supabase) {
    onStatus?.("connecting");
    let isSubscribed = false;
    let isClosed = false;
    const outboundQueue: TransportMessage[] = [];

    const sbChannel: RealtimeChannel = supabase.channel(
      `glq_room_${cleanPin}`,
      {
        config: {
          broadcast: { self: false, ack: false },
        },
      }
    );

    const transmit = (msg: TransportMessage) => {
      sbChannel
        .send({
          type: "broadcast",
          event: "game_msg",
          payload: msg,
        })
        .catch(() => {});
    };

    sbChannel
      .on("broadcast", { event: "game_msg" }, ({ payload }) => {
        if (payload && !isClosed) {
          onMessage(payload as TransportMessage);
        }
      })
      .subscribe((status) => {
        if (isClosed) return;
        if (status === "SUBSCRIBED") {
          isSubscribed = true;
          onStatus?.("connected");
          while (outboundQueue.length > 0) {
            const queued = outboundQueue.shift()!;
            transmit(queued);
          }
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          isSubscribed = false;
          onStatus?.("error");
        }
      });

    return {
      send(msg: TransportMessage) {
        if (isClosed) return;

        let outgoing = msg;
        if (msg.type === "STATE_UPDATE") {
          const stamped: RoomState = {
            ...msg.payload,
            hostSentAt: Date.now(),
          };
          outgoing = { type: "STATE_UPDATE", payload: stamped };
          void saveRoomState(stamped);
        } else if (msg.type === "ROOM_CLOSED") {
          void deleteRoomState(msg.payload.pin);
        }

        if (isSubscribed) {
          transmit(outgoing);
        } else {
          outboundQueue.push(outgoing);
        }
      },
      close() {
        isClosed = true;
        outboundQueue.length = 0;
        supabase.removeChannel(sbChannel).catch(() => {});
      },
    };
  }

  // ---- LOCAL FALLBACK MODE: BroadcastChannel + localStorage ----
  onStatus?.("local");

  const channel =
    typeof window !== "undefined" && "BroadcastChannel" in window
      ? new BroadcastChannel(channelName(cleanPin))
      : null;

  const handleBroadcast = (event: MessageEvent<TransportMessage>) => {
    if (event.data) {
      onMessage(event.data);
    }
  };

  if (channel) {
    channel.addEventListener("message", handleBroadcast);
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === roomKey(cleanPin) && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue) as RoomState;
        onMessage({ type: "STATE_UPDATE", payload: parsed });
      } catch {
        // Ignore invalid JSON
      }
    } else if (event.key === roomKey(cleanPin) && event.newValue === null) {
      onMessage({ type: "ROOM_CLOSED", payload: { pin: cleanPin } });
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return {
    send(msg: TransportMessage) {
      let outgoing = msg;
      if (msg.type === "STATE_UPDATE") {
        const stamped: RoomState = {
          ...msg.payload,
          hostSentAt: Date.now(),
        };
        outgoing = { type: "STATE_UPDATE", payload: stamped };
        saveRoomLocal(stamped);
      } else if (msg.type === "ROOM_CLOSED") {
        deleteRoomLocal(msg.payload.pin);
      }
      if (channel) {
        channel.postMessage(outgoing);
      }
    },
    close() {
      if (channel) {
        channel.removeEventListener("message", handleBroadcast);
        channel.close();
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorage);
      }
    },
  };
}

export function sendClientMessage(
  channel: RoomChannelHandle | null,
  msg: ClientMessage
) {
  channel?.send(msg);
}

export function sendHostMessage(
  channel: RoomChannelHandle | null,
  msg: HostMessage
) {
  channel?.send(msg);
}

/**
 * Calculates Kahoot-style score:
 * Base 500 + up to 500 speed bonus + up to 300 streak bonus.
 */
export function calculateScore(params: {
  isCorrect: boolean;
  submittedAt: number;
  questionStartedAt: number;
  timeLimitSec: number;
  previousStreak: number;
}): { points: number; newStreak: number } {
  if (!params.isCorrect) {
    return { points: 0, newStreak: 0 };
  }

  const totalMs = Math.max(params.timeLimitSec * 1000, 1000);
  const elapsedMs = Math.max(0, params.submittedAt - params.questionStartedAt);
  const remainingRatio = Math.max(0, Math.min(1, 1 - elapsedMs / totalMs));

  const basePoints = 500;
  const speedBonus = Math.round(500 * remainingRatio);
  const newStreak = params.previousStreak + 1;
  const streakBonus = newStreak >= 2 ? Math.min((newStreak - 1) * 100, 300) : 0;

  return {
    points: basePoints + speedBonus + streakBonus,
    newStreak,
  };
}
