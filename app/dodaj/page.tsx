import type { Metadata } from "next";
import { AddJobForm } from "@/components/add-job-form";
import { StatusBanner } from "@/components/status-banner";
import { getSupabaseConfigMessage, isSupabaseConfigured } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Dodaj ogłoszenie",
};

export default function AddJobPage() {
  const configured = isSupabaseConfigured();

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-stone-900">Dodaj ogłoszenie</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Wybierz, czy szukasz pomocy, czy ją oferujesz. Po publikacji dostaniesz prywatny link do zarządzania ogłoszeniem — zapisz go, bo nie da się go odzyskać.
        </p>
      </div>

      {!configured ? (
        <StatusBanner title="Brak połączenia z bazą" message={getSupabaseConfigMessage()} />
      ) : null}

      <AddJobForm configured={configured} />
    </main>
  );
}
