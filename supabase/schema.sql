-- Supabase schema for YT Roblox → Hytopia
-- Apply in Supabase SQL editor.

create extension if not exists "uuid-ossp";

-- Jobs
create table if not exists public.analysis_jobs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  created_by uuid null,
  title text null,
  youtube_url text not null,
  youtube_video_id text not null,
  status text not null default 'queued',
  error text null,
  notes text null,
  tags text[] not null default '{}'::text[]
);

create index if not exists analysis_jobs_video_id_idx on public.analysis_jobs(youtube_video_id);
create index if not exists analysis_jobs_status_idx on public.analysis_jobs(status);

create table if not exists public.video_sources (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  job_id uuid not null references public.analysis_jobs(id) on delete cascade,
  platform text not null default 'youtube',
  channel_name text null,
  video_title text null,
  published_at timestamptz null,
  duration_seconds int null
);

create table if not exists public.transcripts (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  job_id uuid not null unique references public.analysis_jobs(id) on delete cascade,
  language text not null,
  transcript_text text not null,
  segments_json jsonb not null
);

create table if not exists public.analyses (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  job_id uuid not null unique references public.analysis_jobs(id) on delete cascade,
  model text not null,
  analysis_json jsonb not null,
  loop_primary text null,
  loop_secondary text[] not null default '{}'::text[],
  retention_mechanics text[] not null default '{}'::text[],
  monetization_json jsonb null,
  citations_json jsonb null
);

create table if not exists public.game_specs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  job_id uuid not null unique references public.analysis_jobs(id) on delete cascade,
  model text not null,
  spec_markdown text not null,
  spec_json jsonb not null,
  differentiators text[] not null default '{}'::text[],
  ip_safety_checklist_json jsonb null
);

create table if not exists public.prompt_packs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  job_id uuid not null references public.analysis_jobs(id) on delete cascade,
  phase text not null,
  title text not null,
  prompts_markdown text not null,
  prompts_json jsonb not null,
  unique(job_id, phase)
);

-- RLS (MVP: disabled by default; enable once auth is added)
alter table public.analysis_jobs enable row level security;
alter table public.video_sources enable row level security;
alter table public.transcripts enable row level security;
alter table public.analyses enable row level security;
alter table public.game_specs enable row level security;
alter table public.prompt_packs enable row level security;

-- Policy: allow public read by default (for shareable links). Tighten later.
create policy "public read analysis_jobs" on public.analysis_jobs for select using (true);
create policy "public read video_sources" on public.video_sources for select using (true);
create policy "public read transcripts" on public.transcripts for select using (true);
create policy "public read analyses" on public.analyses for select using (true);
create policy "public read game_specs" on public.game_specs for select using (true);
create policy "public read prompt_packs" on public.prompt_packs for select using (true);

-- Writes are blocked under RLS unless using service role on server.
