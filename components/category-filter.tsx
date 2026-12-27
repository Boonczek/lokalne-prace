import Link from "next/link";
import { FILTERS, type JobFilter } from "@/lib/categories";
import { CATEGORY_VISUALS, getFilterIcon } from "@/lib/category-visuals";
import type { HomeQuery } from "@/lib/home-query";
import { buildHomeHref } from "@/lib/home-query";

type CategoryFilterProps = {
  active: JobFilter;
  query: HomeQuery;
};

export function CategoryFilter({ active, query }: CategoryFilterProps) {
  return (
    <nav aria-label="Filtr kategorii">
      <ul className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((filter) => {
          const href = buildHomeHref({
            ...query,
            kategoria: filter,
          });
          const isActive = filter === active;
          const Icon = getFilterIcon(filter);
          const iconClassName =
            filter === "Wszystkie"
              ? isActive
                ? "text-white"
                : "text-stone-500"
              : isActive
                ? "text-white"
                : CATEGORY_VISUALS[filter].filterIconClassName;

          return (
            <li key={filter} className="shrink-0">
              <Link
                href={href}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-800 text-white shadow-sm"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
                }`}
              >
                <Icon className={`h-4 w-4 ${iconClassName}`} aria-hidden="true" />
                {filter}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
