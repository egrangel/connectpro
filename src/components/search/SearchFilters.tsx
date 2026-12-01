import Form from "next/form";
import Link from "next/link";
import type { Category } from "@prisma/client";
import type { ListingQuery } from "@/modules/listings/schema";

interface SearchFiltersProps {
  categories: Category[];
  query: ListingQuery;
  counts?: Map<string, number> | null;
}

function buildHref(query: ListingQuery, overrides: Partial<ListingQuery>): string {
  const merged = { ...query, ...overrides, page: 1 };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.category) params.set("category", merged.category);
  if (merged.sort !== "recent") params.set("sort", merged.sort);
  const qs = params.toString();
  return qs ? `/?${qs}#listagens` : "/#listagens";
}

/**
 * Search + filters as a GET form and links: state lives in the URL. `next/form`
 * submits through the client router (no full page reload) and still works
 * without JavaScript.
 */
export function DirectorySearch({ query }: Pick<SearchFiltersProps, "query">) {

  return (
    <Form action="/#listagens" role="search" className="directory-search">
        {query.category && <input type="hidden" name="category" value={query.category} />}
        {query.sort !== "recent" && <input type="hidden" name="sort" value={query.sort} />}
        <label className="sr-only" htmlFor="search-listings">Buscar profissionais</label>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
        </svg>
        <input
          id="search-listings"
          type="search"
          name="q"
          defaultValue={query.q ?? ""}
          placeholder="Serviço, nome ou cidade"
        />
        <button
          type="submit"
          className="site-button"
        >
          Buscar
        </button>
    </Form>
  );
}

export function DirectoryCategoryTabs({ categories, query, counts }: SearchFiltersProps) {
  if (!categories.length) return null;
  return (
    <nav aria-label="Categorias de profissionais" className="flex items-center gap-1.5">
      <Link href={buildHref(query, { category: undefined })} aria-current={!query.category ? "true" : undefined}>
        Todas as categorias
      </Link>
      {categories.map((category) => {
        const current = query.category === category.slug;
        const count = counts?.get(category.id) ?? 0;
        return (
          <Link
            key={category.id}
            href={buildHref(query, { category: current ? undefined : category.slug })}
            aria-current={current ? "true" : undefined}
          >
            {category.name}
            {counts && <span className="ml-1.5 text-xs tabular-nums">{count}<span className="sr-only"> {count === 1 ? "anúncio" : "anúncios"}</span></span>}
          </Link>
        );
      })}
    </nav>
  );
}

interface SortOptionsProps {
  query: ListingQuery;
}

const SORT_OPTIONS = [
  { value: "recent", label: "Recentes" },
  { value: "rating", label: "Melhor avaliados" },
] as const;

/** Sort order next to the result count. Render only when reviews are on:
 *  without ratings, "Recentes" is the only order left. */
export function SortOptions({ query }: SortOptionsProps) {
  return (
    <nav aria-label="Ordenar anúncios" className="flex flex-wrap items-center gap-1 text-sm">
      <span className="mr-1 text-[var(--color-muted)]">Ordenar:</span>
      {SORT_OPTIONS.map((option) => {
        const isActive = query.sort === option.value;
        return (
          <Link
            key={option.value}
            href={buildHref(query, { sort: option.value })}
            aria-current={isActive ? "true" : undefined}
            className={`rounded-full px-3 py-1.5 font-semibold transition ${
              isActive
                ? "bg-[color-mix(in_srgb,var(--color-accent)_18%,white)] text-[var(--color-text)]"
                : "text-[var(--color-muted)] hover:bg-white hover:text-[var(--color-text)]"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
