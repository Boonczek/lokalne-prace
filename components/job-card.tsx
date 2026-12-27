import Link from "next/link";
import { MapPin } from "lucide-react";
import { FavoriteButton } from "@/components/favorite-button";
import { JobImage } from "@/components/job-image";
import { CATEGORY_VISUALS } from "@/lib/category-visuals";
import { formatCardLocation } from "@/lib/communes";
import { formatJobPrice, formatRelativeJobDate } from "@/lib/format";
import type { Job } from "@/lib/supabase";

type JobCardProps = {
  job: Job;
  now: Date;
};

export function JobCard({ job, now }: JobCardProps) {
  const visual = CATEGORY_VISUALS[job.category];
  const Icon = visual.icon;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <FavoriteButton listingId={job.id} className="absolute left-3 top-3 z-10" />
      <Link href={`/ogloszenie/${job.id}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
          {job.image_url ? (
            <JobImage src={job.image_url} alt={job.title} variant="thumb" />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center ${visual.placeholderClassName}`}
              aria-hidden="true"
            >
              <Icon className={`h-12 w-12 ${visual.iconClassName}`} strokeWidth={1.6} />
            </div>
          )}
          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-sm font-semibold text-stone-900 shadow-sm">
            {formatJobPrice(job.price)}
          </span>
        </div>
        <div className="flex flex-col gap-2 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
            {job.listing_type}
          </p>
          <h2 className="text-lg font-bold tracking-tight text-stone-900">{job.title}</h2>
          <p className="flex items-start gap-1.5 text-sm text-stone-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" aria-hidden="true" />
            <span>{formatCardLocation(job.location, job.commune)}</span>
          </p>
          <p className="text-xs text-stone-500">
            <time dateTime={job.created_at}>{formatRelativeJobDate(job.created_at, now)}</time>
          </p>
        </div>
      </Link>
    </article>
  );
}
