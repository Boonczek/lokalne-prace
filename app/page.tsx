import { Suspense } from "react";
import { CategoryFilter } from "@/components/category-filter";
import { JobCard } from "@/components/job-card";
import { JobsSkeleton } from "@/components/jobs-skeleton";
import { StatusBanner } from "@/components/status-banner";
import { parseCategoryFilter, type JobFilter } from "@/lib/categories";
import { fetchActiveJobs, getSupabaseConfigMessage } from "@/lib/supabase";

type HomePageProps = {
  searchParams: Promise<{ kategoria?: string | string[] }>;
};

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="rounded-[2rem] bg-emerald-900 px-5 py-7 text-white shadow-sm sm:px-8 sm:py-10">
        <p className="text-sm font-medium text-emerald-100">Sąsiedzka tablica ogłoszeń</p>
        <h1 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Znajdź pomoc albo zleć drobną pracę w okolicy
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/90 sm:text-base">
          Przeglądaj aktywne ogłoszenia, filtruj po kategorii i dodaj własne zlecenie w kilka chwil.
        </p>
      </section>

      <Suspense fallback={<HomeFallback />}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function HomeFallback() {
  return (
    <>
      <CategoryFilter active="Wszystkie" />
      <JobsSkeleton />
    </>
  );
}

async function HomeContent({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const activeFilter = parseCategoryFilter(params.kategoria);
  const result = await fetchActiveJobs(
    activeFilter === "Wszystkie" ? undefined : activeFilter,
  );

  return (
    <>
      <CategoryFilter active={activeFilter} />
      <JobsPanel result={result} activeFilter={activeFilter} />
    </>
  );
}

function JobsPanel({
  result,
  activeFilter,
}: {
  result: Awaited<ReturnType<typeof fetchActiveJobs>>;
  activeFilter: JobFilter;
}) {
  if (result.status === "unconfigured") {
    return (
      <StatusBanner
        title="Brak połączenia z bazą"
        message={getSupabaseConfigMessage()}
      />
    );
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

  if (result.jobs.length === 0) {
    return (
      <StatusBanner
        tone="empty"
        title="Brak ogłoszeń"
        message={
          activeFilter === "Wszystkie"
            ? "Na razie nie ma aktywnych ogłoszeń. Dodaj pierwsze zlecenie."
            : `Brak aktywnych ogłoszeń w kategorii ${activeFilter}.`
        }
      />
    );
  }

  return (
    <section className="grid gap-4 sm:grid-cols-2">
      {result.jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </section>
  );
}
