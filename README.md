# Lokalne Prace

Lokalna tablica drobnych zleceń. Aplikacja pokazuje aktywne ogłoszenia z Supabase, pozwala filtrować je po kategorii i dodać nowe zlecenie.

## Uruchomienie

```bash
npm install
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000).

## Konfiguracja Supabase

1. Utwórz projekt w [Supabase](https://supabase.com).
2. W SQL Editor uruchom plik [`supabase/schema.sql`](supabase/schema.sql). Opcjonalne przykładowe ogłoszenia są na końcu pliku jako zakomentowane `INSERT`.
3. Skopiuj `.env.example` do `.env.local` i uzupełnij:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon public key
4. Zrestartuj `npm run dev`.

Bez tych zmiennych aplikacja nadal się uruchamia i pokazuje komunikat o braku konfiguracji.

## Strony

- `/` — lista aktywnych ogłoszeń, od najnowszych, z filtrem kategorii
- `/dodaj` — formularz dodawania ogłoszenia
- `/ogloszenie/[id]` — szczegóły ogłoszenia i kontakt
