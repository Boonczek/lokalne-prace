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
import {
  listingTypeFilterToName,
  parseListingTypeFilter,
  type ListingTypeFilter,
} from "@/lib/listing-types";
import { parseJobSort, parseNumericPrice, type JobSort } from "@/lib/sort";
import type { Job } from "@/lib/supabase";

export type TownFilter = string;

export type HomeQuery = {
  kategoria: JobFilter;
  q: string;
  miejscowosc: TownFilter;
  gmina: CommuneFilter;
  typ: ListingTypeFilter;
  sortuj: JobSort;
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
  return firstParam(value).trim();
}

export function parseHomeQuery(params: {
  kategoria?: string | string[];
  q?: string | string[];
  miejscowosc?: string | string[];
  gmina?: string | string[];
  typ?: string | string[];
  sortuj?: string | string[];
}): HomeQuery {
  return {
    kategoria: parseCategoryFilter(params.kategoria),
    q: parseSearchQuery(params.q),
    miejscowosc: parseTownFilter(params.miejscowosc),
    gmina: parseCommuneFilter(params.gmina),
    typ: parseListingTypeFilter(params.typ),
    sortuj: parseJobSort(params.sortuj),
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
  const needle = foldPolish(town.trim());
  if (!needle) {
    return true;
  }

  return foldPolish(job.location).includes(needle);
}

export function jobMatchesCommune(job: Job, commune: CommuneFilter): boolean {
  if (commune === "wszystkie") {
    return true;
  }

  return job.commune === communeFilterToName(commune);
}

export function jobMatchesListingType(job: Job, typ: ListingTypeFilter): boolean {
  const listingType = listingTypeFilterToName(typ);
  if (!listingType) {
    return true;
  }

  return job.listing_type === listingType;
}

export function sortJobs(jobs: Job[], sort: JobSort): Job[] {
  const copy = [...jobs];

  if (sort === "najnowsze") {
    return copy.sort(
      (left, right) =>
        new Date(right.refreshed_at).getTime() - new Date(left.refreshed_at).getTime(),
    );
  }

  return copy.sort((left, right) => {
    const leftPrice = parseNumericPrice(left.price);
    const rightPrice = parseNumericPrice(right.price);

    if (leftPrice === null && rightPrice === null) {
      return new Date(right.refreshed_at).getTime() - new Date(left.refreshed_at).getTime();
    }

    if (leftPrice === null) {
      return 1;
    }

    if (rightPrice === null) {
      return -1;
    }

    return sort === "najwyzsza" ? rightPrice - leftPrice : leftPrice - rightPrice;
  });
}

export function filterJobs(jobs: Job[], query: HomeQuery): Job[] {
  return sortJobs(
    jobs.filter(
      (job) =>
        jobMatchesSearch(job, query.q) &&
        jobMatchesTown(job, query.miejscowosc) &&
        jobMatchesCommune(job, query.gmina) &&
        jobMatchesListingType(job, query.typ),
    ),
    query.sortuj,
  );
}

export function hasActiveListFilters(query: HomeQuery): boolean {
  return (
    query.kategoria !== "Wszystkie" ||
    Boolean(query.q) ||
    Boolean(query.miejscowosc.trim()) ||
    query.gmina !== "wszystkie" ||
    query.typ !== "wszystkie"
  );
}

export function buildHomeHref(query: Partial<HomeQuery> = {}): string {
  const params = new URLSearchParams();
  const categorySlug = query.kategoria ? categoryToSlug(query.kategoria) : null;
  const search = query.q?.trim() ?? "";
  const town = query.miejscowosc?.trim() ?? "";
  const commune = query.gmina ?? "wszystkie";
  const typ = query.typ ?? "wszystkie";
  const sortuj = query.sortuj ?? "najnowsze";

  if (categorySlug) {
    params.set("kategoria", categorySlug);
  }

  if (search) {
    params.set("q", search);
  }

  if (town) {
    params.set("miejscowosc", town);
  }

  if (commune !== "wszystkie") {
    params.set("gmina", commune);
  }

  if (typ !== "wszystkie") {
    params.set("typ", typ);
  }

  if (sortuj !== "najnowsze") {
    params.set("sortuj", sortuj);
  }

  const serialized = params.toString();
  return serialized ? `/?${serialized}` : "/";
}
