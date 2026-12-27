import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { JobCategory } from "@/lib/categories";

export type Job = {
  id: string;
  title: string;
  description: string;
  category: JobCategory;
  location: string;
  commune: string | null;
  price: string;
  contact: string;
  image_url: string | null;
  created_at: string;
  active: boolean;
};

export const JOB_IMAGES_BUCKET = "job-images";

const JOB_SELECT =
  "id, title, description, category, location, commune, price, contact, image_url, created_at, active";

export type JobsResult =
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "ok"; jobs: Job[] };

export type JobResult =
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "not_found" }
  | { status: "ok"; job: Job };

const MISSING_CONFIG_MESSAGE =
  "Brak konfiguracji Supabase. Uzupełnij NEXT_PUBLIC_SUPABASE_URL i NEXT_PUBLIC_SUPABASE_ANON_KEY w pliku .env.local, a następnie uruchom aplikację ponownie.";

export function getSupabaseConfigMessage(): string {
  return MISSING_CONFIG_MESSAGE;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
}

export function createSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function friendlyQueryError(errorMessage: string): string {
  const lower = errorMessage.toLowerCase();

  if (lower.includes("could not find the table") || lower.includes("schema cache")) {
    return "Nie znaleziono tabeli jobs w Supabase. Uruchom plik supabase/schema.sql w edytorze SQL.";
  }

  if (lower.includes("image_url")) {
    return "Brak kolumny image_url w tabeli jobs. Uruchom plik supabase/migrate-image-url.sql w edytorze SQL.";
  }

  if (lower.includes("commune")) {
    return "Brak kolumny commune w tabeli jobs. Uruchom plik supabase/migrate-commune-categories.sql w edytorze SQL.";
  }

  if (lower.includes("invalid api key") || lower.includes("jwt")) {
    return "Klucz Supabase jest nieprawidłowy. Sprawdź NEXT_PUBLIC_SUPABASE_ANON_KEY w pliku .env.local.";
  }

  return "Nie udało się pobrać ogłoszeń z Supabase. Sprawdź konfigurację i spróbuj ponownie.";
}

export async function fetchActiveJobs(category?: JobCategory): Promise<JobsResult> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { status: "unconfigured" };
  }

  let query = supabase
    .from("jobs")
    .select(JOB_SELECT)
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;

  if (error) {
    return { status: "error", message: friendlyQueryError(error.message) };
  }

  return { status: "ok", jobs: (data ?? []) as Job[] };
}

export async function fetchActiveJob(id: string): Promise<JobResult> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { status: "unconfigured" };
  }

  const { data, error } = await supabase
    .from("jobs")
    .select(JOB_SELECT)
    .eq("id", id)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    return { status: "error", message: friendlyQueryError(error.message) };
  }

  if (!data) {
    return { status: "not_found" };
  }

  return { status: "ok", job: data as Job };
}
