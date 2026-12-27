import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactBlock } from "@/components/contact-block";
import { FavoriteButton } from "@/components/favorite-button";
import { JobImage } from "@/components/job-image";
import { ReportJobForm } from "@/components/report-job-form";
import { StatusBanner } from "@/components/status-banner";
import { formatJobLocation } from "@/lib/communes";
import { formatJobDate, formatJobPrice } from "@/lib/format";
import { fetchActiveJob, getSupabaseConfigMessage, isSupabaseConfigured } from "@/lib/supabase";

type JobDetailPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Ogłoszenie",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function JobDetailPage({ params }: JobDetailPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-sm font-medium text-emerald-800 hover:underline"
      >
        ← Wróć do listy
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <JobDetailContent params={params} />
      </Suspense>
    </main>
  );
}

function DetailSkeleton() {
  return <div className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white/80" />;
}

async function JobDetailContent({ params }: JobDetailPageProps) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    notFound();
  }

  const result = await fetchActiveJob(id);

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

  return (
    <article className="space-y-5">
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
              {job.listing_type}
            </span>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-800">
              {job.category}
            </span>
            <span className="text-sm text-stone-500">{formatJobLocation(job.location, job.commune)}</span>
          </div>
          <FavoriteButton listingId={job.id} />
        </div>
        <h1 className="font-heading mt-4 text-3xl font-semibold tracking-tight text-stone-900">{job.title}</h1>
        <p className="mt-3 text-lg font-semibold text-emerald-800">{formatJobPrice(job.price)}</p>
        {job.image_url ? <JobImage src={job.image_url} alt={job.title} variant="full" /> : null}
        <p className="mt-5 whitespace-pre-wrap text-base leading-7 text-stone-700">{job.description}</p>
        <p className="mt-6 text-sm text-stone-500">
          Dodano {formatJobDate(job.created_at)}
        </p>
      </div>
      <ContactBlock contact={job.contact} title={job.title} />
      <ReportJobForm listingId={job.id} configured={isSupabaseConfigured()} />
    </article>
  );
}
