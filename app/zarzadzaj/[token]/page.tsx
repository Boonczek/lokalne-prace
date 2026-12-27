import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyManageLink } from "@/components/copy-manage-link";
import { ManageJobActions } from "@/components/manage-job-actions";
import { StatusBanner } from "@/components/status-banner";
import { isListingExpired } from "@/lib/expiry";
import { formatJobDate, formatJobPrice } from "@/lib/format";
import { isManageToken } from "@/lib/manage-token";
import { fetchManagedJob, getSupabaseConfigMessage } from "@/lib/supabase";

type ManagePageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ nowe?: string | string[] }>;
};

export const metadata: Metadata = {
  title: "Zarządzaj ogłoszeniem",
  robots: { index: false, follow: false },
};

export default function ManageJobPage({ params, searchParams }: ManagePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white/80" />}>
        <ManageJobContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ManageJobContent({ params, searchParams }: ManagePageProps) {
  const { token } = await params;
  const query = await searchParams;
  const isNew = (Array.isArray(query.nowe) ? query.nowe[0] : query.nowe) === "1";

  if (!isManageToken(token)) {
    notFound();
  }

  const result = await fetchManagedJob(token);

  if (result.status === "unconfigured") {
    return <StatusBanner title="Brak połączenia z bazą" message={getSupabaseConfigMessage()} />;
  }

  if (result.status === "error") {
    return (
      <StatusBanner
        tone="error"
        title="Nie udało się wczytać ogłoszenia"
        message={result.message}
      />
    );
  }

  if (result.status === "not_found") {
    notFound();
  }

  const { job } = result;
  const expired = job.active && isListingExpired(job.refreshed_at);
  const managePath = `/zarzadzaj/${token}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-stone-900">
          Zarządzaj ogłoszeniem
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Ten link jest prywatny. Zapisz go, aby później odświeżyć albo zakończyć ogłoszenie.
        </p>
      </div>

      {isNew ? (
        <StatusBanner
          title="Zapisz ten link"
          message="Nie mamy kont użytkowników. Tylko osoba z tym adresem może zarządzać ogłoszeniem."
        />
      ) : null}

      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <CopyManageLink path={managePath} />
      </section>

      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">{job.listing_type}</p>
        <h2 className="text-xl font-semibold text-stone-900">{job.title}</h2>
        <p className="text-sm text-stone-600">{formatJobPrice(job.price)}</p>
        <p className="text-sm text-stone-500">Dodano {formatJobDate(job.created_at)}</p>
        <p className="text-sm text-stone-500">Ostatnie odświeżenie {formatJobDate(job.refreshed_at)}</p>
        {!job.active ? (
          <p className="text-sm font-medium text-stone-700">Status: zakończone</p>
        ) : expired ? (
          <p className="text-sm font-medium text-amber-800">
            Ogłoszenie wygasło i nie jest widoczne na tablicy. Odśwież je, aby wróciło na 14 dni.
          </p>
        ) : (
          <p className="text-sm font-medium text-emerald-800">Status: aktywne na tablicy</p>
        )}
        {job.active && !expired ? (
          <Link
            href={`/ogloszenie/${job.id}`}
            className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-800 hover:underline"
          >
            Zobacz ogłoszenie na tablicy
          </Link>
        ) : null}
      </section>

      <ManageJobActions token={token} active={job.active} />
    </div>
  );
}
