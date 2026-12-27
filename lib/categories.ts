export const JOB_CATEGORIES = [
  "Ogród",
  "Sprzątanie",
  "Naprawy",
  "Kosmetyka",
  "Zwierzęta",
  "Opieka",
  "Transport",
  "Korepetycje",
  "Inne",
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

export const FILTERS = ["Wszystkie", ...JOB_CATEGORIES] as const;

export type JobFilter = (typeof FILTERS)[number];

export const CATEGORY_SLUGS: Record<JobCategory, string> = {
  Ogród: "ogrod",
  Sprzątanie: "sprzatanie",
  Naprawy: "naprawy",
  Kosmetyka: "kosmetyka",
  Zwierzęta: "zwierzeta",
  Opieka: "opieka",
  Transport: "transport",
  Korepetycje: "korepetycje",
  Inne: "inne",
};

const SLUG_TO_CATEGORY: Record<string, JobCategory> = {
  ogrod: "Ogród",
  sprzatanie: "Sprzątanie",
  naprawy: "Naprawy",
  kosmetyka: "Kosmetyka",
  zwierzeta: "Zwierzęta",
  opieka: "Opieka",
  transport: "Transport",
  korepetycje: "Korepetycje",
  inne: "Inne",
};

export function parseCategoryFilter(value: string | string[] | undefined): JobFilter {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || raw === "wszystkie") {
    return "Wszystkie";
  }

  return SLUG_TO_CATEGORY[raw] ?? "Wszystkie";
}

export function categoryToSlug(category: JobFilter): string | null {
  if (category === "Wszystkie") {
    return null;
  }

  return CATEGORY_SLUGS[category];
}

export function isJobCategory(value: string): value is JobCategory {
  return (JOB_CATEGORIES as readonly string[]).includes(value);
}
