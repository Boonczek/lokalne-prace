"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start gap-4 px-4 py-16 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Coś poszło nie tak</h1>
      <p className="text-stone-600">Nie udało się wyświetlić tej strony. Spróbuj ponownie.</p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex h-11 items-center rounded-full bg-emerald-800 px-5 text-sm font-semibold text-white"
      >
        Spróbuj ponownie
      </button>
    </main>
  );
}
