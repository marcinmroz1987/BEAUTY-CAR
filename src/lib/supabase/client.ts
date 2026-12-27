import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../supabase/database.types";
import { getSupabasePublicEnv } from "../env";

let browserClient: SupabaseClient<Database> | undefined;

/** Create one browser client per page runtime. Server-only keys must never be used here. */
export function getSupabaseBrowserClient(): SupabaseClient<Database> {
  if (typeof window === "undefined") {
    throw new Error("Klient przeglądarkowy Supabase nie może być używany po stronie serwera.");
  }

  if (!browserClient) {
    const { VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY } = getSupabasePublicEnv();
    browserClient = createClient<Database>(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return browserClient;
}
