-- 2027학년도 정시 배치상담 · 수능 성적표 제출 테이블 및 비공개 스토리지 버킷
-- Supabase SQL Editor에 그대로 복사해 실행하세요.

create extension if not exists pgcrypto;

create table if not exists public.jeongsi_2027_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  campus text not null check (campus in ('gisuk', 'daechi')),
  status text not null default 'submitted'
    check (status in ('submitted', 'verified', 'confirmed', 'completed', 'cancelled')),

  student_name text not null,
  phone text not null,
  phone_last4 text not null,

  scores jsonb not null,

  teacher text not null,
  consult_date text not null,
  consult_method text not null check (consult_method in ('대면', '비대면')),
  consult_time text not null,

  ga_choices jsonb not null default '[]'::jsonb,
  na_choices jsonb not null default '[]'::jsonb,
  da_choices jsonb not null default '[]'::jsonb,

  tendency1 text not null,
  tendency2 text not null,
  cross_apply text not null,

  program_name text not null,
  program_account text,
  program_account_purged_at timestamptz,
  memo text,

  score_file_path text not null,
  score_file_name text not null,
  score_file_mime text,

  privacy_agreed boolean not null default true,
  privacy_agreed_at timestamptz not null default now(),

  admin_note text
);

create index if not exists idx_jeongsi_2027_campus_created
  on public.jeongsi_2027_submissions (campus, created_at desc);

create index if not exists idx_jeongsi_2027_lookup
  on public.jeongsi_2027_submissions (student_name, phone_last4);

create index if not exists idx_jeongsi_2027_teacher
  on public.jeongsi_2027_submissions (teacher);

create index if not exists idx_jeongsi_2027_status
  on public.jeongsi_2027_submissions (status);

-- RLS 활성화 (공개 anon 접근 차단 — Next.js 서버의 service_role 키로만 접근)
alter table public.jeongsi_2027_submissions enable row level security;

-- updated_at 자동 갱신 트리거
create or replace function public.set_jeongsi_2027_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_jeongsi_2027_updated_at on public.jeongsi_2027_submissions;
create trigger trg_jeongsi_2027_updated_at
  before update on public.jeongsi_2027_submissions
  for each row execute function public.set_jeongsi_2027_updated_at();

-- 수능 성적표 원본 저장용 비공개(Private) 버킷
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'jeongsi-2027-scores',
  'jeongsi-2027-scores',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']
)
on conflict (id) do nothing;
