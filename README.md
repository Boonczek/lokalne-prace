# Lokalne Prace

Lokalna tablica drobnych zleceń z powiatu wolsztyńskiego. Aplikacja pokazuje aktywne ogłoszenia z Supabase, pozwala szukać po treści, filtrować po kategorii, gminie i miejscowości oraz dodać nowe zlecenie.

## Uruchomienie

```bash
npm install
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000).

## Konfiguracja Supabase

1. Utwórz projekt w [Supabase](https://supabase.com).
2. W SQL Editor uruchom plik [`supabase/schema.sql`](supabase/schema.sql). Opcjonalne przykładowe ogłoszenia są na końcu pliku jako zakomentowane `INSERT`.
3. Jeśli tabela `jobs` już istnieje, uruchom dodatkowo:
   - [`supabase/migrate-image-url.sql`](supabase/migrate-image-url.sql) — kolumna `image_url` oraz publiczny bucket `job-images`
   - [`supabase/migrate-commune-categories.sql`](supabase/migrate-commune-categories.sql) — kolumna `commune` i nowe kategorie
4. Skopiuj `.env.example` do `.env.local` i uzupełnij:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon public key
5. Zrestartuj `npm run dev`.

Bez tych zmiennych aplikacja nadal się uruchamia i pokazuje komunikat o braku konfiguracji. Formularz `/dodaj` też się wyświetla, ale wysyłka ogłoszenia i zdjęcia wymaga Supabase.

## Strony

- `/` — lista aktywnych ogłoszeń, od najnowszych, z wyszukiwaniem oraz filtrami kategorii, gminy i miejscowości
- `/dodaj` — formularz dodawania ogłoszenia, z gminą, miejscowością i opcjonalnym zdjęciem
- `/ogloszenie/[id]` — szczegóły ogłoszenia, telefon oraz szybki kontakt SMS, WhatsApp i kopiowanie numeru

Aplikacja ma manifest PWA (`/manifest.webmanifest`) z nazwą Lokalne Prace, kolorem motywu i ikonami, więc telefon może zaproponować dodanie jej do ekranu głównego.
