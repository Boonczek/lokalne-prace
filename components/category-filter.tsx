import Link from "next/link";
import { FILTERS, type JobFilter } from "@/lib/categories";
import { buildHomeHref, type TownFilter } from "@/lib/home-query";

type CategoryFilterProps = {
  active: JobFilter;
  query?: string;
  town?: TownFilter;
};

export function CategoryFilter({
  active,
  query = "",
  town = "wszystkie",
}: CategoryFilterProps) {
  return (
    <nav aria-label="Filtr kategorii">
      <ul className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const href = buildHomeHref({
            kategoria: filter,
            q: query,
            miejscowosc: town,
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
