import {
  categoryToSlug,
  parseCategoryFilter,
  type JobFilter,
} from "@/lib/categories";
import {
  communeFilterToName,
  parseCommuneFilter,
  type CommuneFilter,
} from "@/lib/communes";
import type { Job } from "@/lib/supabase";

export const TOWN_FILTERS = [
  { value: "wszystkie", label: "Cały powiat / wszystkie" },
  { value: "wolsztyn", label: "Tylko Wolsztyn" },
  { value: "siedlec", label: "Tylko Siedlec" },
  { value: "przemet", label: "Tylko Przemęt" },
] as const;

export type TownFilter = (typeof TOWN_FILTERS)[number]["value"];

const TOWN_MATCHERS: Record<Exclude<TownFilter, "wszystkie">, string[]> = {
  wolsztyn: ["wolsztyn"],
  siedlec: ["siedlec"],
  przemet: ["przemęt", "przemet"],
};

export type HomeQuery = {
  kategoria: JobFilter;
  q: string;
  miejscowosc: TownFilter;
  gmina: CommuneFilter;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export function parseSearchQuery(value: string | string[] | undefined): string {
  return firstParam(value).trim();
}

export function parseTownFilter(value: string | string[] | undefined): TownFilter {
  const raw = firstParam(value).trim().toLocaleLowerCase("pl-PL");

  if (raw === "wolsztyn" || raw === "siedlec" || raw === "przemet" || raw === "przemęt") {
    return raw === "przemęt" ? "przemet" : raw;
  }

  return "wszystkie";
}

export function parseHomeQuery(params: {
  kategoria?: string | string[];
  q?: string | string[];
  miejscowosc?: string | string[];
  gmina?: string | string[];
}): HomeQuery {
  return {
    kategoria: parseCategoryFilter(params.kategoria),
    q: parseSearchQuery(params.q),
    miejscowosc: parseTownFilter(params.miejscowosc),
    gmina: parseCommuneFilter(params.gmina),
  };
}

function foldPolish(value: string): string {
  return value
    .toLocaleLowerCase("pl-PL")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l");
}

function tokenMatchesHaystack(haystack: string, token: string): boolean {
  if (haystack.includes(token)) {
    return true;
  }

  // Polish listings often inflect the last letter: kosiarka → kosiarkę.
  if (token.length >= 5) {
    return haystack.includes(token.slice(0, -1));
  }

  return false;
}

export function jobMatchesSearch(job: Job, query: string): boolean {
  const tokens = foldPolish(query)
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return true;
  }

  const haystack = foldPolish(`${job.title} ${job.description}`);
  return tokens.every((token) => tokenMatchesHaystack(haystack, token));
}

export function jobMatchesTown(job: Job, town: TownFilter): boolean {
  if (town === "wszystkie") {
    return true;
  }

  const location = foldPolish(job.location);
  return TOWN_MATCHERS[town].some((name) => location.includes(foldPolish(name)));
}

export function jobMatchesCommune(job: Job, commune: CommuneFilter): boolean {
  if (commune === "wszystkie") {
    return true;
  }

  return job.commune === communeFilterToName(commune);
}

export function filterJobs(jobs: Job[], query: HomeQuery): Job[] {
  return jobs.filter(
    (job) =>
      jobMatchesSearch(job, query.q) &&
      jobMatchesTown(job, query.miejscowosc) &&
      jobMatchesCommune(job, query.gmina),
  );
}

export function hasActiveListFilters(query: HomeQuery): boolean {
  return (
    query.kategoria !== "Wszystkie" ||
    Boolean(query.q) ||
    query.miejscowosc !== "wszystkie" ||
    query.gmina !== "wszystkie"
  );
}

export function buildHomeHref(query: Partial<HomeQuery> = {}): string {
  const params = new URLSearchParams();
  const categorySlug = query.kategoria ? categoryToSlug(query.kategoria) : null;
  const search = query.q?.trim() ?? "";
  const town = query.miejscowosc ?? "wszystkie";
  const commune = query.gmina ?? "wszystkie";

  if (categorySlug) {
    params.set("kategoria", categorySlug);
  }

  if (search) {
    params.set("q", search);
  }

  if (town !== "wszystkie") {
    params.set("miejscowosc", town);
  }

  if (commune !== "wszystkie") {
    params.set("gmina", commune);
  }

  const serialized = params.toString();
  return serialized ? `/?${serialized}` : "/";
}
