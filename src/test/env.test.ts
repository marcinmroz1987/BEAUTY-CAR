import { describe, expect, it } from "vitest";

import { getSupabasePublicEnv } from "@/lib/env";

describe("konfiguracja publiczna Supabase", () => {
  it("zwraca poprawny URL i klucz publishable", () => {
    expect(
      getSupabasePublicEnv({
        VITE_SUPABASE_URL: "https://example.supabase.co",
        VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_key_long_enough",
      }),
    ).toEqual({
      VITE_SUPABASE_URL: "https://example.supabase.co",
      VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_key_long_enough",
    });
  });

  it("odrzuca brakujące lub niepoprawne zmienne", () => {
    expect(() => getSupabasePublicEnv({})).toThrow(/Brak lub niepoprawna konfiguracja Supabase/);
    expect(() =>
      getSupabasePublicEnv({
        VITE_SUPABASE_URL: "not-a-url",
        VITE_SUPABASE_PUBLISHABLE_KEY: "short",
      }),
    ).toThrow(/Brak lub niepoprawna konfiguracja Supabase/);
  });
});
