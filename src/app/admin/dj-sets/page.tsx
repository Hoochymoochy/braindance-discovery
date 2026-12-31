"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { adminFetch } from "@/app/lib/shop/admin-client";

type AddResult = {
  video?: {
    video_id?: string;
    title?: string;
    channel?: string;
  };
  stored_total?: number;
  youtube_tracklists_upserted?: number;
  error?: string;
};

type HiddenVideo = {
  video_id: string;
  title?: string | null;
  channel?: string | null;
  thumbnail?: string | null;
};

function AddDjSetForm() {
  const searchParams = useSearchParams();
  const [videoLink, setVideoLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AddResult | null>(null);

  useEffect(() => {
    const fromQuery =
      searchParams.get("video_link") ??
      searchParams.get("url") ??
      searchParams.get("v") ??
      "";
    if (fromQuery.trim()) setVideoLink(fromQuery.trim());
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const link = videoLink.trim();
    if (!link) {
      setError("Paste a YouTube link or video id.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminFetch("/api/admin/dj-sets/add", {
        method: "POST",
        body: JSON.stringify({ video_link: link }),
      });
      const text = await res.text();
      let data: AddResult & { error?: string } = {};
      try {
        data = text ? (JSON.parse(text) as AddResult & { error?: string }) : {};
      } catch {
        setError(
          `Add failed (${res.status}): server returned a non-JSON response. Try again, or check BACKEND_URL.`
        );
        return;
      }
      if (!res.ok) {
        setError(data.error || `Add failed (${res.status})`);
        return;
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const videoId = result?.video?.video_id;

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Add DJ set
      </h2>
      <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
        Paste a YouTube watch URL, youtu.be link, Shorts link, or raw video id.
        This runs the same ingest as the backend{" "}
        <code className="text-xs">POST /dj-sets/add</code>.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="dj-set-link"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500"
          >
            YouTube link
          </label>
          <input
            id="dj-set-link"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://www.youtube.com/watch?v=…"
            value={videoLink}
            onChange={(e) => setVideoLink(e.target.value)}
            className="input-bends h-11 rounded-xl px-3.5"
            required
          />
        </div>

        {error ? (
          <p
            className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
        >
          {submitting ? "Adding set…" : "Add to catalog"}
        </button>
      </form>

      {result && videoId ? (
        <div className="mt-8 rounded-2xl border border-black/8 p-4 dark:border-white/10">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Added
          </p>
          <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
            {result.video?.title || videoId}
          </p>
          {result.video?.channel ? (
            <p className="mt-0.5 text-xs text-zinc-500">{result.video.channel}</p>
          ) : null}
          <p className="mt-3 text-xs text-zinc-500">
            Tracklists upserted: {result.youtube_tracklists_upserted ?? 0}
          </p>
          <Link
            href={`/stream/${videoId}`}
            className="mt-4 inline-flex text-sm font-medium text-brand-via hover:underline"
          >
            Open stream →
          </Link>
        </div>
      ) : null}
    </div>
  );
}

async function parseAdminJson<T>(res: Response): Promise<T & { error?: string }> {
  const text = await res.text();
  if (!text) return {} as T & { error?: string };
  try {
    return JSON.parse(text) as T & { error?: string };
  } catch {
    throw new Error(
      `Server returned a non-JSON response (${res.status}). Try again, or check BACKEND_URL.`
    );
  }
}

function HideDjSetPanel() {
  const [videoLink, setVideoLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [hidden, setHidden] = useState<HiddenVideo[]>([]);
  const [loadingHidden, setLoadingHidden] = useState(true);

  const loadHidden = useCallback(async () => {
    setLoadingHidden(true);
    try {
      const res = await adminFetch("/api/admin/dj-sets/hidden");
      const data = await parseAdminJson<{ items?: HiddenVideo[] }>(res);
      if (!res.ok) {
        throw new Error(data.error || `Could not load hidden sets (${res.status})`);
      }
      setHidden(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load hidden sets");
    } finally {
      setLoadingHidden(false);
    }
  }, []);

  useEffect(() => {
    void loadHidden();
  }, [loadHidden]);

  const setHiddenFlag = async (link: string, isHidden: boolean) => {
    const res = await adminFetch("/api/admin/dj-sets/hidden", {
      method: "POST",
      body: JSON.stringify({ video_link: link, is_hidden: isHidden }),
    });
    const data = await parseAdminJson<{
      video?: HiddenVideo;
      error?: string;
    }>(res);
    if (!res.ok) {
      throw new Error(
        data.error ||
          `${isHidden ? "Hide" : "Restore"} failed (${res.status})`
      );
    }
    return data;
  };

  const handleHide = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const link = videoLink.trim();
    if (!link) {
      setError("Paste a YouTube link or video id.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await setHiddenFlag(link, true);
      const title = data.video?.title || data.video?.video_id || link;
      setMessage(`Hidden: ${title}`);
      setVideoLink("");
      await loadHidden();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestore = async (videoId: string) => {
    setError("");
    setMessage("");
    setRestoringId(videoId);
    try {
      const data = await setHiddenFlag(videoId, false);
      const title = data.video?.title || videoId;
      setMessage(`Restored: ${title}`);
      await loadHidden();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="mx-auto mt-14 max-w-xl border-t border-zinc-200 pt-10 dark:border-zinc-800">
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Hide DJ set
      </h2>
      <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
        Sets <code className="text-xs">is_hidden</code> to true so the video
        stays in the database and drops off the public catalog. Use this for AI
        uploads or anything else that slipped through.
      </p>

      <form onSubmit={handleHide} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="hide-dj-set-link"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500"
          >
            YouTube link or video id
          </label>
          <input
            id="hide-dj-set-link"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://www.youtube.com/watch?v=… or /stream/…"
            value={videoLink}
            onChange={(e) => setVideoLink(e.target.value)}
            className="input-bends h-11 rounded-xl px-3.5"
            required
          />
        </div>

        {error ? (
          <p
            className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {message ? (
          <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-medium text-zinc-900 transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:text-zinc-50 dark:hover:bg-white/5"
        >
          {submitting ? "Hiding set…" : "Hide from catalog"}
        </button>
      </form>

      <div className="mt-10">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Hidden sets
        </h3>
        {loadingHidden ? (
          <p className="mt-3 text-sm text-zinc-500">Loading…</p>
        ) : hidden.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">No hidden sets.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {hidden.map((video) => (
              <li
                key={video.video_id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-black/8 p-3 dark:border-white/10"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {video.title || video.video_id}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {video.channel || video.video_id}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={restoringId === video.video_id}
                  onClick={() => void handleRestore(video.video_id)}
                  className="shrink-0 text-sm font-medium text-brand-via hover:underline disabled:opacity-60"
                >
                  {restoringId === video.video_id ? "Restoring…" : "Restore"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function AdminDjSetsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-zinc-500">Loading…</p>}
    >
      <AddDjSetForm />
      <HideDjSetPanel />
    </Suspense>
  );
}
