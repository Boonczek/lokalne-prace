"use client";

import { useEffect, useState } from "react";
import { JobCard } from "@/components/job-card";
import { StatusBanner } from "@/components/status-banner";
import { FAVORITES_EVENT, readFavoriteIds } from "@/lib/favorites";
import type { Job } from "@/lib/supabase";

type SavedJobsListProps = {
  jobs: Job[];
  nowIso: string;
};

export function SavedJobsList({ jobs, nowIso }: SavedJobsListProps) {
  const [ids, setIds] = useState<string[] | null>(null);
  const now = new Date(nowIso);

  useEffect(() => {
    const sync = () => setIds(readFavoriteIds());
    sync();
    window.addEventListener(FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (ids === null) {
    return <div className="h-40 animate-pulse rounded-2xl border border-stone-200 bg-white/80" />;
  }

  const savedJobs = ids
    .map((id) => jobs.find((job) => job.id === id))
    .filter((job): job is Job => Boolean(job));

  if (savedJobs.length === 0) {
    return (
      <StatusBanner
        tone="empty"
        title="Brak zapisanych ogłoszeń"
        message="Dotknij serca na karcie, aby zapisać ogłoszenie na tym urządzeniu."
      />
    );
  }

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {savedJobs.map((job) => (
        <JobCard key={job.id} job={job} now={now} />
      ))}
    </section>
  );
}
