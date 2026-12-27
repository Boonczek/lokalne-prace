export const JOB_CATEGORIES = ["Ogród", "Sprzątanie", "Naprawy", "Inne"] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

export const FILTERS = ["Wszystkie", ...JOB_CATEGORIES] as const;

export type JobFilter = (typeof FILTERS)[number];

export const CATEGORY_SLUGS: Record<JobCategory, string> = {
  Ogród: "ogrod",
  Sprzątanie: "sprzatanie",
  Naprawy: "naprawy",
  Inne: "inne",
};

const SLUG_TO_CATEGORY: Record<string, JobCategory> = {
  ogrod: "Ogród",
  sprzatanie: "Sprzątanie",
  naprawy: "Naprawy",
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
