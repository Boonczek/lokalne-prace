import Link from "next/link";
import { Heart } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-stone-50/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="font-heading flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-sm font-bold text-white shadow-sm">
            LP
          </span>
          <span className="min-w-0">
            <span className="font-heading block text-sm font-semibold tracking-tight text-stone-900 sm:text-base">
              Lokalne Prace
            </span>
            <span className="hidden text-xs text-stone-500 sm:block">
              Drobne zlecenia w okolicy
            </span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/zapisane"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-stone-800 ring-1 ring-stone-200 transition hover:bg-stone-50"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Zapisane</span>
            <span className="sr-only sm:hidden">Zapisane ogłoszenia</span>
          </Link>
          <Link
            href="/dodaj"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-emerald-800 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 sm:px-4"
          >
            <span className="sm:hidden">Dodaj</span>
            <span className="hidden sm:inline">Dodaj ogłoszenie</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
