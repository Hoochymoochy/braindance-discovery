"use client";

import { ReactNode, Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import AuthSessionSync from "@/app/components/AuthSessionSync";
import {
  AuthModeToggle,
  AuthModeToggleFallback,
} from "@/app/components/AuthModeToggle";
import BraindanceBrandLink from "@/app/components/BraindanceBrandLink";
import ProfileNavLink from "@/app/components/ProfileNavLink";
import SignupNudge from "@/app/components/SignupNudge";
import {
  HomeSearchProvider,
  scrollToCurrentDjSets,
  useHomeSearch,
} from "@/app/components/dj-sets/HomeSearchContext";
import { SetsSearchField } from "@/app/components/dj-sets/SetsSearchField";
import { RandomSetButton } from "@/app/components/dj-sets/RandomSetButton";
import { useLockBodyScroll } from "@/app/lib/hooks/useLockBodyScroll";
import {
  homeHeaderChromeClass,
  useHomeHeaderSolid,
} from "@/app/lib/hooks/useHomeHeaderSolid";
import { cn } from "@/lib/utils";

function isProfilePath(pathname: string): boolean {
  return pathname === "/profile" || pathname.startsWith("/profile/");
}

/** Public stream watch page (`/stream/:id`), not photo-upload etc. */
function isStreamWatchPath(pathname: string): boolean {
  return /^\/stream\/[^/]+\/?$/.test(pathname);
}

function MobileHeader({
  isHome,
  isLogin,
  isStreamWatch,
}: {
  isHome: boolean;
  isLogin: boolean;
  isStreamWatch: boolean;
}) {
  const { query, setQuery } = useHomeSearch();
  const solid = useHomeHeaderSolid();

  return (
    <header
      className={cn(homeHeaderChromeClass(solid), "md:hidden")}
      role="banner"
      data-header-solid={solid ? "true" : "false"}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <BraindanceBrandLink variant="icon" className="size-11" />
        {isHome ? (
          <SetsSearchField
            value={query}
            onChange={setQuery}
            onClear={() => setQuery("")}
            onSubmit={scrollToCurrentDjSets}
            className="max-w-none flex-1"
          />
        ) : isStreamWatch ? (
          <div className="flex min-w-0 flex-1 justify-center">
            <RandomSetButton size="header" />
          </div>
        ) : isLogin ? (
          <div className="flex min-w-0 flex-1 justify-center">
            <Suspense fallback={<AuthModeToggleFallback />}>
              <AuthModeToggle />
            </Suspense>
          </div>
        ) : (
          <div className="min-w-0 flex-1" aria-hidden />
        )}
        <ProfileNavLink
          placement="mobile"
          variant="icon"
          className="size-11"
        />
      </div>
    </header>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isProfile = isProfilePath(pathname);
  const isHome = pathname === "/";
  const isAuthRoute = pathname === "/login" || pathname === "/auth/callback";
  const isLogin = pathname === "/login";
  const isStreamWatch = isStreamWatchPath(pathname);

  // Match header chrome breakpoint (`md` = 768px), not `lg`.
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Stream: lock page scroll on mobile; tracklist scrolls inside itself.
  useLockBodyScroll(
    (isStreamWatch || pathname === "/auth/callback") && isMobileViewport
  );

  return (
    <HomeSearchProvider>
      <AuthSessionSync />
      <Header />
      <MobileHeader
        isHome={isHome}
        isLogin={isLogin}
        isStreamWatch={isStreamWatch}
      />
      <main
        className={cn(
          isAuthRoute ? "flex h-svh flex-col overflow-hidden" : "min-h-svh",
          isHome
            ? "pt-0"
            : isStreamWatch
              ? "pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px))]"
              : isLogin
                ? "pt-0 md:pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px))]"
                : "pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px)+1.25rem)] md:pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px))]",
          isProfile || isStreamWatch
            ? "pb-[env(safe-area-inset-bottom,0px)]"
            : "pb-[env(safe-area-inset-bottom,0px)] md:pb-[calc(var(--nav-footer-h)+env(safe-area-inset-bottom,0px))]",
          isStreamWatch &&
            "max-md:overflow-x-hidden max-md:overscroll-none"
        )}
      >
        {children}
      </main>
      {isProfile || isStreamWatch ? null : <Footer />}
      <SignupNudge />
    </HomeSearchProvider>
  );
}
