import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { JobCategory } from "@/lib/categories";
import { isListingExpired } from "@/lib/expiry";
import type { ListingType } from "@/lib/listing-types";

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
  listing_type: ListingType;
  refreshed_at: string;
  created_at: string;
  active: boolean;
};

export type JobReport = {
  id: string;
  listing_id: string;
  reason: string;
  created_at: string;
};

export const JOB_IMAGES_BUCKET = "job-images";

export const JOB_SELECT =
  "id, title, description, category, location, commune, price, contact, image_url, listing_type, refreshed_at, created_at, active";

const ADMIN_JOB_SELECT = JOB_SELECT;

export type JobsResult =
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "ok"; jobs: Job[] };

export type JobResult =
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "not_found" }
  | { status: "ok"; job: Job };

export type ManagedJobResult =
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "not_found" }
  | { status: "ok"; job: Job };

const MISSING_CONFIG_MESSAGE =
  "Brak konfiguracji Supabase. Uzupełnij NEXT_PUBLIC_SUPABASE_URL i NEXT_PUBLIC_SUPABASE_ANON_KEY w pliku .env.local, a następnie uruchom aplikację ponownie.";

export function getSupabaseConfigMessage(): string {
  return MISSING_CONFIG_MESSAGE;
}

export function getServiceRoleConfigMessage(): string {
  return "Brak SUPABASE_SERVICE_ROLE_KEY w pliku .env.local. Ten klucz jest potrzebny do panelu administratora i usuwania zdjęć.";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
}

export function isServiceRoleConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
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

export function createSupabaseAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    return null;
  }

  return createClient(url, serviceKey, {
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

  if (
    lower.includes("listing_type") ||
    lower.includes("refreshed_at") ||
    lower.includes("manage_token_hash") ||
    lower.includes("get_managed_job") ||
    lower.includes("reports")
  ) {
    return "Brak nowych kolumn albo tabeli reports. Uruchom plik supabase/migrate-listing-management.sql w edytorze SQL.";
  }

  if (lower.includes("invalid api key") || lower.includes("jwt")) {
    return "Klucz Supabase jest nieprawidłowy. Sprawdź NEXT_PUBLIC_SUPABASE_ANON_KEY w pliku .env.local.";
  }

  return "Nie udało się pobrać ogłoszeń z Supabase. Sprawdź konfigurację i spróbuj ponownie.";
}

function asJob(row: Job): Job {
  return {
    ...row,
    listing_type: row.listing_type ?? "Oferuję pomoc",
    refreshed_at: row.refreshed_at ?? row.created_at,
  };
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
    .order("refreshed_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;

  if (error) {
    return { status: "error", message: friendlyQueryError(error.message) };
  }

  return {
    status: "ok",
    jobs: ((data ?? []) as Job[]).map(asJob).filter((job) => !isListingExpired(job.refreshed_at)),
  };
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

  const job = asJob(data as Job);
  if (isListingExpired(job.refreshed_at)) {
    return { status: "not_found" };
  }

  return { status: "ok", job };
}

export async function fetchManagedJob(token: string): Promise<ManagedJobResult> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { status: "unconfigured" };
  }

  const { data, error } = await supabase.rpc("get_managed_job", { p_token: token });

  if (error) {
    return { status: "error", message: friendlyQueryError(error.message) };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { status: "not_found" };
  }

  return { status: "ok", job: asJob(row as Job) };
}

export async function fetchAdminJobs(): Promise<JobsResult> {
  const supabase = createSupabaseAdminClient();
  if (!createSupabaseClient()) {
    return { status: "unconfigured" };
  }

  if (!supabase) {
    return { status: "error", message: getServiceRoleConfigMessage() };
  }

  const { data, error } = await supabase
    .from("jobs")
    .select(ADMIN_JOB_SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Admin fetch error:", error);
    return { status: "error", message: friendlyQueryError(error.message) };
  }

  return { status: "ok", jobs: ((data ?? []) as Job[]).map(asJob) };
}

export async function fetchAdminReports(): Promise<
  | { status: "unconfigured" }
  | { status: "error"; message: string }
  | { status: "ok"; reports: JobReport[] }
> {
  const supabase = createSupabaseAdminClient();
  if (!createSupabaseClient()) {
    return { status: "unconfigured" };
  }

  if (!supabase) {
    return { status: "error", message: getServiceRoleConfigMessage() };
  }

  const { data, error } = await supabase
    .from("reports")
    .select("id, listing_id, reason, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return { status: "error", message: friendlyQueryError(error.message) };
  }

  return { status: "ok", reports: (data ?? []) as JobReport[] };
}
