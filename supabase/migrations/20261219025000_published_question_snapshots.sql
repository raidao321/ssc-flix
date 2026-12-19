-- Public snapshots contain exam material only. Private uploads and attempts stay separate.
create table public.tb_published_questions (
  id uuid primary key,
  exam text not null,
  year text not null,
  tier text not null,
  subject text not null,
  chapter text not null,
  date date not null,
  shift text not null,
  num integer not null,
  page integer not null,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  correct smallint not null check (correct between 0 and 3),
  explanation text not null default '',
  unique (exam, year, tier, subject, date, shift, num)
);

alter table public.tb_published_questions enable row level security;
revoke all on public.tb_published_questions from public, anon, authenticated;
grant select on public.tb_published_questions to anon, authenticated;
create policy read_published_questions on public.tb_published_questions
  for select to anon, authenticated using (true);
