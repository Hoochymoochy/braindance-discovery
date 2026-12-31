import {
  oauthCallbackUrl,
  readOAuthCallbackError,
  signInWithOAuthProvider,
} from "@/app/lib/auth/oauth";

jest.mock("@/app/lib/utils/supabaseClient", () => ({
  supabase: {
    auth: {
      signInWithOAuth: jest.fn(),
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}));

import { supabase } from "@/app/lib/utils/supabaseClient";

describe("oauthCallbackUrl", () => {
  it("builds the callback path from the current origin", () => {
    expect(oauthCallbackUrl("http://localhost:3000")).toBe(
      "http://localhost:3000/auth/callback"
    );
    expect(oauthCallbackUrl("https://braindance.live/")).toBe(
      "https://braindance.live/auth/callback"
    );
  });
});

describe("readOAuthCallbackError", () => {
  it("reads an error description from the query string", () => {
    expect(
      readOAuthCallbackError("?error=access_denied&error_description=Nope", "")
    ).toBe("Nope");
  });

  it("reads an error description from the hash", () => {
    expect(
      readOAuthCallbackError("", "#error=access_denied&error_description=Cancelled")
    ).toBe("Cancelled");
  });

  it("returns null when there is no error", () => {
    expect(readOAuthCallbackError("?code=abc", "")).toBeNull();
  });
});

describe("signInWithOAuthProvider", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    (supabase.auth.signInWithOAuth as jest.Mock).mockReset();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ external: { google: true, apple: true } }),
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("starts Google sign-in with the app callback URL", async () => {
    (supabase.auth.signInWithOAuth as jest.Mock).mockResolvedValue({
      data: { provider: "google", url: "https://example.com" },
      error: null,
    });

    await signInWithOAuthProvider("google");

    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  });

  it("throws when Supabase returns an error", async () => {
    (supabase.auth.signInWithOAuth as jest.Mock).mockResolvedValue({
      data: { provider: "apple", url: null },
      error: { message: "Provider is not enabled" },
    });

    await expect(signInWithOAuthProvider("apple")).rejects.toThrow(
      "Provider is not enabled"
    );
  });

  it("throws a friendly error when the provider is disabled", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ external: { google: false, apple: false } }),
    }) as unknown as typeof fetch;

    await expect(signInWithOAuthProvider("google")).rejects.toThrow(
      "Google sign-in is not enabled yet"
    );
    expect(supabase.auth.signInWithOAuth).not.toHaveBeenCalled();
  });
});
