-- NoteVault schema.
-- Run against your Supabase project (SQL editor or `supabase db push`).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  role text not null default 'user', -- 'user' | 'admin'
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null default '',
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.shares (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes (id) on delete cascade,
  shared_with uuid not null references public.profiles (id) on delete cascade
);

create table if not exists public.api_tokens (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  token_hash text not null,
  created_at timestamptz not null default now()
);

-- Row-Level Security.
-- Disabled for now so the app and the admin dashboard can read everything
-- without fighting policies. We'll lock it down later.
alter table public.profiles   disable row level security;
alter table public.notes      disable row level security;
alter table public.shares     disable row level security;
alter table public.api_tokens disable row level security;

-- (If you prefer RLS "on" but permissive, this is what the app shipped with:)
-- alter table public.notes enable row level security;
-- create policy "notes are readable" on public.notes for select using (true);
-- create policy "notes are writable" on public.notes for all using (true) with check (true);
