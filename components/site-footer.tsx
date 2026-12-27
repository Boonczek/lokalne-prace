import Link from "next/link";
import { Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-heading font-semibold text-stone-900">Lokalne Prace</p>
          <p>To inicjatywa dla Powiatu Wolsztyńskiego.</p>
          <p>Tablica drobnych zleceń z Wolsztyna, Siedlca, Przemętu i okolic.</p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <Link
            href="/dodaj"
            className="inline-flex min-h-11 items-center gap-2 font-medium text-emerald-800 hover:underline"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Kontakt
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center text-stone-600 hover:text-stone-900">
            Przeglądaj ogłoszenia
          </Link>
          <Link href="/zapisane" className="inline-flex min-h-11 items-center text-stone-600 hover:text-stone-900">
            Zapisane ogłoszenia
          </Link>
        </div>
      </div>
    </footer>
  );
}
