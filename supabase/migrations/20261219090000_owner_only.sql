revoke all on public.tb_published_questions from public,anon,authenticated;
drop policy if exists read_published_questions on public.tb_published_questions;
revoke all on public.tb_questions,public.tb_attempts from public,anon,authenticated;
grant select,insert,update on public.tb_questions,public.tb_attempts to authenticated;

create schema if not exists testbank_private;
revoke all on schema testbank_private from public,anon,authenticated;
create table testbank_private.owner (
 singleton boolean primary key default true check(singleton),
 user_id uuid unique not null references auth.users(id) on delete cascade,
 email text not null
);
revoke all on testbank_private.owner from public,anon,authenticated;
-- Provision the single confirmed owner separately via the SQL editor.
create function public.tb_is_owner() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from testbank_private.owner o join auth.users u on u.id=o.user_id
  where o.user_id=auth.uid() and lower(u.email)=o.email
    and u.email_confirmed_at is not null and u.deleted_at is null
    and (u.banned_until is null or u.banned_until<now())
 );
$$;
revoke all on function public.tb_is_owner() from public,anon;
grant execute on function public.tb_is_owner() to authenticated;
alter table public.tb_questions enable row level security;
alter policy own_questions on public.tb_questions to authenticated
using (user_id=(select auth.uid()) and (select public.tb_is_owner()))
with check (user_id=(select auth.uid()) and (select public.tb_is_owner()));
alter table public.tb_attempts enable row level security;
alter policy own_attempts on public.tb_attempts to authenticated
using (user_id=(select auth.uid()) and (select public.tb_is_owner()))
with check (user_id=(select auth.uid()) and (select public.tb_is_owner()));
