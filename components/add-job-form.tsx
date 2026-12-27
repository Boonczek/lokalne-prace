"use client";

import { useActionState } from "react";
import { JOB_CATEGORIES } from "@/lib/categories";
import { createJob, type CreateJobState } from "@/lib/actions";

const initialState: CreateJobState = { error: null };

const fieldClassName =
  "mt-1.5 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

type AddJobFormProps = {
  configured: boolean;
};

export function AddJobForm({ configured }: AddJobFormProps) {
  const [state, formAction, pending] = useActionState(createJob, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <label className="block text-sm font-medium text-stone-800">
        Tytuł
        <input
          name="title"
          required
          minLength={3}
          maxLength={80}
          placeholder="Np. Przycinanie żywopłotu"
          className={fieldClassName}
          disabled={!configured || pending}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Opis
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          placeholder="Opisz zakres pracy, termin i ważne szczegóły."
          className={`${fieldClassName} resize-y`}
          disabled={!configured || pending}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Kategoria
        <select
          name="category"
          required
          defaultValue=""
          className={fieldClassName}
          disabled={!configured || pending}
        >
          <option value="" disabled>
            Wybierz kategorię
          </option>
          {JOB_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Lokalizacja
        <input
          name="location"
          required
          minLength={2}
          maxLength={80}
          placeholder="Np. Kraków, Podgórze"
          className={fieldClassName}
          disabled={!configured || pending}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Cena
        <input
          name="price"
          required
          maxLength={40}
          placeholder="Np. 80 zł / do uzgodnienia"
          className={fieldClassName}
          disabled={!configured || pending}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Kontakt
        <input
          name="contact"
          required
          minLength={3}
          maxLength={80}
          placeholder="Telefon lub e-mail"
          className={fieldClassName}
          disabled={!configured || pending}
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
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-800 px-5 text-base font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-400"
      >
        {pending ? "Publikowanie…" : "Opublikuj ogłoszenie"}
      </button>
    </form>
  );
}
