
-- Native writer is intentionally disabled until an independently verified cutover.
create table public.organic_native_control (
 singleton boolean primary key default true check(singleton),
 authority text not null default 'firestore' check(authority in ('firestore','supabase')),
 native_writes_enabled boolean not null default false,
 check(authority='supabase' or not native_writes_enabled)
);
insert into public.organic_native_control(singleton) values(true);
alter table public.organic_native_control enable row level security;
revoke all on public.organic_native_control from public,anon,authenticated,service_role;
grant select on public.organic_native_control to service_role;

create function public.organic_native_write(p_article jsonb,p_expected integer,p_reviewed boolean,p_digest text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 k text:=p_article->>'slug'; n integer:=(p_article->>'revision')::integer;
 prior public.organic_articles%rowtype; old_snapshot jsonb; outcome text;
begin
 if not exists(select 1 from public.organic_native_control where singleton and authority='supabase' and native_writes_enabled) then return 'disabled'; end if;
 if k is null or k !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or p_expected is null or p_expected<0 or n is distinct from p_expected+1 then raise exception 'Invalid revision or slug'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(k,0));
 select * into prior from public.organic_articles where slug=k for update;
 if found then
  if prior.revision<>p_expected then return 'conflict'; end if;
  if prior.status='published' and (p_article->>'status'<>'published' or prior.published_at is distinct from (p_article->>'publishedAt')::timestamptz) then return 'conflict'; end if;
  if prior.long_form_required and not coalesce((p_article->>'longFormRequired')::boolean,false) then return 'conflict'; end if;
 else
  if p_expected<>0 or p_article->>'status'<>'draft' then return 'conflict'; end if;
 end if;
 if p_article->>'status' not in ('draft','approved','published') or (p_article->>'status'<>'draft' and p_reviewed is distinct from true) then return 'review_required'; end if;
 -- Existing mirror transaction enforces integrity of the previous snapshot and immutable revisions.
 outcome:=public.organic_mirror_article(p_article,p_digest);
 if outcome<>'copied' then return 'conflict'; end if;
 if p_article->>'status'='published' then
  insert into public.organic_index_jobs(slug,revision,status,attempts,next_attempt_at,payload)
  values(k,n,'pending',0,now(),jsonb_build_object('url','https://resources.bennietay.com/learn/'||k))
  on conflict do nothing;
 end if;
 return 'saved';
end $$;
revoke all on function public.organic_native_write(jsonb,integer,boolean,text) from public,anon,authenticated;
grant execute on function public.organic_native_write(jsonb,integer,boolean,text) to service_role;
