import { io } from "next/cache";
import { Suspense } from "react";
import { CategoryFilter } from "@/components/category-filter";
import { JobCard } from "@/components/job-card";
import { JobSearchFilters } from "@/components/job-search-filters";
import { JobsSkeleton } from "@/components/jobs-skeleton";
import { ListingTypeTabs } from "@/components/listing-type-tabs";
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
    gmina?: string | string[];
    typ?: string | string[];
    sortuj?: string | string[];
  }>;
};

const EMPTY_QUERY: HomeQuery = {
  kategoria: "Wszystkie",
  q: "",
  miejscowosc: "",
  gmina: "wszystkie",
  typ: "wszystkie",
  sortuj: "najnowsze",
};

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
      <section className="relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-br from-emerald-50 via-white to-stone-100 px-5 py-5 shadow-sm sm:px-7 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgb(120 113 108 / 0.18) 1px, transparent 0)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="relative">
          <p className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-900">
            Powiat Wolsztyński • Wolsztyn, Siedlec, Przemęt
          </p>
          <h1 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
            Drobne prace w okolicy
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
            Znajdź pomoc albo zleć pracę sąsiadom. Filtruj listę i dodaj ogłoszenie w kilka chwil.
          </p>
        </div>
      </section>

      <Suspense fallback={<HomeFallback />}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function FilterBar({ query }: { query: HomeQuery }) {
  return (
    <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <ListingTypeTabs query={query} />
      <JobSearchFilters
        query={query.q}
        town={query.miejscowosc}
        commune={query.gmina}
        category={query.kategoria}
        typ={query.typ}
        sortuj={query.sortuj}
      />
      <CategoryFilter active={query.kategoria} query={query} />
    </section>
  );
}

function HomeFallback() {
  return (
    <>
      <FilterBar query={EMPTY_QUERY} />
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
      <FilterBar query={query} />
      <JobsPanel result={result} query={query} />
    </>
  );
}

async function JobsPanel({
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

  await io();
  const now = new Date();

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} now={now} />
      ))}
    </section>
  );
}

function emptyJobsMessage(query: HomeQuery, noJobsAtAll: boolean): string {
  if (noJobsAtAll && !hasActiveListFilters(query)) {
    return "Na razie nie ma aktywnych ogłoszeń. Dodaj pierwsze zlecenie.";
  }

  if (hasActiveListFilters(query)) {
    return "Brak ogłoszeń pasujących do wybranych filtrów.";
  }

  return "Na razie nie ma aktywnych ogłoszeń. Dodaj pierwsze zlecenie.";
}
