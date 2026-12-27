# Instrukcje dla agentów i kontrybutorów

## Zasady pracy

- Pracuj na osobnej gałęzi dla każdej większej zmiany; nie commituj bezpośrednio na `main`.
- Nie przepisuj opublikowanej historii Git. Nie używaj force-push, rebase, amend ani squash dla commitów już opublikowanych.
- Zachowuj działający build po każdej logicznej zmianie.
- Nie commituj sekretów, tokenów, haseł ani plików `.env`.
- Nie edytuj plików generowanych automatycznie, w szczególności `src/routeTree.gen.ts`.
- Zmiany schematu bazy danych wprowadzaj jako wersjonowane migracje i testuj je przed wdrożeniem.

## Kontrola jakości

Przed zakończeniem zmian uruchom:

```bash
bun run lint
bun run test
bun run build
```

## Architektura

- Aplikacja używa React, TypeScript, TanStack Start, Vite i Tailwind CSS.
- Kod współdzielony umieszczaj w `src/lib`, interfejs w `src/components`, a strony w `src/routes`.
- Dane tenantów muszą być izolowane po stronie serwera i bazy danych; nie polegaj wyłącznie na filtrowaniu w UI.
- Sekrety i operacje uprzywilejowane obsługuj wyłącznie po stronie serwera.
