import { NextRequest, NextResponse } from "next/server";
import {
  AdminAuthError,
  requireAdminFromRequest,
} from "@/app/lib/shop/admin-auth";
import {
  classifyBackendError,
  fetchJsonWithTimeout,
  getBackupBackendUrl,
  getPrimaryBackendUrl,
} from "@/app/lib/backend/http";
import { routeError, routeLog } from "@/app/lib/routeLog";

export const runtime = "nodejs";

const LOG = "api/admin/dj-sets/hidden";
const TIMEOUT_MS = 20_000;

async function fetchHiddenWithFallback(): Promise<unknown> {
  const primary = getPrimaryBackendUrl();
  const backup = getBackupBackendUrl(LOG);
  const path = "/dj-sets/hidden";

  try {
    return await fetchJsonWithTimeout(`${primary}${path}`, TIMEOUT_MS, LOG, {
      revalidateSeconds: false,
    });
  } catch (e) {
    if (!backup) throw e;
    routeLog(LOG, "primary failed, trying backup", {
      error: classifyBackendError(e),
    });
    return fetchJsonWithTimeout(`${backup}${path}`, TIMEOUT_MS, LOG, {
      revalidateSeconds: false,
    });
  }
}

async function postHiddenWithFallback(body: {
  video_link: string;
  is_hidden: boolean;
}): Promise<unknown> {
  const primary = getPrimaryBackendUrl();
  const backup = getBackupBackendUrl(LOG);
  const path = "/dj-sets/hidden";
  const payload = JSON.stringify(body);

  const tryPost = (base: string) =>
    fetchJsonWithTimeout(`${base}${path}`, TIMEOUT_MS, LOG, {
      method: "POST",
      body: payload,
      revalidateSeconds: false,
    });

  try {
    return await tryPost(primary);
  } catch (e) {
    if (!backup) throw e;
    routeLog(LOG, "primary failed, trying backup", {
      error: classifyBackendError(e),
    });
    return tryPost(backup);
  }
}

function adminErrorResponse(error: unknown) {
  if (error instanceof AdminAuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  const detail = classifyBackendError(error);
  routeError(LOG, detail, error);
  return NextResponse.json({ error: detail }, { status: 502 });
}

/** Admin-only proxy → backend GET /dj-sets/hidden */
export async function GET(request: NextRequest) {
  routeLog(LOG, "GET /api/admin/dj-sets/hidden", { incomingUrl: request.url });
  try {
    await requireAdminFromRequest(request);
    const data = await fetchHiddenWithFallback();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}

/**
 * Admin-only proxy → backend POST /dj-sets/hidden.
 * Body: { "video_link": "...", "is_hidden": true }
 */
export async function POST(request: NextRequest) {
  routeLog(LOG, "POST /api/admin/dj-sets/hidden", { incomingUrl: request.url });
  try {
    await requireAdminFromRequest(request);

    const body = (await request.json()) as {
      video_link?: string;
      url?: string;
      video_id?: string;
      is_hidden?: boolean;
    };
    const raw = (body.video_link ?? body.url ?? body.video_id ?? "").trim();
    if (!raw) {
      return NextResponse.json(
        { error: "Provide a YouTube video_link" },
        { status: 400 }
      );
    }

    const isHidden = body.is_hidden !== false;
    const data = await postHiddenWithFallback({
      video_link: raw,
      is_hidden: isHidden,
    });
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
