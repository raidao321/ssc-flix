-- Private, per-account synchronization for the personal question bank.
create table public.tb_questions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 65536),
  updated_at timestamptz not null,
  primary key (user_id, id)
);
create table public.tb_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1048576),
  updated_at timestamptz not null,
  primary key (user_id, id)
);
alter table public.tb_questions enable row level security;
alter table public.tb_attempts enable row level security;
revoke all on public.tb_questions, public.tb_attempts from anon, authenticated;
grant select, insert, update, delete on public.tb_questions, public.tb_attempts to authenticated;
create policy own_questions on public.tb_questions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_attempts on public.tb_attempts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
