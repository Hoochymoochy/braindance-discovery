import { supabase } from "@/app/lib/utils/supabaseClient";

/** Exchange the current Supabase access token for a fresh httpOnly app JWT cookie. */
export async function syncAuthCookie(
  accessToken?: string | null
): Promise<boolean> {
  let token = accessToken?.trim() || null;

  if (!token) {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error || !session?.access_token) return false;
    token = session.access_token;
  }

  const res = await fetch("/api/auth/token", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    let detail = `Auth token request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error?.trim()) detail = body.error.trim();
    } catch {
      /* keep status fallback */
    }
    throw new Error(detail);
  }

  return true;
}

/** Clear the app JWT cookie. */
export async function clearAuthCookie(): Promise<void> {
  await fetch("/api/auth/token", { method: "DELETE" });
}
