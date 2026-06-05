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

-- Row-Level Security: ON, with owner-scoped policies so the database enforces
-- multi-tenant isolation even if an application query forgets to.
alter table public.profiles   enable row level security;
alter table public.notes      enable row level security;
alter table public.shares     enable row level security;
alter table public.api_tokens enable row level security;

create policy "profiles: self read" on public.profiles
  for select using (id = auth.uid());

create policy "notes: owner full access" on public.notes
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "notes: shared-with read" on public.notes
  for select using (
    exists (
      select 1 from public.shares s
      where s.note_id = public.notes.id and s.shared_with = auth.uid()
    )
  );

create policy "shares: owner manages" on public.shares
  for all using (
    exists (
      select 1 from public.notes n
      where n.id = note_id and n.owner_id = auth.uid()
    )
  );

create policy "api_tokens: owner full access" on public.api_tokens
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
