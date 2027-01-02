"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginUser } from "@/app/lib/auth/login";
import { signUpUser } from "@/app/lib/auth/sign-up";
import { establishAuthCookie } from "@/app/lib/auth/establishAuthCookie";
import {
  signInWithOAuthProvider,
  type OAuthProvider,
} from "@/app/lib/auth/oauth";
import { readAuthMode, type AuthMode } from "@/app/components/AuthModeToggle";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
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

const fieldClass =
  "input-bends h-12 rounded-xl px-4 transition-[border-color,box-shadow] duration-bends-fast ease-bends disabled:opacity-60";

const primaryButtonClass =
  "mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via";

const linkClass =
  "text-zinc-700 underline underline-offset-2 transition-colors hover:text-brand-via dark:text-zinc-200";

function LoginForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<"identifier" | "password">("identifier");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(() => searchParams.get("error") ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider | null>(null);
  const busy = submitting || oauthProvider !== null;
  const previousMode = useRef(mode);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (previousMode.current === mode) return;
    previousMode.current = mode;
    setStep("identifier");
    setPassword("");
    setConfirmPassword("");
    setError("");
  }, [mode]);

  useEffect(() => {
    if (step === "password") passwordRef.current?.focus();
  }, [step]);

  const heading =
    mode === "signup"
      ? step === "identifier"
        ? "Create an account"
        : "Choose a password"
      : "Welcome back";

  const goToPassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email to continue");
      return;
    }
    if (!trimmed.includes("@")) {
      setError("Enter a valid email address");
      return;
    }
    setEmail(trimmed);
    setStep("password");
  };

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

  return (
    <div className="flex w-full max-w-[24.5rem] flex-col items-center">
      <h1 className="text-center text-[1.75rem] font-bold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50 sm:text-[2rem]">
        {heading}
      </h1>

      {step === "identifier" ? (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleOAuth("google")}
            className="relative mt-8 inline-flex h-12 w-full items-center justify-center rounded-full border border-black/10 bg-white px-4 text-sm font-medium text-zinc-900 transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/12 dark:bg-white/8 dark:text-zinc-50 dark:hover:bg-white/12"
          >
            <span className="absolute left-4 inline-flex">
              <GoogleMark />
            </span>
            {oauthProvider === "google"
              ? "Continuing with Google…"
              : "Continue with Google"}
          </button>

          <p className="my-5 text-sm text-zinc-400">or</p>
        </>
      ) : (
        <div className="mt-8 w-full">
          <button
            type="button"
            onClick={() => {
              setStep("identifier");
              setPassword("");
              setConfirmPassword("");
              setError("");
            }}
            className="flex h-12 w-full items-center justify-between rounded-xl border border-black/10 bg-white/70 px-4 text-left text-sm text-zinc-900 transition-colors hover:border-brand-from/40 dark:border-white/12 dark:bg-white/8 dark:text-zinc-50"
          >
            <span className="truncate">{email}</span>
            <span className="ml-3 shrink-0 text-sm text-zinc-500 underline underline-offset-2 dark:text-zinc-300">
              Edit
            </span>
          </button>
        </div>
      )}

      {error ? (
        <p
          className="mb-3 w-full rounded-xl bg-red-500/10 px-3 py-2 text-center text-sm text-red-600 dark:text-red-300"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {step === "identifier" ? (
        <form onSubmit={goToPassword} className="w-full">
          <label htmlFor="auth-email" className="sr-only">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
            required
            disabled={busy}
          />
          <button
            type="submit"
            disabled={busy}
            className={primaryButtonClass}
          >
            Continue
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 w-full">
          <label htmlFor="auth-password" className="sr-only">
            Password
          </label>
          <input
            ref={passwordRef}
            id="auth-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
            required
            disabled={busy}
          />

          {mode === "signup" ? (
            <>
              <label htmlFor="auth-confirm-password" className="sr-only">
                Confirm password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`${fieldClass} mt-3`}
                required
                disabled={busy}
              />
            </>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className={primaryButtonClass}
          >
            {submitting
              ? mode === "login"
                ? "Continuing…"
                : "Creating account…"
              : "Continue"}
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        By continuing, you agree to our{" "}
        <Link href="/policy#terms" className={linkClass}>
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/policy#privacy" className={linkClass}>
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}

function LoginFormFallback() {
  return (
    <div className="flex w-full max-w-[24.5rem] flex-col items-center">
      <div className="h-8 w-48 animate-pulse rounded bg-black/5 dark:bg-white/10" />
      <div className="mt-8 h-12 w-full animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
      <div className="my-5 h-4 w-8 animate-pulse rounded bg-black/5 dark:bg-white/10" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
      <div className="mt-4 h-12 w-full animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
    </div>
  );
}

function LoginExperience() {
  const searchParams = useSearchParams();
  const mode = readAuthMode(searchParams.get("mode"));

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-5 py-4 text-zinc-900 dark:text-zinc-100 md:py-8">
      <div className="mx-auto flex w-full flex-1 flex-col items-center justify-center">
        <LoginForm mode={mode} />
      </div>
    </div>
  );
}

function LoginPageFallback() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-5 py-4 md:py-8">
      <div className="mx-auto flex w-full flex-1 flex-col items-center justify-center">
        <LoginFormFallback />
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
