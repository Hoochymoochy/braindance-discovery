import { supabase } from "@/app/lib/utils/supabaseClient";

/**
 * Video ids marked is_hidden on youtube_videos.
 * Used as a frontend backstop when the catalog API has not filtered yet.
 */
export async function listHiddenYoutubeVideoIds(): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("youtube_videos")
    .select("video_id")
    .eq("is_hidden", true);

  if (error) {
    throw new Error(error.message);
  }

  const ids = new Set<string>();
  for (const row of data ?? []) {
    const videoId = String((row as { video_id?: string }).video_id ?? "").trim();
    if (videoId) ids.add(videoId);
  }
  return ids;
}

export async function isYoutubeVideoHidden(videoId: string): Promise<boolean> {
  const id = videoId.trim();
  if (!id) return false;
  const { data, error } = await supabase
    .from("youtube_videos")
    .select("is_hidden")
    .eq("video_id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Boolean((data as { is_hidden?: boolean } | null)?.is_hidden);
}
