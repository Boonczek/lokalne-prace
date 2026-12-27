# Lokalne Prace

Lokalna tablica drobnych zleceń z powiatu wolsztyńskiego. Aplikacja pokazuje aktywne ogłoszenia z ostatnich 14 dni, pozwala szukać po treści, filtrować po typie, kategorii, gminie i miejscowości oraz dodać nowe zlecenie bez zakładania konta.

## Uruchomienie

```bash
npm install
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000).

## Konfiguracja Supabase

1. Utwórz projekt w [Supabase](https://supabase.com).
2. W SQL Editor uruchom plik [`supabase/schema.sql`](supabase/schema.sql). Opcjonalne przykładowe ogłoszenia są na końcu pliku jako zakomentowane `INSERT`. Przykładowe wiersze nie mają tokenu zarządzania — autor nie odświeży ich linkiem, dopóki nie doda ogłoszenia przez formularz.
3. Jeśli tabela `jobs` już istnieje, uruchom dodatkowo:
   - [`supabase/migrate-image-url.sql`](supabase/migrate-image-url.sql) — kolumna `image_url` oraz publiczny bucket `job-images`
   - [`supabase/migrate-commune-categories.sql`](supabase/migrate-commune-categories.sql) — kolumna `commune` i nowe kategorie
   - [`supabase/migrate-listing-management.sql`](supabase/migrate-listing-management.sql) — typ ogłoszenia, hash tokenu, `refreshed_at`, tabela `reports`, funkcje zarządzania i RLS
4. Skopiuj `.env.example` do `.env.local` i uzupełnij:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon public key
   - `SUPABASE_SERVICE_ROLE_KEY` — service role key, tylko po stronie serwera
   - `ADMIN_PASSWORD` — hasło do ukrytej strony `/admin`
   - `CLEANUP_SECRET` — sekret do czyszczenia wygasłych zdjęć
5. Zrestartuj `npm run dev`.

Bez `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_ANON_KEY` aplikacja nadal się uruchamia i pokazuje komunikat o braku konfiguracji. Formularz `/dodaj` też się wyświetla, ale wysyłka ogłoszenia i zdjęcia wymaga Supabase.

`SUPABASE_SERVICE_ROLE_KEY` jest potrzebny do panelu `/admin`, usuwania zdjęć po zakończeniu albo skasowaniu ogłoszenia oraz do zadania czyszczącego. Nie ustawiaj tego klucza jako zmiennej `NEXT_PUBLIC_`.

## Strony

- `/` — lista aktywnych ogłoszeń z ostatnich 14 dni, z zakładkami „Szukam pomocy” / „Oferuję pomoc”, wyszukiwaniem, sortowaniem i filtrami kategorii, gminy oraz miejscowości
- `/dodaj` — formularz dodawania ogłoszenia; po publikacji autor dostaje prywatny link `/zarzadzaj/[token]`
- `/ogloszenie/[id]` — szczegóły ogłoszenia, kontakt, zapisanie oraz „Zgłoś ogłoszenie”
- `/zarzadzaj/[token]` — autor może odświeżyć ogłoszenie na kolejne 14 dni albo oznaczyć je jako zakończone
- `/zapisane` — zapisane ogłoszenia z `localStorage`, bez logowania
- `/admin` — ukryty panel chroniony `ADMIN_PASSWORD`

Publiczne zapytania nie zwracają tokenu zarządzania ani jego skrótu.

## Czyszczenie wygasłych zdjęć

Ogłoszenia starsze niż 14 dni znikają z publicznych list. Zdjęcia z bucketa `job-images` trzeba usuwać po stronie serwera, nie tylko w przeglądarce.

Uruchom zadanie ręcznie albo w cronie hostingu:

```bash
curl -X POST "$APP_URL/api/wygasle" \
  -H "Authorization: Bearer $CLEANUP_SECRET"
```

Trasa przyjmuje też `GET` z tym samym nagłówkiem. Możesz wywoływać ją codziennie. Sekret trzymaj wyłącznie w zmiennych środowiskowych.

Aplikacja ma manifest PWA (`/manifest.webmanifest`) z nazwą Lokalne Prace, kolorem motywu i ikonami, więc telefon może zaproponować dodanie jej do ekranu głównego.
