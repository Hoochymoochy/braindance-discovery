"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

export type AuthMode = "login" | "signup";

export function readAuthMode(mode: string | null): AuthMode {
  return mode === "signup" ? "signup" : "login";
}

function loginHref(mode: AuthMode, searchParams: URLSearchParams): string {
  const params = new URLSearchParams(searchParams.toString());
  if (mode === "signup") params.set("mode", "signup");
  else params.delete("mode");
  const query = params.toString();
  return query ? `/login?${query}` : "/login";
}

export function AuthModeToggle({ className }: { className?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = readAuthMode(searchParams.get("mode"));

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    router.replace(loginHref(next, new URLSearchParams(searchParams.toString())), {
      scroll: false,
    });
  };

  return (
    <div className={cn("search-shine relative w-full max-w-[13.75rem]", className)}>
      <span className="search-shine-ring" aria-hidden />
      <div
        className="relative z-[1] grid h-10 w-full grid-cols-2 gap-1 rounded-full border border-white/10 bg-black p-1"
        role="tablist"
        aria-label="Account mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => switchMode("login")}
          className={cn(
            "rounded-full px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-bends-fast ease-bends",
            mode === "login"
              ? "bg-zinc-100 text-zinc-950 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          )}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => switchMode("signup")}
          className={cn(
            "rounded-full px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-bends-fast ease-bends",
            mode === "signup"
              ? "bg-zinc-100 text-zinc-950 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          )}
        >
          Sign up
        </button>
      </div>
    </div>
  );
}

export function AuthModeToggleFallback({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "search-shine relative h-10 w-full max-w-[13.75rem]",
        className
      )}
      aria-hidden
    >
      <span className="search-shine-ring" />
      <div className="relative z-[1] h-10 w-full animate-pulse rounded-full border border-white/10 bg-black" />
    </div>
  );
}
