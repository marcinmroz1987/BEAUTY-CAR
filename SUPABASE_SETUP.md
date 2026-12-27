# Konfiguracja Supabase

## Zmienne środowiskowe

1. Utwórz projekt Supabase.
2. Skopiuj `.env.example` do `.env.local`.
3. Uzupełnij `VITE_SUPABASE_URL` oraz `VITE_SUPABASE_PUBLISHABLE_KEY` danymi z ustawień API projektu.
4. Nie umieszczaj klucza `service_role` ani sekretów backendowych w zmiennych z prefiksem `VITE_` ani w repozytorium.

Aplikacja udostępnia typowanego klienta przeglądarkowego przez `getSupabaseBrowserClient()`. Integracja sesji SSR/cookies oraz pełny przepływ logowania będą kolejnym etapem — do tego czasu nie traktuj samego klienta przeglądarkowego jako kompletnej ochrony tras.

## Kontrola jakości

Przed wysłaniem zmian uruchamiane są formatowanie, lint, kontrola typów TypeScript, testy jednostkowe i build produkcyjny.

## Migracja bazy

Migracja `supabase/migrations/202612270001_initial_saas_foundation.sql` tworzy:

- profile powiązane z `auth.users`,
- firmy z typem działalności `beauty` lub `auto`,
- członkostwa z rolami,
- pojedynczy plan `standard` i 30-dniowy trial,
- polityki RLS i funkcje sprawdzające członkostwo.

Po utworzeniu projektu uruchom migrację świadomie w środowisku docelowym (np. przez Supabase CLI). Samo dodanie pliku do repozytorium nie wdraża zmian do zewnętrznej bazy.

Nowi użytkownicy nie mogą samodzielnie dopisywać członków ani zmieniać ról. Utworzenie firmy automatycznie tworzy członkostwo właściciela i subskrypcję trial; zapraszanie kolejnych osób będzie realizowane przez zaufany endpoint serwerowy.
