
create function public.organic_shadow_manifest(p_after text default '',p_limit integer default 20)
returns table(slug text,revision integer,source_digest text,consistent boolean)
language sql stable security invoker set search_path='' as $$
 select a.slug,a.revision,r.source_digest,
 coalesce(r.target_revision=a.revision
 and s.snapshot->>'slug'=a.slug
 and (s.snapshot->>'revision')::integer=a.revision
 and a.title=s.snapshot->>'title'
 and a.description=s.snapshot->>'description'
 and a.keyword=s.snapshot->>'keyword'
 and a.program=s.snapshot->>'program'
 and a.status=s.snapshot->>'status'
 and a.publish_at=(s.snapshot->>'publishAt')::timestamptz
 and a.published_at is not distinct from (s.snapshot->>'publishedAt')::timestamptz
 and a.updated_at=(s.snapshot->>'updatedAt')::timestamptz
 and a.cover_image is not distinct from nullif(s.snapshot->>'coverImage','')
 and a.long_form_required=coalesce((s.snapshot->>'longFormRequired')::boolean,false)
 and c.body=s.snapshot->>'body' and c.sources=s.snapshot->'sources'
 and a.legacy_metadata=(s.snapshot - array['slug','title','description','keyword','program','status','publishAt','publishedAt','updatedAt','revision','longFormRequired','coverImage','body','sources']),false)
 from public.organic_articles a
 left join public.organic_article_content c on c.slug=a.slug
 left join public.organic_article_revisions s on s.slug=a.slug and s.revision=a.revision
 left join public.organic_migration_receipts r on r.source_collection='organic_articles' and r.source_id=a.slug
 where a.slug collate "C" > coalesce(p_after,'') collate "C"
 order by a.slug collate "C" limit greatest(1,least(coalesce(p_limit,20),100))
$$;
revoke all on function public.organic_shadow_manifest(text,integer) from public,anon,authenticated;
grant execute on function public.organic_shadow_manifest(text,integer) to service_role;
create table public.organic_legacy_snapshots (
 source_collection text not null check(source_collection in ('organic_article_revisions','organic_runs','seo_index_jobs','organic_settings')),
 source_id text not null check(length(source_id) between 1 and 512),
 source_digest text not null check(source_digest ~ '^[0-9a-f]{64}$'),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object'),
 captured_at timestamptz not null default now(),
 primary key(source_collection,source_id,source_digest)
);
alter table public.organic_legacy_snapshots enable row level security;
revoke all on public.organic_legacy_snapshots from public,anon,authenticated,service_role;
grant select,insert on public.organic_legacy_snapshots to service_role;
create function public.organic_archive_snapshot(p_collection text,p_id text,p_digest text,p_snapshot jsonb)
returns text language plpgsql security invoker set search_path='' as $$
begin
 insert into public.organic_legacy_snapshots(source_collection,source_id,source_digest,snapshot)
 values(p_collection,p_id,p_digest,p_snapshot) on conflict do nothing;
 if exists(select 1 from public.organic_legacy_snapshots where source_collection=p_collection and source_id=p_id and source_digest=p_digest and snapshot=p_snapshot) then return 'verified'; end if;
 return 'conflict';
end $$;
revoke all on function public.organic_archive_snapshot(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.organic_archive_snapshot(text,text,text,jsonb) to service_role;
