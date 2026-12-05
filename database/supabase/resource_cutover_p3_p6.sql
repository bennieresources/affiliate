-- P3-P6 additive migration. Existing production authority is unchanged.
create table public.organic_native_runs (
 day date primary key, published text[] not null, completed_at timestamptz not null default now()
);
create table public.resource_business_shadow (
 collection_name text not null check(collection_name ~ '^[a-z][a-zA-Z0-9_]{0,99}$'),
 document_id text not null check(length(document_id) between 1 and 512 and position('/' in document_id)=0),
 source_digest text not null check(source_digest ~ '^[0-9a-f]{64}$'),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 captured_at timestamptz not null default now(),
 primary key(collection_name,document_id)
);
create table public.resource_admin_identity (
 user_id uuid primary key references auth.users(id) on delete cascade,
 firebase_uid text not null unique, verified_email text not null check(verified_email=lower(verified_email)),
 enabled boolean not null default false, mapped_at timestamptz not null default now()
);
create table public.resource_cutover_control (
 singleton boolean primary key default true check(singleton),
 phase text not null default 'shadow' check(phase in ('shadow','frozen','validated','native')),
 freeze_requested boolean not null default false,
 auth_mode text not null default 'firebase' check(auth_mode in ('firebase','supabase')),
 check(phase='shadow' or freeze_requested or phase='native')
);
insert into public.resource_cutover_control(singleton) values(true);
alter table public.organic_native_runs enable row level security;
alter table public.resource_business_shadow enable row level security;
alter table public.resource_admin_identity enable row level security;
alter table public.resource_cutover_control enable row level security;
revoke all on public.organic_native_runs,public.resource_business_shadow,public.resource_admin_identity,public.resource_cutover_control from public,anon,authenticated,service_role;
grant select,insert on public.organic_native_runs,public.resource_business_shadow to service_role;
grant select on public.resource_admin_identity,public.resource_cutover_control to service_role;

-- Daily cap and all revision/outbox writes commit together; never skip a conflicting row.
-- Caller supplies validated snapshots of the earliest due approved articles and their digests.
create function public.organic_publish_batch(p_day date,p_articles jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare cfg public.organic_settings%rowtype; item jsonb; a jsonb; k text; result text; ids text[]:='{}'; expected text[];
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('organic-native-publish',0));
 if not exists(select 1 from public.organic_native_control where singleton and authority='supabase' and native_writes_enabled) then return jsonb_build_object('state','disabled','published',ids); end if;
 if p_day is distinct from (now() at time zone 'UTC')::date then raise exception 'Invalid publication day'; end if;
 select * into cfg from public.organic_settings where singleton for update;
 if not found or not cfg.enabled then return jsonb_build_object('state','paused','published',ids); end if;
 if exists(select 1 from public.organic_native_runs where day=p_day) then return jsonb_build_object('state','daily_limit','published',ids); end if;
 if jsonb_typeof(p_articles) is distinct from 'array' or jsonb_array_length(p_articles)>cfg.max_per_day then raise exception 'Invalid batch'; end if;
 select coalesce(array_agg(slug order by publish_at,slug),'{}') into expected from (select slug,publish_at from public.organic_articles where status='approved' and publish_at<=now() order by publish_at,slug limit cfg.max_per_day) due;
 for item in select value from jsonb_array_elements(p_articles) loop
  a:=item->'article'; k:=a->>'slug';
  if k is null or k=any(ids) or a->>'status' is distinct from 'published' or (a->>'publishedAt')::timestamptz is null or (a->>'publishedAt')::timestamptz>now()+interval '1 minute' or (a->>'publishedAt')::timestamptz<now()-interval '5 minutes' then raise exception 'Invalid publication snapshot'; end if;
  if not exists(select 1 from public.organic_articles where slug=k and status='approved' and publish_at<=now() and revision=(a->>'revision')::int-1) then raise exception 'Publication conflict'; end if;
  result:=public.organic_native_write(a,(a->>'revision')::int-1,true,item->>'digest');
  if result is distinct from 'saved' then raise exception 'Publication conflict'; end if;
  ids:=array_append(ids,k);
 end loop;
 if ids is distinct from expected then raise exception 'Due inventory changed; retry'; end if;
 if cardinality(ids)>0 then insert into public.organic_native_runs(day,published) values(p_day,ids); end if;
 return jsonb_build_object('state',case when cardinality(ids)>0 then 'published' else 'nothing_due' end,'published',ids);
end $$;
create function public.organic_claim_index_jobs(p_limit integer default 4)
returns table(slug text,revision integer,attempts integer) language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.organic_native_control where singleton and authority='supabase' and native_writes_enabled) then return; end if;
 update public.organic_index_jobs j set status='obsolete',next_attempt_at='infinity' where j.status in ('pending','retry','sending') and j.next_attempt_at<=now() and not exists(select 1 from public.organic_articles a where a.slug=j.slug and a.revision=j.revision and a.status='published');
 return query with selected as (
 select j.slug,j.revision from public.organic_index_jobs j where j.status in ('pending','retry','sending') and j.next_attempt_at<=now() order by j.next_attempt_at,j.slug,j.revision limit greatest(1,least(4,p_limit)) for update skip locked
 ) update public.organic_index_jobs j set status='sending',attempts=j.attempts+1,next_attempt_at=now()+interval '10 minutes' from selected s where j.slug=s.slug and j.revision=s.revision returning j.slug,j.revision,j.attempts;
end $$;
create function public.organic_finish_index_job(p_slug text,p_revision integer,p_attempt integer,p_success boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.organic_native_control where singleton and authority='supabase' and native_writes_enabled) then return false; end if;
 update public.organic_index_jobs j set status=case when p_success then 'submitted' when p_attempt>=6 then 'needs_review' else 'retry' end,
 next_attempt_at=case when p_success or p_attempt>=6 then 'infinity'::timestamptz else now()+make_interval(secs=>least(86400,60*power(2,least(p_attempt,12)))::double precision) end
 where j.slug=p_slug and j.revision=p_revision and j.status='sending' and j.attempts=p_attempt;
 return found;
end $$;
-- Shadow import is immutable: a conflicting record is not overwritten.
create function public.resource_import_shadow(p_collection text,p_id text,p_digest text,p_payload jsonb)
returns text language plpgsql security invoker set search_path='' as $$
declare prior public.resource_business_shadow%rowtype;
begin
 if not exists(select 1 from public.resource_cutover_control where singleton and phase in ('shadow','frozen')) then return 'disabled'; end if;
 insert into public.resource_business_shadow(collection_name,document_id,source_digest,payload) values(p_collection,p_id,p_digest,p_payload) on conflict do nothing;
 if found then return 'copied'; end if;
 select * into prior from public.resource_business_shadow where collection_name=p_collection and document_id=p_id;
 if prior.source_digest=p_digest and prior.payload=p_payload then return 'verified'; end if;
 return 'conflict';
end $$;
revoke all on function public.organic_publish_batch(date,jsonb),public.organic_claim_index_jobs(integer),public.organic_finish_index_job(text,integer,integer,boolean),public.resource_import_shadow(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.organic_publish_batch(date,jsonb),public.organic_claim_index_jobs(integer),public.organic_finish_index_job(text,integer,integer,boolean),public.resource_import_shadow(text,text,text,jsonb) to service_role;
