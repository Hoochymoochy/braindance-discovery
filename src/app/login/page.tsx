"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Headphones, Library, Timer } from "lucide-react";
import { loginUser } from "@/app/lib/auth/login";
import { signUpUser } from "@/app/lib/auth/sign-up";
import { establishAuthCookie } from "@/app/lib/auth/establishAuthCookie";
import {
  signInWithOAuthProvider,
  type OAuthProvider,
} from "@/app/lib/auth/oauth";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "signup";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.82-.07-1.64-.23-2.43H12v4.6h6.46a5.52 5.52 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.55-5.17 3.55-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.97-1.07 7.96-2.93l-3.88-3c-1.08.74-2.47 1.16-4.08 1.16-3.14 0-5.8-2.12-6.75-4.97H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.25 14.26A7.2 7.2 0 0 1 4.87 12c0-.79.14-1.55.38-2.26V6.65H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.35l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.96 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.27 6.65l3.98 3.09C6.2 6.87 8.86 4.75 12 4.75Z"
      />
    </svg>
  );
}

const PROFILE_FEATURES: {
  title: string;
  body: string;
  icon: ReactNode;
}[] = [
  {
    title: "Crates",
    body: "Save sets into collections and revisit them anytime.",
    icon: <Library className="size-4" aria-hidden />,
  },
  {
    title: "Moments",
    body: "Save the tracks, timestamps, and moments that hit.",
    icon: <Timer className="size-4" aria-hidden />,
  },
  {
    title: "Listening profile",
    body: "See your listening habits and watch your taste take shape.",
    icon: <Headphones className="size-4" aria-hidden />,
  },
];

function AuthModeToggle({
  mode,
  onChange,
}: {
  mode: AuthMode;
  onChange: (mode: AuthMode) => void;
}) {
  return (
    <div
      className="grid w-full grid-cols-2 gap-1 rounded-full bg-zinc-900/[0.04] p-1 dark:bg-white/[0.06]"
      role="tablist"
      aria-label="Account mode"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "login"}
        onClick={() => onChange("login")}
        className={cn(
          "rounded-full px-3 py-2 text-sm font-medium transition-[background-color,color,box-shadow] duration-bends-fast ease-bends",
          mode === "login"
            ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950"
            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        )}
      >
        Log in
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "signup"}
        onClick={() => onChange("signup")}
        className={cn(
          "rounded-full px-3 py-2 text-sm font-medium transition-[background-color,color,box-shadow] duration-bends-fast ease-bends",
          mode === "signup"
            ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950"
            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        )}
      >
        Sign up
      </button>
    </div>
  );
}

function AuthStory({
  className,
  compact = false,
  toggle,
}: {
  className?: string;
  compact?: boolean;
  toggle: ReactNode;
}) {
  return (
    <aside className={cn("relative max-w-lg", className)}>
      <div
        className="pointer-events-none absolute -left-16 top-0 hidden h-56 w-56 rounded-full bg-[radial-gradient(circle,rgb(var(--brand-from-rgb)_/_0.18),transparent_70%)] blur-2xl lg:block dark:bg-[radial-gradient(circle,rgb(var(--brand-from-rgb)_/_0.22),transparent_70%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-10 bottom-8 hidden h-44 w-44 rounded-full bg-[radial-gradient(circle,rgb(var(--brand-via-rgb)_/_0.12),transparent_70%)] blur-2xl lg:block"
        aria-hidden
      />

      <div className="relative">
        {toggle}
        <h2
          className={cn(
            "mt-5 font-bold leading-[1.05] tracking-[-0.04em] text-zinc-900 dark:text-zinc-50",
            compact ? "text-[1.45rem]" : "text-[2.1rem] sm:text-4xl"
          )}
        >
          Your home for the music you keep coming back to.
        </h2>

        {compact ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {PROFILE_FEATURES.map((feature) => (
              <li
                key={feature.title}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900/[0.04] px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:bg-white/[0.06] dark:text-zinc-200"
              >
                <span className="text-brand-from">{feature.icon}</span>
                {feature.title}
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-8 space-y-0 divide-y divide-black/8 dark:divide-white/10">
            {PROFILE_FEATURES.map((feature) => (
              <li
                key={feature.title}
                className="flex gap-3.5 py-4 first:pt-1 last:pb-0"
              >
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-900/5 text-brand-from dark:bg-white/8 dark:text-brand-from">
                  {feature.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-100">
                    {feature.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {feature.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

function LoginForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(() => searchParams.get("error") ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider | null>(null);
  const busy = submitting || oauthProvider !== null;
  const previousMode = useRef(mode);

  useEffect(() => {
    if (previousMode.current === mode) return;
    previousMode.current = mode;
    setConfirmPassword("");
    setError("");
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    if (mode === "signup") {
      if (!confirmPassword) {
        setError("All fields are required");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const user = await loginUser(email, password);
        if (!user?.id) {
          setError("Login succeeded but user ID was not found.");
          return;
        }
      } else {
        const res = await signUpUser(email, password);
        if ("error" in res) {
          setError(res.error);
          return;
        }
      }

      await establishAuthCookie();
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    setError("");
    setOauthProvider(provider);
    try {
      await signInWithOAuthProvider(provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setOauthProvider(null);
    }
  };

  const fieldLabel =
    "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400";
  const fieldInput =
    "input-bends mt-0 h-11 rounded-xl px-3.5 transition-[border-color,box-shadow] duration-bends-fast ease-bends";

  return (
    <div className="w-full">
      <div className="space-y-2.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleOAuth("google")}
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-black/10 bg-white px-4 text-sm font-medium text-zinc-900 transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/12 dark:bg-white/8 dark:text-zinc-50 dark:hover:bg-white/12"
        >
          <GoogleMark />
          {oauthProvider === "google" ? "Continuing with Google…" : "Continue with Google"}
        </button>
      </div>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-black/8 dark:bg-white/10" />
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
          or
        </span>
        <span className="h-px flex-1 bg-black/8 dark:bg-white/10" />
      </div>

      {error ? (
        <p
          className="mb-4 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="auth-email" className={fieldLabel}>
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldInput}
            required
            disabled={busy}
          />
        </div>

        <div>
          <label htmlFor="auth-password" className={fieldLabel}>
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldInput}
            required
            disabled={busy}
          />
        </div>

        {mode === "signup" ? (
          <div>
            <label htmlFor="auth-confirm-password" className={fieldLabel}>
              Confirm password
            </label>
            <input
              id="auth-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={fieldInput}
              required
              disabled={busy}
            />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
        >
          {submitting
            ? mode === "login"
              ? "Logging in…"
              : "Creating account…"
            : mode === "login"
              ? "Log in"
              : "Sign up"}
        </button>
      </form>
    </div>
  );
}

function LoginFormFallback() {
  return (
    <div className="w-full">
      <div className="space-y-2.5">
        <div className="h-11 animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
      </div>
      <div className="my-5 h-px bg-black/5 dark:bg-white/10" />
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
        <div className="h-16 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
        <div className="h-11 animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
      </div>
    </div>
  );
}

function LoginExperience() {
  const searchParams = useSearchParams();
  const initialMode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<AuthMode>(initialMode);

  const switchMode = (next: AuthMode) => {
    setMode(next);
  };

  const toggle = <AuthModeToggle mode={mode} onChange={switchMode} />;

  return (
    <div className="flex min-h-0 flex-1 items-start overflow-y-auto text-zinc-900 dark:text-zinc-100 lg:items-center">
      <div className="mx-auto grid w-full max-w-md items-center px-4 py-6 lg:max-w-5xl lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-8">
        <div className="glass-bends rounded-2xl border border-black/6 p-6 dark:border-white/10 lg:contents lg:border-0 lg:bg-transparent lg:p-0">
          <AuthStory
            compact
            toggle={toggle}
            className="mb-6 w-full border-b border-black/8 pb-6 lg:hidden dark:border-white/10"
          />
          <div className="lg:order-2 lg:flex lg:justify-end">
            <div className="login-desktop-card w-full lg:max-w-md">
              <LoginForm mode={mode} />
            </div>
          </div>
          <AuthStory
            toggle={toggle}
            className="hidden w-full lg:order-1 lg:block lg:max-w-lg"
          />
        </div>
      </div>
    </div>
  );
}

function LoginPageFallback() {
  return (
    <div className="flex min-h-0 flex-1 items-start overflow-y-auto text-zinc-900 dark:text-zinc-100 lg:items-center">
      <div className="mx-auto grid w-full max-w-md items-center px-4 py-6 lg:max-w-5xl lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-8">
        <div className="glass-bends rounded-2xl border border-black/6 p-6 dark:border-white/10 lg:contents lg:border-0 lg:bg-transparent lg:p-0">
          <div className="mb-6 space-y-3 lg:hidden">
            <div className="h-7 animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
            <div className="h-16 animate-pulse rounded bg-black/5 dark:bg-white/10" />
          </div>
          <div className="lg:order-2 lg:flex lg:justify-end">
            <div className="login-desktop-card w-full lg:max-w-md">
              <LoginFormFallback />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginExperience />
    </Suspense>
  );
}
