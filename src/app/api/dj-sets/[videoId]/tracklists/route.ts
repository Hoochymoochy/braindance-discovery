import { NextRequest, NextResponse } from "next/server";

import {
  classifyBackendError,
  fetchJsonFromBackendWithFallback,
} from "@/app/lib/backend/http";
import { routeError, routeLog } from "@/app/lib/routeLog";
import { isYoutubeVideoHidden } from "@/app/lib/youtube/hidden";

export const revalidate = 0;
export const runtime = "nodejs";

const LOG = "api/dj-sets/tracklists";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ videoId: string }> }
) {
  const { videoId: rawId } = await context.params;
  const videoId = rawId?.trim();
  if (!videoId) {
    return NextResponse.json(
      { error: "Missing video id", video_id: "", count: 0, items: [] },
      { status: 400 }
    );
  }

  routeLog(LOG, "GET tracklists", { videoId });
  try {
    try {
      if (await isYoutubeVideoHidden(videoId)) {
        return NextResponse.json(
          { video_id: videoId, count: 0, items: [] },
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }
    } catch {
      /* continue if the hide flag cannot be read */
    }
    const path = `/dj-sets/${encodeURIComponent(videoId)}/tracklists`;
    // Always hit the backend so hidden videos and re-ingests show up immediately.
    const revalidateSeconds = false;
    const { data, source } = await fetchJsonFromBackendWithFallback(
      path,
      25_000,
      LOG,
      { revalidateSeconds }
    );
    routeLog(LOG, "GET OK", { videoId, backendSource: source });
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const detail = classifyBackendError(error);
    routeError(LOG, `GET failed: ${detail}`, error);
    return NextResponse.json(
      {
        video_id: videoId,
        count: 0,
        items: [],
        error: detail,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
