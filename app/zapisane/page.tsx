import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { SavedJobsList } from "@/components/saved-jobs-list";
import { StatusBanner } from "@/components/status-banner";
import { fetchActiveJobs, getSupabaseConfigMessage } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Zapisane ogłoszenia",
};

export default function SavedJobsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-stone-900">
          Zapisane ogłoszenia
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Lista jest zapisana tylko na tym urządzeniu. Nie wymaga logowania.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl border border-stone-200 bg-white/80" />}>
        <SavedJobsContent />
      </Suspense>
    </main>
  );
}

async function SavedJobsContent() {
  const result = await fetchActiveJobs();

  if (result.status === "unconfigured") {
    return <StatusBanner title="Brak połączenia z bazą" message={getSupabaseConfigMessage()} />;
  }

  if (result.status === "error") {
    return (
      <StatusBanner
        tone="error"
        title="Nie udało się wczytać ogłoszeń"
        message={result.message}
      />
    );
  }

  await io();
  return <SavedJobsList jobs={result.jobs} nowIso={new Date().toISOString()} />;
}
