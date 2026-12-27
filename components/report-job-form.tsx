"use client";

import { useActionState } from "react";
import { reportJob, type ReportJobState } from "@/lib/actions";

const initialState: ReportJobState = { error: null, success: false };

type ReportJobFormProps = {
  listingId: string;
  configured: boolean;
};

export function ReportJobForm({ listingId, configured }: ReportJobFormProps) {
  const [state, formAction, pending] = useActionState(reportJob, initialState);

  if (state.success) {
    return (
      <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-950" role="status">
        Dziękujemy. Zgłoszenie zostało zapisane.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <input type="hidden" name="listing_id" value={listingId} />
      <h2 className="text-lg font-semibold text-stone-900">Zgłoś ogłoszenie</h2>
      <p className="text-sm leading-6 text-stone-600">
        Jeśli ogłoszenie jest spamem, oszustwem albo nie dotyczy lokalnych prac, daj nam znać.
      </p>
      <label className="block text-sm font-medium text-stone-800">
        Powód
        <textarea
          name="reason"
          required
          minLength={5}
          maxLength={500}
          rows={3}
          disabled={!configured || pending}
          placeholder="Np. to spam albo nieaktualny numer"
          className="mt-1.5 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
        />
      </label>
      {state.error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={!configured || pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-stone-800 px-5 text-sm font-semibold text-white transition hover:bg-stone-900 disabled:cursor-not-allowed disabled:bg-stone-400"
      >
        {pending ? "Wysyłanie…" : "Zgłoś ogłoszenie"}
      </button>
    </form>
  );
}
