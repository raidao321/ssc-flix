-- Return one ordered snapshot, independent of the REST row limit.
-- Both reads use the caller's permissions and existing owner policies.
create function public.tb_question_catalog()
returns json language sql stable security invoker set search_path = '' as $$
 select coalesce(json_agg(json_build_array(
   id, updated_at, data ? 'paperImages',
   data - array['id','updated_at','paperImages']::text[]
 ) order by id), '[]'::json)
 from public.tb_questions where user_id = (select auth.uid());
$$;

create function public.tb_question_diagrams(ids uuid[])
returns json language sql stable security invoker set search_path = '' as $$
 select coalesce(json_object_agg(id, data->'paperImages'), '{}'::json)
 from public.tb_questions
 where user_id = (select auth.uid()) and id = any(ids) and data ? 'paperImages';
$$;

revoke all on function public.tb_question_catalog(), public.tb_question_diagrams(uuid[]) from public, anon;
grant execute on function public.tb_question_catalog(), public.tb_question_diagrams(uuid[]) to authenticated;
