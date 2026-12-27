export const JOB_SORTS = ["najnowsze", "najwyzsza", "najnizsza"] as const;

export type JobSort = (typeof JOB_SORTS)[number];

export const JOB_SORT_OPTIONS: { value: JobSort; label: string }[] = [
  { value: "najnowsze", label: "Najnowsze" },
  { value: "najwyzsza", label: "Najwyższa cena" },
  { value: "najnizsza", label: "Najniższa cena" },
];

export function parseJobSort(value: string | string[] | undefined): JobSort {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim().toLocaleLowerCase("pl-PL") ?? "";

  if (raw === "najwyzsza" || raw === "najnizsza") {
    return raw;
  }

  return "najnowsze";
}

export function parseNumericPrice(price: string): number | null {
  const match = price.replace(/\s/g, "").replace(",", ".").match(/(\d+(?:\.\d+)?)/);
  if (!match) {
    return null;
  }

  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
}
