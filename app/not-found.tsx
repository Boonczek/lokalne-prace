import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start gap-4 px-4 py-16 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Nie znaleziono strony</h1>
      <p className="text-stone-600">Ta strona nie istnieje albo ogłoszenie nie jest już aktywne.</p>
      <Link
        href="/"
        className="inline-flex h-11 items-center rounded-full bg-emerald-800 px-5 text-sm font-semibold text-white"
      >
        Wróć do listy
      </Link>
    </main>
  );
}
