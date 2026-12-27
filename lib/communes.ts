export const JOB_COMMUNES = [
  "Gmina Wolsztyn",
  "Gmina Siedlec",
  "Gmina Przemęt",
  "Poza powiatem",
] as const;

export type JobCommune = (typeof JOB_COMMUNES)[number];

export const COMMUNE_FILTERS = [
  { value: "wszystkie", label: "Wszystkie gminy" },
  { value: "wolsztyn", label: "Gmina Wolsztyn" },
  { value: "siedlec", label: "Gmina Siedlec" },
  { value: "przemet", label: "Gmina Przemęt" },
] as const;

export type CommuneFilter = (typeof COMMUNE_FILTERS)[number]["value"];

const FILTER_TO_COMMUNE: Record<Exclude<CommuneFilter, "wszystkie">, JobCommune> = {
  wolsztyn: "Gmina Wolsztyn",
  siedlec: "Gmina Siedlec",
  przemet: "Gmina Przemęt",
};

export function isJobCommune(value: string): value is JobCommune {
  return (JOB_COMMUNES as readonly string[]).includes(value);
}

export function parseCommuneFilter(value: string | string[] | undefined): CommuneFilter {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim().toLocaleLowerCase("pl-PL") ?? "";

  if (raw === "wolsztyn" || raw === "siedlec" || raw === "przemet" || raw === "przemęt") {
    return raw === "przemęt" ? "przemet" : raw;
  }

  return "wszystkie";
}

export function communeFilterToName(filter: CommuneFilter): JobCommune | null {
  if (filter === "wszystkie") {
    return null;
  }

  return FILTER_TO_COMMUNE[filter];
}

export function formatJobLocation(location: string, commune?: string | null): string {
  const town = location.trim();
  const gmina = commune?.trim();

  if (!gmina) {
    return town;
  }

  return `${town} (${gmina})`;
}

export function formatCardLocation(location: string, commune?: string | null): string {
  const town = location.trim();
  const gmina = commune?.trim();

  if (!gmina) {
    return town;
  }

  return `${town}, ${gmina}`;
}
