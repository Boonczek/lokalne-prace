import { Suspense } from "react";
import { CategoryFilter } from "@/components/category-filter";
import { JobCard } from "@/components/job-card";
import { JobSearchFilters } from "@/components/job-search-filters";
import { JobsSkeleton } from "@/components/jobs-skeleton";
import { StatusBanner } from "@/components/status-banner";
import {
  filterJobs,
  hasActiveListFilters,
  parseHomeQuery,
  type HomeQuery,
} from "@/lib/home-query";
import { fetchActiveJobs, getSupabaseConfigMessage } from "@/lib/supabase";

type HomePageProps = {
  searchParams: Promise<{
    kategoria?: string | string[];
    q?: string | string[];
    miejscowosc?: string | string[];
  }>;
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
          Przeglądaj aktywne ogłoszenia, szukaj po treści, filtruj po kategorii i miejscowości, a potem dodaj własne zlecenie w kilka chwil.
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
      <JobSearchFilters query="" town="wszystkie" category="Wszystkie" />
      <CategoryFilter active="Wszystkie" />
      <JobsSkeleton />
    </>
  );
}

async function HomeContent({ searchParams }: HomePageProps) {
  const query = parseHomeQuery(await searchParams);
  const result = await fetchActiveJobs(
    query.kategoria === "Wszystkie" ? undefined : query.kategoria,
  );

  return (
    <>
      <JobSearchFilters
        query={query.q}
        town={query.miejscowosc}
        category={query.kategoria}
      />
      <CategoryFilter
        active={query.kategoria}
        query={query.q}
        town={query.miejscowosc}
      />
      <JobsPanel result={result} query={query} />
    </>
  );
}

function JobsPanel({
  result,
  query,
}: {
  result: Awaited<ReturnType<typeof fetchActiveJobs>>;
  query: HomeQuery;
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

  const jobs = filterJobs(result.jobs, query);

  if (jobs.length === 0) {
    return (
      <StatusBanner
        tone="empty"
        title="Brak ogłoszeń"
        message={emptyJobsMessage(query, result.jobs.length === 0)}
      />
    );
  }

  return (
    <section className="grid gap-4 sm:grid-cols-2">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </section>
  );
}

function emptyJobsMessage(query: HomeQuery, noJobsAtAll: boolean): string {
  if (noJobsAtAll && !hasActiveListFilters(query)) {
    return "Na razie nie ma aktywnych ogłoszeń. Dodaj pierwsze zlecenie.";
  }

  if (query.q && query.miejscowosc !== "wszystkie" && query.kategoria !== "Wszystkie") {
    return `Brak ogłoszeń dla „${query.q}” w kategorii ${query.kategoria} i wybranej miejscowości.`;
  }

  if (query.q) {
    return `Brak ogłoszeń pasujących do „${query.q}”.`;
  }

  if (query.miejscowosc !== "wszystkie" && query.kategoria !== "Wszystkie") {
    return `Brak aktywnych ogłoszeń w kategorii ${query.kategoria} i wybranej miejscowości.`;
  }

  if (query.miejscowosc !== "wszystkie") {
    return "Brak aktywnych ogłoszeń w wybranej miejscowości.";
  }

  if (query.kategoria !== "Wszystkie") {
    return `Brak aktywnych ogłoszeń w kategorii ${query.kategoria}.`;
  }

  return "Na razie nie ma aktywnych ogłoszeń. Dodaj pierwsze zlecenie.";
}
