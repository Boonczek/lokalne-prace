import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin-login-form";
import { StatusBanner } from "@/components/status-banner";
import { deleteAdminJob, logoutAdmin } from "@/lib/actions";
import { isAdminAuthenticated, isAdminPasswordConfigured } from "@/lib/admin-auth";
import { JOB_COMMUNES } from "@/lib/communes";
import { isListingExpired } from "@/lib/expiry";
import { formatJobDate, formatJobPrice } from "@/lib/format";
import {
  fetchAdminJobs,
  fetchAdminReports,
  getServiceRoleConfigMessage,
  getSupabaseConfigMessage,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Administracja",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-stone-900">Administracja</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Ukryty panel do przeglądania ogłoszeń, zgłoszeń i usuwania spamu.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl border border-stone-200 bg-white/80" />}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  if (!isSupabaseConfigured()) {
    return <StatusBanner title="Brak połączenia z bazą" message={getSupabaseConfigMessage()} />;
  }

  if (!isAdminPasswordConfigured()) {
    return (
      <StatusBanner
        title="Brak hasła administratora"
        message="Ustaw ADMIN_PASSWORD w pliku .env.local i uruchom aplikację ponownie."
      />
    );
  }

  if (!(await isAdminAuthenticated())) {
    return <AdminLoginForm />;
  }

  if (!isServiceRoleConfigured()) {
    return <StatusBanner title="Brak klucza serwisowego" message={getServiceRoleConfigMessage()} />;
  }

  const [jobsResult, reportsResult] = await Promise.all([fetchAdminJobs(), fetchAdminReports()]);

  if (jobsResult.status === "unconfigured" || reportsResult.status === "unconfigured") {
    return <StatusBanner title="Brak połączenia z bazą" message={getSupabaseConfigMessage()} />;
  }

  if (jobsResult.status === "error") {
    return (
      <StatusBanner tone="error" title="Nie udało się wczytać ogłoszeń" message={jobsResult.message} />
    );
  }

  if (reportsResult.status === "error") {
    return (
      <StatusBanner tone="error" title="Nie udało się wczytać zgłoszeń" message={reportsResult.message} />
    );
  }

  await io();
  const now = new Date();
  const jobs = jobsResult.jobs;
  const reports = reportsResult.reports;
  const activeJobs = jobs.filter((job) => job.active && !isListingExpired(job.refreshed_at, now));
  const counts = JOB_COMMUNES.map((commune) => ({
    commune,
    count: activeJobs.filter((job) => job.commune === commune).length,
  }));
  const unknownCommuneCount = activeJobs.filter((job) => !job.commune).length;

  return (
    <div className="space-y-6">
      <form action={logoutAdmin}>
        <button
          type="submit"
          className="inline-flex h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-stone-800 ring-1 ring-stone-200"
        >
          Wyloguj
        </button>
      </form>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-stone-900">Aktywne ogłoszenia według gminy</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {counts.map((item) => (
            <li key={item.commune} className="rounded-2xl bg-stone-50 px-4 py-3 text-sm text-stone-800">
              {item.commune}: <strong>{item.count}</strong>
            </li>
          ))}
          {unknownCommuneCount > 0 ? (
            <li className="rounded-2xl bg-stone-50 px-4 py-3 text-sm text-stone-800">
              Bez gminy: <strong>{unknownCommuneCount}</strong>
            </li>
          ) : null}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-stone-900">Zgłoszenia ({reports.length})</h2>
        {reports.length === 0 ? (
          <StatusBanner tone="empty" title="Brak zgłoszeń" message="Nikt jeszcze nie zgłosił ogłoszenia." />
        ) : (
          <ul className="space-y-3">
            {reports.map((report) => (
              <li key={report.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <p className="text-sm text-stone-800">{report.reason}</p>
                <p className="mt-2 text-xs text-stone-500">
                  Ogłoszenie {report.listing_id} · {formatJobDate(report.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-stone-900">Wszystkie ogłoszenia ({jobs.length})</h2>
        {jobs.length === 0 ? (
          <StatusBanner tone="empty" title="Brak ogłoszeń" message="W bazie nie ma jeszcze ogłoszeń." />
        ) : (
          <ul className="space-y-3">
            {jobs.map((job) => {
              const expired = job.active && isListingExpired(job.refreshed_at, now);
              const status = !job.active ? "zakończone" : expired ? "wygasłe" : "aktywne";

              return (
                <li key={job.id} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                        {job.listing_type} · {status}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-stone-900">{job.title}</h3>
                      <p className="mt-1 text-sm text-stone-600">
                        {job.location}
                        {job.commune ? `, ${job.commune}` : ""} · {formatJobPrice(job.price)}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">{formatJobDate(job.created_at)}</p>
                    </div>
                    <form action={deleteAdminJob}>
                      <input type="hidden" name="id" value={job.id} />
                      <button
                        type="submit"
                        className="inline-flex h-11 items-center rounded-full bg-rose-700 px-4 text-sm font-semibold text-white"
                      >
                        Usuń spam
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
