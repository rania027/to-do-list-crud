-- ============================================================================
-- Verdant Ledger — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this script in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create the todos table
create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  description text,
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  category text not null default 'Personal',
  due_date date,
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Helpful indexes for filtering & sorting
create index if not exists todos_created_at_idx on public.todos (created_at desc);
create index if not exists todos_due_date_idx on public.todos (due_date asc nulls last);
create index if not exists todos_is_completed_idx on public.todos (is_completed);

-- 3. Enable Row Level Security (RLS)
alter table public.todos enable row level security;

-- 4. RLS Policies for immediate public/anon usage
-- Note: For a multi-user authenticated app, add a user_id column
-- referencing auth.users(id) and restrict these policies with auth.uid() = user_id.

drop policy if exists "Allow public read access" on public.todos;
create policy "Allow public read access"
  on public.todos
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert access" on public.todos;
create policy "Allow public insert access"
  on public.todos
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update access" on public.todos;
create policy "Allow public update access"
  on public.todos
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public delete access" on public.todos;
create policy "Allow public delete access"
  on public.todos
  for delete
  to anon, authenticated
  using (true);
