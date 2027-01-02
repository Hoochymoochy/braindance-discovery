-- Catalog filters need vault video ids without exposing exclusive identity.
-- vault_weeks stays private (no public SELECT); this returns ids only.

create or replace function public.list_vault_video_ids()
returns setof text
language sql
stable
security definer
set search_path = public
as $$
  select video_id
  from public.vault_weeks
  where video_id is not null
    and length(trim(video_id)) > 0;
$$;

revoke all on function public.list_vault_video_ids() from public;
grant execute on function public.list_vault_video_ids() to anon, authenticated, service_role;
