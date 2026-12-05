
create table public.organic_draft_inbox (
 slug text primary key check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=100),
 payload jsonb not null check(jsonb_typeof(payload)='object' and payload->>'slug'=slug and coalesce(payload->>'status','draft')='draft'),
 state text not null default 'pending' check(state in ('pending','imported','conflict','rejected')),
 created_at timestamptz not null default now(),
 processed_at timestamptz,
 result text
);
create index organic_draft_inbox_pending_idx on public.organic_draft_inbox(created_at,slug) where state='pending';
create table public.organic_migration_pages (
 id text primary key,
 source_collection text not null,
 scanned integer not null check(scanned>=0),
 copied integer not null check(copied>=0),
 conflicts integer not null check(conflicts>=0),
 observed_bytes bigint not null check(observed_bytes>=0),
 finished_at timestamptz not null default now()
);
create table public.organic_article_revenue (
 day date not null,
 slug text not null references public.organic_articles(slug),
 currency text not null check(currency ~ '^[A-Z]{3}$'),
 paid_orders integer not null check(paid_orders>=0),
 gross_minor bigint not null check(gross_minor>=0),
 source text not null check(source='verified_campaign_tag'),
 updated_at timestamptz not null default now(),
 primary key(day,slug,currency)
);
alter table public.organic_draft_inbox enable row level security;
alter table public.organic_migration_pages enable row level security;
alter table public.organic_article_revenue enable row level security;
revoke all on public.organic_draft_inbox,public.organic_migration_pages,public.organic_article_revenue from public,anon,authenticated,service_role;
grant select,insert,update on public.organic_draft_inbox,public.organic_article_revenue to service_role;
grant select,insert on public.organic_migration_pages to service_role;
-- Only the server-side role can invoke this transactional shadow import.
-- Equal revision with unequal payload or missing provenance is a conflict, never an overwrite.
create function public.organic_mirror_article(p_article jsonb,p_digest text)
returns text language plpgsql security invoker set search_path='' as $$
declare k text:=p_article->>'slug'; n integer:=(p_article->>'revision')::integer;
 prior public.organic_articles%rowtype; old_snapshot jsonb; receipt public.organic_migration_receipts%rowtype;
begin
 if k is null or n is null or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then raise exception 'Invalid source identity'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(k,0));
 select * into prior from public.organic_articles where slug=k for update;
 if found then
  select * into receipt from public.organic_migration_receipts where source_collection='organic_articles' and source_id=k;
  if not found or receipt.target_revision is distinct from prior.revision then return 'conflict'; end if;
  select snapshot into old_snapshot from public.organic_article_revisions where slug=k and revision=prior.revision;
  if not found then return 'conflict'; end if;
  if not exists(select 1 from public.organic_article_content c where c.slug=k and c.body=old_snapshot->>'body' and c.sources=old_snapshot->'sources') then return 'conflict'; end if;
  if prior.title is distinct from old_snapshot->>'title' or prior.description is distinct from old_snapshot->>'description' or prior.keyword is distinct from old_snapshot->>'keyword' or prior.program is distinct from old_snapshot->>'program' or prior.status is distinct from old_snapshot->>'status' or prior.publish_at is distinct from (old_snapshot->>'publishAt')::timestamptz or prior.published_at is distinct from (old_snapshot->>'publishedAt')::timestamptz or prior.updated_at is distinct from (old_snapshot->>'updatedAt')::timestamptz or prior.cover_image is distinct from nullif(old_snapshot->>'coverImage','') or prior.long_form_required is distinct from coalesce((old_snapshot->>'longFormRequired')::boolean,false) then return 'conflict'; end if;
  if prior.revision>n then return 'conflict'; end if;
  if prior.revision=n then
   if receipt.source_digest=p_digest and old_snapshot=p_article then return 'verified'; else return 'conflict'; end if;
  end if;
 end if;
 insert into public.organic_articles(slug,title,description,keyword,program,status,publish_at,published_at,updated_at,revision,long_form_required,cover_image,legacy_metadata)
 values(k,p_article->>'title',p_article->>'description',p_article->>'keyword',p_article->>'program',p_article->>'status',(p_article->>'publishAt')::timestamptz,(p_article->>'publishedAt')::timestamptz,(p_article->>'updatedAt')::timestamptz,n,coalesce((p_article->>'longFormRequired')::boolean,false),nullif(p_article->>'coverImage',''),p_article - array['slug','title','description','keyword','program','status','publishAt','publishedAt','updatedAt','revision','longFormRequired','coverImage','body','sources'])
 on conflict(slug) do update set title=excluded.title,description=excluded.description,keyword=excluded.keyword,program=excluded.program,status=excluded.status,publish_at=excluded.publish_at,published_at=excluded.published_at,updated_at=excluded.updated_at,revision=excluded.revision,long_form_required=excluded.long_form_required,cover_image=excluded.cover_image,legacy_metadata=excluded.legacy_metadata;
 insert into public.organic_article_content(slug,body,sources) values(k,p_article->>'body',p_article->'sources') on conflict(slug) do update set body=excluded.body,sources=excluded.sources;
 insert into public.organic_article_revisions(slug,revision,snapshot) values(k,n,p_article);
 insert into public.organic_migration_receipts(source_collection,source_id,source_digest,target_revision)
 values('organic_articles',k,p_digest,n) on conflict(source_collection,source_id) do update set source_digest=excluded.source_digest,target_revision=excluded.target_revision,imported_at=now();
 return 'copied';
end $$;
revoke all on function public.organic_mirror_article(jsonb,text) from public,anon,authenticated;
grant execute on function public.organic_mirror_article(jsonb,text) to service_role;
