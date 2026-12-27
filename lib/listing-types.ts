export const LISTING_TYPES = ["Szukam pomocy", "Oferuję pomoc"] as const;

export type ListingType = (typeof LISTING_TYPES)[number];

export const LISTING_TYPE_FILTERS = ["wszystkie", "szukam", "oferuje"] as const;

export type ListingTypeFilter = (typeof LISTING_TYPE_FILTERS)[number];

export const LISTING_TYPE_FILTER_OPTIONS: {
  value: ListingTypeFilter;
  label: string;
}[] = [
  { value: "wszystkie", label: "Wszystkie" },
  { value: "szukam", label: "Szukam pomocy" },
  { value: "oferuje", label: "Oferuję pomoc" },
];

const FILTER_TO_TYPE: Record<Exclude<ListingTypeFilter, "wszystkie">, ListingType> = {
  szukam: "Szukam pomocy",
  oferuje: "Oferuję pomoc",
};

export function isListingType(value: string): value is ListingType {
  return (LISTING_TYPES as readonly string[]).includes(value);
}

export function parseListingTypeFilter(
  value: string | string[] | undefined,
): ListingTypeFilter {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim().toLocaleLowerCase("pl-PL") ?? "";

  if (raw === "szukam" || raw === "oferuje") {
    return raw;
  }

  return "wszystkie";
}

export function listingTypeFilterToName(
  filter: ListingTypeFilter,
): ListingType | null {
  if (filter === "wszystkie") {
    return null;
  }

  return FILTER_TO_TYPE[filter];
}
