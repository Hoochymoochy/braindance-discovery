"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { establishAuthCookie } from "@/app/lib/auth/establishAuthCookie";
import {
  readOAuthCallbackError,
  waitForOAuthSession,
} from "@/app/lib/auth/oauth";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const finish = async () => {
      const oauthError = readOAuthCallbackError(
        window.location.search,
        window.location.hash
      );
      if (oauthError) {
        router.replace(`/login?error=${encodeURIComponent(oauthError)}`);
        return;
      }

      const session = await waitForOAuthSession();
      if (cancelled) return;

      if (!session) {
        router.replace(
          `/login?error=${encodeURIComponent("Sign-in did not complete. Try again.")}`
        );
        return;
      }

      try {
        await establishAuthCookie();
        if (!cancelled) router.replace("/profile");
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not finish signing in."
          );
        }
      }
    };

    void finish();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-8 text-zinc-900 dark:text-zinc-100">
      <div className="glass-bends w-full max-w-md rounded-2xl border border-black/6 p-6 text-center sm:p-8 dark:border-white/10">
        {error ? (
          <>
            <h1 className="text-xl font-bold tracking-[-0.03em]">
              Could not finish signing in
            </h1>
            <p
              className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
              role="alert"
            >
              {error}
            </p>
            <a
              href="/login"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white dark:bg-brand-from dark:text-zinc-950"
            >
              Back to login
            </a>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold tracking-[-0.03em]">
              Signing you in
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Finishing Google or Apple sign-in…
            </p>
          </>
        )}
      </div>
    </div>
  );
}
