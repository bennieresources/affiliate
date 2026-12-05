-- Private operator dispatch and encrypted settings shadow. No authority flags are changed.
create extension if not exists pg_net;
revoke all on schema net from public,anon,authenticated,service_role;
revoke all on all functions in schema net from public,anon,authenticated,service_role;
revoke all on all tables in schema net from public,anon,authenticated,service_role;
grant usage on schema net to postgres;
grant execute on all functions in schema net to postgres;
grant select on all tables in schema net to postgres;
create table public.resource_protected_shadow (
 collection_name text not null check(collection_name in ('admin_settings','commercial_growth','organic_config','affiliate_os','traffic_autopilot')),
 document_id text not null check(length(document_id) between 1 and 512 and position('/' in document_id)=0),
 source_digest text not null check(source_digest ~ '^[0-9a-f]{64}$'),
 envelope jsonb not null check(jsonb_typeof(envelope)='object' and envelope->>'version'='1' and envelope ? 'ciphertext' and envelope ? 'iv' and envelope ? 'tag'),
 captured_at timestamptz not null default now(),primary key(collection_name,document_id)
);
alter table public.resource_protected_shadow enable row level security;
revoke all on public.resource_protected_shadow from public,anon,authenticated,service_role;
grant select,insert on public.resource_protected_shadow to service_role;
create function public.resource_import_protected_shadow(p_collection text,p_id text,p_digest text,p_envelope jsonb) returns text
language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.resource_cutover_control where singleton and phase in ('shadow','frozen')) then return 'disabled'; end if;
 insert into public.resource_protected_shadow(collection_name,document_id,source_digest,envelope)
 values(p_collection,p_id,p_digest,p_envelope) on conflict do nothing;
 if found then return 'copied'; end if;
 if exists(select 1 from public.resource_protected_shadow where collection_name=p_collection and document_id=p_id and source_digest=p_digest) then return 'verified';end if;
 return 'conflict';
end $$;
create function public.resource_protected_shadow_count(p_collection text) returns bigint
language sql stable security invoker set search_path='' as $$
 select count(*) from public.resource_protected_shadow where collection_name=p_collection
$$;
revoke all on function public.resource_import_protected_shadow(text,text,text,jsonb),public.resource_protected_shadow_count(text) from public,anon,authenticated;
grant execute on function public.resource_import_protected_shadow(text,text,text,jsonb),public.resource_protected_shadow_count(text) to service_role;
create table public.resource_migration_jobs (
 id uuid primary key default gen_random_uuid(),
 task text not null check(task in ('inventory','copy','verify','counts','auth-inventory')),
 collection_name text, cursor text,
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 state text not null default 'pending' check(state in ('pending','claimed','complete','failed')),
 expires_at timestamptz not null, started_at timestamptz, finished_at timestamptz,
 result jsonb, request_id bigint,
 created_at timestamptz not null default now()
);
alter table public.resource_migration_jobs enable row level security;
revoke all on public.resource_migration_jobs from public,anon,authenticated,service_role;
grant select,update on public.resource_migration_jobs to service_role;
create function public.resource_claim_migration_job(p_hash text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare j public.resource_migration_jobs%rowtype;
begin
 if not exists(select 1 from public.resource_cutover_control where singleton and phase in ('shadow','frozen')) then return null; end if;
 update public.resource_migration_jobs set state='claimed',started_at=now()
 where token_hash=p_hash and state='pending' and expires_at>now() returning * into j;
 if not found then return null;end if;
 return jsonb_build_object('id',j.id,'task',j.task,'collection',j.collection_name,'cursor',j.cursor);
end $$;
create function public.resource_finish_migration_job(p_id uuid,p_hash text,p_ok boolean,p_result jsonb) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 update public.resource_migration_jobs set state=case when p_ok then 'complete' else 'failed' end,finished_at=now(),result=p_result
 where id=p_id and token_hash=p_hash and state='claimed';
 return found;
end $$;
revoke all on function public.resource_claim_migration_job(text),public.resource_finish_migration_job(uuid,text,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.resource_claim_migration_job(text),public.resource_finish_migration_job(uuid,text,boolean,jsonb) to service_role;
-- Only a database owner can authorize a request. The random capability is sent in a header,
-- never in URL, source code, result, or public client. It is invalid after atomic claim.
create function public.resource_dispatch_migration_job(p_task text,p_collection text default null,p_cursor text default null) returns uuid
language plpgsql security invoker set search_path='' as $$
declare secret text; j_id uuid; r_id bigint;
begin
 if current_user<>'postgres' then raise exception 'Database owner required';end if;
 if p_task not in ('inventory','copy','verify','counts','auth-inventory') then raise exception 'Invalid task';end if;
 if p_task in ('copy','verify','counts') and (p_collection is null or p_collection !~ '^[a-z][a-zA-Z0-9_]{0,99}$') then raise exception 'Invalid collection';end if;
 if p_cursor is not null and (length(p_cursor)>512 or position('/' in p_cursor)>0) then raise exception 'Invalid cursor';end if;
 if not exists(select 1 from public.resource_cutover_control where singleton and phase in ('shadow','frozen')) then raise exception 'Migration is disabled';end if;
 secret:=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.resource_migration_jobs(task,collection_name,cursor,token_hash,expires_at)
 values(p_task,p_collection,p_cursor,encode(extensions.digest(secret,'sha256'),'hex'),now()+interval '5 minutes') returning id into j_id;
 select net.http_post(url:='https://resources.bennietay.com/api/organic-db-operator-job',body:='{}'::jsonb,
 headers:=jsonb_build_object('Content-Type','application/json','Authorization','Migration '||secret),timeout_milliseconds:=110000) into r_id;
 update public.resource_migration_jobs set request_id=r_id where id=j_id;
 return j_id;
end $$;
revoke all on function public.resource_dispatch_migration_job(text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.resource_dispatch_migration_job(text,text,text) to postgres;
