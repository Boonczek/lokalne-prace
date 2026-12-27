import Link from "next/link";
import { JobImage } from "@/components/job-image";
import { formatJobLocation } from "@/lib/communes";
import { excerpt, formatJobDate, formatJobPrice } from "@/lib/format";
import type { Job } from "@/lib/supabase";

const CATEGORY_STYLES: Record<Job["category"], string> = {
  Ogród: "bg-emerald-100 text-emerald-900",
  Sprzątanie: "bg-sky-100 text-sky-900",
  Naprawy: "bg-amber-100 text-amber-950",
  Kosmetyka: "bg-rose-100 text-rose-900",
  Zwierzęta: "bg-orange-100 text-orange-950",
  Opieka: "bg-violet-100 text-violet-900",
  Transport: "bg-indigo-100 text-indigo-900",
  Korepetycje: "bg-teal-100 text-teal-900",
  Inne: "bg-stone-200 text-stone-800",
};

type JobCardProps = {
  job: Job;
};

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/ogloszenie/${job.id}`}
      className="block rounded-3xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {job.image_url ? <JobImage src={job.image_url} alt={job.title} variant="thumb" /> : null}
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_STYLES[job.category]}`}
        >
          {job.category}
        </span>
        <span className="text-sm font-semibold text-emerald-800">{formatJobPrice(job.price)}</span>
      </div>
      <h2 className="mt-3 text-lg font-semibold tracking-tight text-stone-900">{job.title}</h2>
      <p className="mt-2 text-sm leading-6 text-stone-600">{excerpt(job.description)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
        <span>{formatJobLocation(job.location, job.commune)}</span>
        <span aria-hidden="true">•</span>
        <time dateTime={job.created_at}>{formatJobDate(job.created_at)}</time>
      </div>
    </Link>
  );
}
