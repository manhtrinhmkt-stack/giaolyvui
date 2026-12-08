-- ============================================================
-- Giáo Lý Vui! — Supabase Database Schema (v2: Hỗ trợ tài khoản Quản trò)
-- Copy toàn bộ file này dán vào Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Bảng lưu bộ câu hỏi Giáo Lý riêng theo từng tài khoản Quản trò
create table if not exists public.quizzes (
  id text primary key,
  owner_id uuid references auth.users(id) on delete cascade,
  title text not null,
  subtitle text not null default '',
  category text not null default 'Giáo Lý Tự Soạn',
  badge_color text not null default 'bg-violet-100 text-violet-800 border-violet-300',
  icon text not null default '✏️',
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Bổ sung cột owner_id an toàn nếu bảng quizzes đã tồn tại từ bản cũ
alter table public.quizzes
  add column if not exists owner_id uuid references auth.users(id) on delete cascade;

create index if not exists quizzes_owner_id_idx on public.quizzes (owner_id, created_at desc);

-- 2. Bảng lưu trạng thái phòng chơi trực tiếp (để nhiều điện thoại tìm theo Mã 6 số)
create table if not exists public.rooms (
  pin text primary key,
  state jsonb not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rooms_updated_at_idx on public.rooms (updated_at desc);

-- 3. Bật Row Level Security (RLS)
alter table public.quizzes enable row level security;
alter table public.rooms enable row level security;

-- 4. Policy cho bảng quizzes: Mỗi tài khoản Quản trò chỉ xem/thêm/sửa/xóa bộ đề của riêng mình
drop policy if exists "Allow public read quizzes" on public.quizzes;
drop policy if exists "Allow public insert quizzes" on public.quizzes;
drop policy if exists "Allow public delete quizzes" on public.quizzes;
drop policy if exists "Owners can read own quizzes" on public.quizzes;
drop policy if exists "Owners can insert own quizzes" on public.quizzes;
drop policy if exists "Owners can update own quizzes" on public.quizzes;
drop policy if exists "Owners can delete own quizzes" on public.quizzes;

create policy "Owners can read own quizzes"
  on public.quizzes for select
  using (auth.uid() = owner_id);

create policy "Owners can insert own quizzes"
  on public.quizzes for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update own quizzes"
  on public.quizzes for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete own quizzes"
  on public.quizzes for delete
  using (auth.uid() = owner_id);

-- 5. Policy cho bảng rooms: Mở để người chơi nhập Mã 6 số vào phòng không cần tạo tài khoản
drop policy if exists "Allow public read rooms" on public.rooms;
create policy "Allow public read rooms"
  on public.rooms for select
  using (true);

drop policy if exists "Allow public insert rooms" on public.rooms;
create policy "Allow public insert rooms"
  on public.rooms for insert
  with check (true);

drop policy if exists "Allow public update rooms" on public.rooms;
create policy "Allow public update rooms"
  on public.rooms for update
  using (true)
  with check (true);

drop policy if exists "Allow public delete rooms" on public.rooms;
create policy "Allow public delete rooms"
  on public.rooms for delete
  using (true);
