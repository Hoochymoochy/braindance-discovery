-- Manual hide flag for catalog videos that slipped through (AI, spam, etc.).
-- Hidden rows stay in youtube_videos and can be restored by setting is_hidden = false.

alter table public.youtube_videos
  add column if not exists is_hidden boolean not null default false;

create index if not exists idx_youtube_videos_visible_fetched
  on public.youtube_videos (fetched_at desc)
  where is_hidden = false;
