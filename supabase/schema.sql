-- Nagpur Civic Reporter — Supabase Database & Storage Setup
-- Run this SQL in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New Query).

-- 1. Reports table
create table if not exists public.reports (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null default 'Anonymous',
  type text not null,
  area text not null,
  description text not null,
  severity smallint not null check (severity between 1 and 5),
  lat double precision not null,
  lng double precision not null,
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  photo_url text,
  after_photo_url text,
  resolution_note text,
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  upvotes_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_created_at on public.reports (created_at desc);
create index if not exists idx_reports_status on public.reports (status);
create index if not exists idx_reports_type on public.reports (type);

-- 2. Upvotes table ("I face this too" — 1 vote per user per report)
create table if not exists public.report_upvotes (
  report_id text not null references public.reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (report_id, user_id)
);

-- 3. Keep upvotes_count synchronized automatically
create or replace function public.sync_report_upvotes_count()
returns trigger
language plpgsql
security definer
as $$
begin
  if (tg_op = 'INSERT') then
    update public.reports
       set upvotes_count = upvotes_count + 1
     where id = new.report_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.reports
       set upvotes_count = greatest(0, upvotes_count - 1)
     where id = old.report_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_report_upvotes_count on public.report_upvotes;
create trigger trg_report_upvotes_count
after insert or delete on public.report_upvotes
for each row execute function public.sync_report_upvotes_count();

-- 4. Row Level Security (RLS)
alter table public.reports enable row level security;
alter table public.report_upvotes enable row level security;

-- Everyone can view public reports & upvotes
drop policy if exists "Public read reports" on public.reports;
create policy "Public read reports"
  on public.reports for select
  using (true);

drop policy if exists "Public read upvotes" on public.report_upvotes;
create policy "Public read upvotes"
  on public.report_upvotes for select
  using (true);

-- Signed-in users can create reports (linked to their auth.uid())
drop policy if exists "Authenticated insert reports" on public.reports;
create policy "Authenticated insert reports"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Signed-in users can update reports to resolve/reopen (with after-photo & note)
drop policy if exists "Authenticated resolve or update reports" on public.reports;
create policy "Authenticated resolve or update reports"
  on public.reports for update
  to authenticated
  using (true)
  with check (true);

-- Only the report author can delete their own report
drop policy if exists "Author delete own reports" on public.reports;
create policy "Author delete own reports"
  on public.reports for delete
  to authenticated
  using (auth.uid() = user_id);

-- Signed-in users can add/remove their own upvotes
drop policy if exists "Authenticated insert own upvote" on public.report_upvotes;
create policy "Authenticated insert own upvote"
  on public.report_upvotes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated delete own upvote" on public.report_upvotes;
create policy "Authenticated delete own upvote"
  on public.report_upvotes for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. Storage bucket for before/after issue photos
insert into storage.buckets (id, name, public)
values ('report-photos', 'report-photos', true)
on conflict (id) do nothing;

drop policy if exists "Public read report photos" on storage.objects;
create policy "Public read report photos"
  on storage.objects for select
  using (bucket_id = 'report-photos');

drop policy if exists "Authenticated upload report photos" on storage.objects;
create policy "Authenticated upload report photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'report-photos');
