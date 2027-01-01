-- =====================================================================
-- TUGASIN! — Initial PostgreSQL Schema + Strict RLS
-- Jalankan di Supabase SQL Editor atau lewat supabase db push.
-- Semua tabel menggunakan isolasi user_id = auth.uid().
-- =====================================================================

create extension if not exists "pgcrypto";

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  school text not null default '',
  grade text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_own_select" on public.profiles for select using (auth.uid() = id);
create policy "profiles_own_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_own_update" on public.profiles for update using (auth.uid() = id);
create policy "profiles_own_delete" on public.profiles for delete using (auth.uid() = id);
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.handle_updated_at();

-- Helper macro style: semua entitas sinkronisasi lokal-first TUGASIN!
do $$
declare
  tbl text;
  tbls text[] := array[
    'subjects',
    'schedules',
    'tasks',
    'subtasks',
    'calendar_events',
    'reminders',
    'notifications',
    'study_sessions',
    'study_goals',
    'folders',
    'notes',
    'learning_materials',
    'attachments',
    'group_projects',
    'group_members',
    'group_tasks',
    'exam_schedules',
    'flashcards',
    'quizzes',
    'quiz_attempts',
    'achievements',
    'user_achievements',
    'productivity_records',
    'daily_activities',
    'daily_streak_summary',
    'streak_records',
    'streak_milestones',
    'streak_freezes',
    'xp_transactions',
    'ai_conversations',
    'ai_messages',
    'user_settings'
  ];
begin
  foreach tbl in array tbls loop
    execute format($f$
      create table if not exists public.%I (
        id text primary key,
        user_id uuid not null references auth.users(id) on delete cascade,
        data jsonb not null default '{}'::jsonb,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );
      create index if not exists %I on public.%I (user_id, updated_at desc);
      alter table public.%I enable row level security;
      drop policy if exists %I on public.%I;
      create policy %I on public.%I for all
        using (auth.uid() = user_id)
        with check (auth.uid() = user_id);
      drop trigger if exists %I on public.%I;
      create trigger %I before update on public.%I
        for each row execute function public.handle_updated_at();
    $f$,
      tbl,
      'idx_' || tbl || '_user_updated', tbl,
      tbl,
      tbl || '_owner_all', tbl,
      tbl || '_owner_all', tbl,
      'trg_' || tbl || '_updated', tbl,
      'trg_' || tbl || '_updated', tbl
    );
  end loop;
end $$;
