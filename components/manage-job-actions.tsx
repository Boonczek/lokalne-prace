"use client";

import { useActionState } from "react";
import {
  finishManagedJob,
  refreshManagedJob,
  type ManageJobState,
} from "@/lib/actions";

const initialState: ManageJobState = { error: null, success: null };

type ManageJobActionsProps = {
  token: string;
  active: boolean;
};

export function ManageJobActions({ token, active }: ManageJobActionsProps) {
  const [finishState, finishAction, finishPending] = useActionState(
    finishManagedJob,
    initialState,
  );
  const [refreshState, refreshAction, refreshPending] = useActionState(
    refreshManagedJob,
    initialState,
  );
  const error = finishState.error ?? refreshState.error;
  const success = finishState.success ?? refreshState.success;
  const busy = finishPending || refreshPending;

  if (!active && !success) {
    return (
      <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-700">
        To ogłoszenie jest już zakończone i nie widać go na tablicy.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {active ? (
        <>
          <form action={refreshAction}>
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-800 px-5 text-base font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-400"
            >
              {refreshPending ? "Odświeżanie…" : "Odśwież ogłoszenie"}
            </button>
          </form>
          <form action={finishAction}>
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-5 text-base font-semibold text-stone-800 ring-1 ring-stone-300 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:text-stone-400"
            >
              {finishPending ? "Kończenie…" : "Oznacz jako zakończone"}
            </button>
          </form>
        </>
      ) : null}

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-950" role="status">
          {success}
        </p>
      ) : null}
    </div>
  );
}
