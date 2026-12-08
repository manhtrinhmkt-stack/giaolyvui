import { createClient } from "@supabase/supabase-js";
import { handleSchedule } from "@vercel/schedules";

export const dynamic = "force-dynamic";

/**
 * Private Vercel Schedule handler (runs every 3 days at 08:00 Asia/Ho_Chi_Minh).
 * Keeps the free-tier Supabase Postgres database awake (avoiding the 7-day auto-pause)
 * and cleans up abandoned rooms older than 24 hours.
 */
export const POST = handleSchedule(async (metadata) => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) {
    console.warn(
      `[keepalive] Skipped run ${metadata.executionId}: Supabase env vars missing.`
    );
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  // 1. Lightweight Postgres read query to register active database usage
  const { count, error: pingError } = await supabase
    .from("rooms")
    .select("pin", { count: "exact", head: true });

  if (pingError) {
    console.error(
      `[keepalive] Supabase ping failed on run ${metadata.executionId}:`,
      pingError.message
    );
    throw new Error(pingError.message);
  }

  // 2. Idempotent cleanup of stale rooms older than 24 hours
  const cutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { error: cleanupError } = await supabase
    .from("rooms")
    .delete()
    .lt("updated_at", cutoffIso);

  if (cleanupError) {
    console.warn(
      `[keepalive] Stale room cleanup warning:`,
      cleanupError.message
    );
  }

  console.log(
    `[keepalive] Run ${metadata.executionId} OK at ${metadata.scheduledAt.toISOString()} (rooms=${count ?? 0})`
  );
});
