-- Add bounded reconciliation and explicit, dual-verified administrator enrollment.
create function public.resource_shadow_count(p_collection text)
returns bigint language sql stable security invoker set search_path='' as $$
 select count(*) from public.resource_business_shadow where collection_name=p_collection
$$;
create function public.resource_shadow_verify(p_collection text,p_documents jsonb)
returns table(document_id text, state text) language plpgsql stable security invoker set search_path='' as $$
begin
 if jsonb_typeof(p_documents) is distinct from 'array' or jsonb_array_length(p_documents)>10 then raise exception 'Invalid reconciliation page'; end if;
 return query select item->>'id',case when b.document_id is null then 'missing' when b.source_digest=item->>'digest' and b.payload=item->'payload' then 'verified' else 'mismatch' end
 from jsonb_array_elements(p_documents) item left join public.resource_business_shadow b on b.collection_name=p_collection and b.document_id=item->>'id';
end $$;
create function public.resource_enroll_verified_admin(p_user uuid,p_firebase_uid text,p_email text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.resource_cutover_control where singleton and phase in ('shadow','frozen') and auth_mode='firebase') then return false; end if;
 if not exists(select 1 from auth.users where id=p_user and lower(email)=p_email and email_confirmed_at is not null) then return false; end if;
 insert into public.resource_admin_identity(user_id,firebase_uid,verified_email,enabled)
 values(p_user,p_firebase_uid,p_email,true) on conflict do nothing;
 return exists(select 1 from public.resource_admin_identity where user_id=p_user and firebase_uid=p_firebase_uid and verified_email=p_email and enabled);
end $$;
-- The service role is the only caller. Auth user lookup is restricted to this function.
-- service_role does not need direct auth.users privileges if database administrator verifies
-- identity through Auth server; grant only select on required columns to service role.
grant select (id,email,email_confirmed_at) on auth.users to service_role;
grant insert on public.resource_admin_identity to service_role;
revoke all on function public.resource_shadow_count(text),public.resource_shadow_verify(text,jsonb),public.resource_enroll_verified_admin(uuid,text,text) from public,anon,authenticated;
grant execute on function public.resource_shadow_count(text),public.resource_shadow_verify(text,jsonb),public.resource_enroll_verified_admin(uuid,text,text) to service_role;
