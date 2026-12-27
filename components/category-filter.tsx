import Link from "next/link";
import { FILTERS, type JobFilter } from "@/lib/categories";
import type { CommuneFilter } from "@/lib/communes";
import { buildHomeHref, type TownFilter } from "@/lib/home-query";

type CategoryFilterProps = {
  active: JobFilter;
  query?: string;
  town?: TownFilter;
  commune?: CommuneFilter;
};

export function CategoryFilter({
  active,
  query = "",
  town = "wszystkie",
  commune = "wszystkie",
}: CategoryFilterProps) {
  return (
    <nav aria-label="Filtr kategorii">
      <ul className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const href = buildHomeHref({
            kategoria: filter,
            q: query,
            miejscowosc: town,
            gmina: commune,
          });
          const isActive = filter === active;

          return (
            <li key={filter}>
              <Link
                href={href}
                className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-800 text-white shadow-sm"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
                }`}
              >
                {filter}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
