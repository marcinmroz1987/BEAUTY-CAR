import { z } from "zod";

const publicEnvSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().startsWith("https://"),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
});

export type SupabasePublicEnv = z.infer<typeof publicEnvSchema>;

export function getSupabasePublicEnv(
  source: Record<string, string | undefined> = import.meta.env,
): SupabasePublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      "Brak lub niepoprawna konfiguracja Supabase. Uzupełnij VITE_SUPABASE_URL i VITE_SUPABASE_PUBLISHABLE_KEY w pliku .env.local.",
      { cause: result.error },
    );
  }
  return result.data;
}
