# BEAUTY-CAR

BEAUTY-CAR to aplikacja SaaS do zarządzania salonami beauty i warsztatami samochodowymi. Projekt jest rozwijany niezależnie, bez zależności od platformy Lovable.

## Technologie

- React 19 + TypeScript
- TanStack Start i TanStack Router
- Vite 8
- Tailwind CSS 4
- TanStack Query
- Vitest
- Bun jako menedżer pakietów

## Wymagania

- Bun (wersja zgodna z CI)
- Git

## Uruchomienie lokalne

```bash
git clone https://github.com/marcinmroz1987/BEAUTY-CAR.git
cd BEAUTY-CAR
bun install
bun run dev
```

## Kontrola jakości

```bash
bun run lint
bun run test
bun run build
```

## Konfiguracja środowiska

Lokalne zmienne środowiskowe przechowuj w pliku `.env` (nie commituj sekretów). Publiczne zmienne Vite z prefiksem `VITE_` są dostępne w kodzie przeglądarki — nie umieszczaj w nich kluczy prywatnych.

## Kierunek rozwoju

Docelowo aplikacja będzie obsługiwać wiele firm w jednym systemie, z oddzielnymi danymi tenantów, rolami użytkowników, rezerwacjami, płatnościami, fakturami i raportami.
