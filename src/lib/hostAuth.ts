import { HostUser } from "@/types/game";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

const LOCAL_USERS_KEY = "glq_local_host_users_v1";
const LOCAL_SESSION_KEY = "glq_local_host_session_v1";

interface LocalStoredUser {
  id: string;
  email: string;
  displayName: string;
  password: string;
}

function loadLocalUsers(): LocalStoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalStoredUser[]) : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users: LocalStoredUser[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

function loadLocalSession(): HostUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? (JSON.parse(raw) as HostUser) : null;
  } catch {
    return null;
  }
}

function saveLocalSession(user: HostUser | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

function mapSupabaseUser(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): HostUser {
  const email = user.email || "";
  const metaName =
    typeof user.user_metadata?.display_name === "string"
      ? user.user_metadata.display_name
      : "";
  return {
    id: user.id,
    email,
    displayName: metaName || email.split("@")[0] || "Quản trò",
  };
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.";
  }
  if (lower.includes("email not confirmed")) {
    return "Tài khoản chưa xác nhận email. Vui lòng kiểm tra hộp thư (hoặc tắt 'Confirm email' trong Supabase Auth).";
  }
  if (lower.includes("user already registered")) {
    return "Email này đã được đăng ký trước đó. Hãy chuyển sang tab Đăng nhập.";
  }
  if (lower.includes("password should be at least")) {
    return "Mật khẩu cần có ít nhất 6 ký tự.";
  }
  if (lower.includes("rate limit")) {
    return "Bạn thao tác hơi nhanh, vui lòng đợi một lát rồi thử lại.";
  }
  return message;
}

export async function getCurrentHostUser(): Promise<HostUser | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data?.user) return null;
    return mapSupabaseUser(data.user);
  }
  return loadLocalSession();
}

export function onHostAuthChange(
  callback: (user: HostUser | null) => void
): () => void {
  const supabase = getSupabaseClient();
  if (!supabase) return () => {};

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      callback(mapSupabaseUser(session.user));
    } else {
      callback(null);
    }
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

export async function signInHost(
  email: string,
  password: string
): Promise<{ user?: HostUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { error: "Vui lòng nhập đầy đủ Email và Mật khẩu." };
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      return { error: translateAuthError(error.message) };
    }
    if (!data.user) {
      return { error: "Không thể đăng nhập lúc này." };
    }
    return { user: mapSupabaseUser(data.user) };
  }

  // Local fallback auth
  const users = loadLocalUsers();
  const found = users.find(
    (u) => u.email === cleanEmail && u.password === password
  );
  if (!found) {
    return { error: "Email hoặc mật khẩu chưa đúng (Chế độ Local)." };
  }
  const hostUser: HostUser = {
    id: found.id,
    email: found.email,
    displayName: found.displayName,
  };
  saveLocalSession(hostUser);
  return { user: hostUser };
}

export async function signUpHost(params: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ user?: HostUser; needsEmailConfirm?: boolean; error?: string }> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName = params.displayName.trim();

  if (!cleanName) {
    return { error: "Vui lòng nhập tên hiển thị của Quản trò." };
  }
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { error: "Vui lòng nhập địa chỉ Email hợp lệ." };
  }
  if (params.password.length < 6) {
    return { error: "Mật khẩu cần có ít nhất 6 ký tự." };
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: params.password,
      options: {
        data: { display_name: cleanName },
      },
    });
    if (error) {
      return { error: translateAuthError(error.message) };
    }
    if (data.user && !data.session) {
      return { needsEmailConfirm: true };
    }
    if (data.user) {
      return { user: mapSupabaseUser(data.user) };
    }
    return { error: "Không thể tạo tài khoản lúc này." };
  }

  // Local fallback signup
  const users = loadLocalUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { error: "Email này đã tồn tại trên máy. Hãy chuyển sang Đăng nhập." };
  }
  const created: LocalStoredUser = {
    id: `local-user-${Date.now()}`,
    email: cleanEmail,
    displayName: cleanName,
    password: params.password,
  };
  saveLocalUsers([...users, created]);
  const hostUser: HostUser = {
    id: created.id,
    email: created.email,
    displayName: created.displayName,
  };
  saveLocalSession(hostUser);
  return { user: hostUser };
}

export async function signOutHost(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    await supabase?.auth.signOut();
  }
  saveLocalSession(null);
}

export async function updateHostDisplayName(
  newDisplayName: string
): Promise<{ user?: HostUser; error?: string }> {
  const cleanName = newDisplayName.trim();
  if (!cleanName) {
    return { error: "Vui lòng nhập tên hiển thị mới." };
  }
  if (cleanName.length > 50) {
    return { error: "Tên hiển thị tối đa 50 ký tự." };
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.updateUser({
      data: { display_name: cleanName },
    });
    if (error) {
      return { error: translateAuthError(error.message) };
    }
    if (!data.user) {
      return { error: "Không thể cập nhật tên lúc này." };
    }
    return { user: mapSupabaseUser(data.user) };
  }

  // Local fallback
  const session = loadLocalSession();
  if (!session) {
    return { error: "Phiên đăng nhập đã hết hạn." };
  }
  const updatedSession: HostUser = { ...session, displayName: cleanName };
  saveLocalSession(updatedSession);
  const users = loadLocalUsers();
  saveLocalUsers(
    users.map((u) =>
      u.id === session.id ? { ...u, displayName: cleanName } : u
    )
  );
  return { user: updatedSession };
}

export async function updateHostPassword(
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 6) {
    return { ok: false, error: "Mật khẩu mới cần có ít nhất 6 ký tự." };
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    return { ok: true };
  }

  // Local fallback
  const session = loadLocalSession();
  if (!session) {
    return { ok: false, error: "Phiên đăng nhập đã hết hạn." };
  }
  const users = loadLocalUsers();
  saveLocalUsers(
    users.map((u) =>
      u.id === session.id ? { ...u, password: newPassword } : u
    )
  );
  return { ok: true };
}
