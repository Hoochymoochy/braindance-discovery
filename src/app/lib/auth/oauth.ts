import { supabase } from "@/app/lib/utils/supabaseClient";
import type { Session } from "@supabase/supabase-js";

export const OAUTH_PROVIDERS = ["google", "apple"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export function oauthCallbackUrl(
  origin = typeof window !== "undefined" ? window.location.origin : ""
): string {
  return `${origin.replace(/\/+$/, "")}/auth/callback`;
}

const PROVIDER_LABEL: Record<OAuthProvider, string> = {
  google: "Google",
  apple: "Apple",
};

async function assertOAuthProviderEnabled(provider: OAuthProvider): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase env vars are not configured");
  }

  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    });
    if (!res.ok) return;

    const settings = (await res.json()) as {
      external?: Partial<Record<OAuthProvider, boolean>>;
    };
    if (settings.external?.[provider] === false) {
      throw new Error(
        `${PROVIDER_LABEL[provider]} sign-in is not enabled yet. Use email and password for now.`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes("not enabled yet")) {
      throw err;
    }
  }
}

/** Start Google or Apple sign-in. The browser leaves this page on success. */
export async function signInWithOAuthProvider(
  provider: OAuthProvider
): Promise<void> {
  await assertOAuthProviderEnabled(provider);

  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: oauthCallbackUrl(),
    },
  });

  if (error) throw new Error(error.message);
}

/** Read OAuth error text from query or hash (implicit + PKCE redirects). */
export function readOAuthCallbackError(search: string, hash: string): string | null {
  const query = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search
  );
  const fragment = new URLSearchParams(
    hash.startsWith("#") ? hash.slice(1) : hash
  );
  const description =
    query.get("error_description") ||
    fragment.get("error_description") ||
    query.get("error") ||
    fragment.get("error");

  const trimmed = description?.trim();
  return trimmed ? trimmed : null;
}

/**
 * Wait until the Supabase client picks up the OAuth session from the URL.
 * This app uses the browser client (implicit flow + localStorage).
 */
export async function waitForOAuthSession(
  timeoutMs = 10000
): Promise<Session | null> {
  let unsubscribe = () => {};
  let settle: (session: Session | null) => void = () => {};

  const sessionFromAuth = new Promise<Session | null>((resolve) => {
    let settled = false;
    const timeoutId = setTimeout(() => settle(null), timeoutMs);

    settle = (session) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      unsubscribe();
      resolve(session);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) settle(session);
    });
    unsubscribe = () => subscription.unsubscribe();
  });

  const existing = await supabase.auth.getSession();
  if (existing.data.session) {
    settle(existing.data.session);
    return existing.data.session;
  }

  return sessionFromAuth;
}
