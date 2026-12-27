import Link from "next/link";
import { LISTING_TYPE_FILTER_OPTIONS, type ListingTypeFilter } from "@/lib/listing-types";
import { buildHomeHref, type HomeQuery } from "@/lib/home-query";

type ListingTypeTabsProps = {
  query: HomeQuery;
};

export function ListingTypeTabs({ query }: ListingTypeTabsProps) {
  return (
    <nav aria-label="Typ ogłoszenia">
      <ul className="grid grid-cols-3 gap-2">
        {LISTING_TYPE_FILTER_OPTIONS.map((option) => {
          const href = buildHomeHref({
            ...query,
            typ: option.value,
          });
          const isActive = query.typ === option.value;

          return (
            <li key={option.value}>
              <Link
                href={href}
                className={`inline-flex min-h-11 w-full items-center justify-center rounded-full px-2 text-center text-xs font-semibold leading-tight transition sm:text-sm ${
                  isActive
                    ? "bg-emerald-800 text-white shadow-sm"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
                }`}
              >
                {option.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export type { ListingTypeFilter };
