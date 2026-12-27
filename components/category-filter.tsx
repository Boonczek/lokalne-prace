import Link from "next/link";
import { FILTERS, categoryToSlug, type JobFilter } from "@/lib/categories";

type CategoryFilterProps = {
  active: JobFilter;
};

export function CategoryFilter({ active }: CategoryFilterProps) {
  return (
    <nav aria-label="Filtr kategorii">
      <ul className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const slug = categoryToSlug(filter);
          const href = slug ? `/?kategoria=${slug}` : "/";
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
