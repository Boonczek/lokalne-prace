import { categoryToSlug, type JobFilter } from "@/lib/categories";
import { COMMUNE_FILTERS, type CommuneFilter } from "@/lib/communes";
import { TOWN_FILTERS, type TownFilter } from "@/lib/home-query";

type JobSearchFiltersProps = {
  query: string;
  town: TownFilter;
  commune: CommuneFilter;
  category: JobFilter;
};

const fieldClassName =
  "mt-1.5 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

export function JobSearchFilters({ query, town, commune, category }: JobSearchFiltersProps) {
  const categorySlug = categoryToSlug(category);

  return (
    <form
      action="/"
      method="get"
      className="space-y-3 rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5"
    >
      {categorySlug ? <input type="hidden" name="kategoria" value={categorySlug} /> : null}

      <label className="block text-sm font-medium text-stone-800">
        Szukaj ogłoszeń
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Np. szafa, kosiarka"
          autoComplete="off"
          className={fieldClassName}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-800">
          Gmina
          <select name="gmina" defaultValue={commune} className={fieldClassName}>
            {COMMUNE_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-stone-800">
          Miejscowość
          <select name="miejscowosc" defaultValue={town} className={fieldClassName}>
            {TOWN_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="submit"
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-800 px-5 text-base font-semibold text-white transition hover:bg-emerald-900"
      >
        Filtruj
      </button>
    </form>
  );
}
