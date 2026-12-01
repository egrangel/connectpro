import { authHref } from "@/modules/auth/destination";
import Link from "next/link";
import { after } from "next/server";
import { HeroBanner } from "@/components/site/HeroBanner";
import { DirectoryCategories, DirectorySearch, SortOptions } from "@/components/search/SearchFilters";
import { ListingCard } from "@/components/listings/ListingCard";
import { searchTerms } from "@/lib/text";
import { countPublishedByCategory, listActiveCategories } from "@/modules/categories/service";
import { listingQuerySchema } from "@/modules/listings/schema";
import { searchPublishedListings } from "@/modules/listings/service";
import { recordSearchTerms } from "@/modules/reports/service";
import { getSiteConfig } from "@/modules/settings/service";

/** Below this many published listings the home invites people to advertise. */
const YOUNG_DIRECTORY_THRESHOLD = 10;

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pageHref(
  params: Record<string, string | string[] | undefined>,
  page: number,
): string {
  const next = new URLSearchParams();
  for (const key of ["q", "category", "sort"]) {
    const value = params[key];
    if (typeof value === "string" && value) next.set(key, value);
  }
  if (page > 1) next.set("page", String(page));
  const qs = next.toString();
  return qs ? `/?${qs}#listagens` : "/#listagens";
}

interface EmptyResultsProps {
  query?: string;
  isFiltered: boolean;
}

const emptyLinkClass =
  "mt-5 inline-flex rounded-[var(--radius)] border border-[var(--color-line)] bg-white/80 px-4 py-2 text-sm font-bold text-[var(--color-primary)] transition hover:bg-white";

// Three different situations share this slot: the directory has nothing
// published yet, a search matched nothing, or a category is still empty.
// Each gets its own message and the one action that moves the visitor on.
function EmptyResults({ query, isFiltered }: EmptyResultsProps) {
  const seeAll = { href: "/#listagens", label: "Ver todos os profissionais" };
  const { title, hint, action } = !isFiltered
    ? {
        title: "Ainda não há profissionais publicados.",
        hint: "Presta algum serviço? Crie sua conta e cadastre seu anúncio. Ele aparece aqui depois de aprovado.",
        action: { href: authHref("/register", "/my-listings/new"), label: "Criar conta e anunciar" },
      }
    : query
      ? {
          title: `Nada encontrado para “${query}”.`,
          hint: "Confira a grafia ou busque pelo nome do serviço, como “eletricista” ou “aulas”.",
          action: seeAll,
        }
      : {
          title: "Ainda não há profissionais nesta categoria.",
          hint: "Veja os profissionais das outras categorias.",
          action: seeAll,
        };

  return (
    <div className="directory-empty">
      <p className="font-bold text-[var(--color-text)]">{title}</p>
      <p className="mt-2 max-w-md text-sm leading-6">{hint}</p>
      <Link href={action.href} className={emptyLinkClass}>
        {action.label}
      </Link>
    </div>
  );
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = listingQuerySchema.parse({
    q: typeof params.q === "string" ? params.q : undefined,
    category: typeof params.category === "string" ? params.category : undefined,
    sort: params.sort,
    page: params.page,
  });

  // Search report (admin). Counted on page 1 only, so paging through results
  // does not inflate a term, and after the response so it never delays it.
  if (query.q && query.page === 1) {
    const terms = searchTerms(query.q);
    after(() => recordSearchTerms(terms));
  }

  // Searching, filtering or paging: the visitor is past the introduction, so
  // the page leads with the search and the results.
  const isBrowsing = Boolean(query.q || query.category || query.sort !== "recent" || query.page > 1);

  const [config, categories, results, categoryCounts] = await Promise.all([
    getSiteConfig(),
    listActiveCategories(),
    searchPublishedListings(query),
    isBrowsing ? Promise.resolve(null) : countPublishedByCategory(),
  ]);

  const { reviewsEnabled } = config.features;

  // The banner returns only with the network's own photography: the bundled
  // default art (/branding/…) is illustrative and read as stock.
  const ownSlides = config.banner.slides.filter(
    (slide) => slide.imageKey && !slide.imageKey.startsWith("/branding/"),
  );
  const hasBanner = !isBrowsing && config.banner.enabled && ownSlides.length > 0;
  // With zero listings the empty state already carries this invitation.
  const isYoungDirectory = !isBrowsing && results.total > 0 && results.total < YOUNG_DIRECTORY_THRESHOLD;
  const advertiseHref = authHref("/register", "/my-listings/new");
  const ResultsHeading = isBrowsing ? "h1" : "h2";

  return (
    <>
      {!isBrowsing && (
        <section className="directory-opening" aria-labelledby="opening-title">
          <div className="site-frame directory-opening-inner">
            <div className="directory-opening-copy">
              <h1 id="opening-title" className="display-title">
                Encontre profissionais<br className="directory-title-break" /> da nossa rede.
              </h1>
              <p>
                Serviços da nossa comunidade, com anúncios revisados pela administração
                e contato direto com quem faz.
              </p>
              <DirectorySearch query={query} />
            </div>
            <div className="directory-orbit" aria-hidden="true">
              <div className="directory-orbit-scene">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </section>
      )}
      {hasBanner && (
        <div className="site-frame">
          <HeroBanner banner={{ ...config.banner, slides: ownSlides }} />
        </div>
      )}

      <section id="listagens" className="site-frame directory-section" aria-labelledby="directory-title">
        {isBrowsing && (
          <div className="directory-entry">
            <DirectorySearch key={query.q ?? ""} query={query} />
          </div>
        )}
        <div className="directory-layout">
          {categories.length > 0 && (
            <DirectoryCategories categories={categories} query={query} counts={categoryCounts} />
          )}
          <div className="min-w-0">
            <div className="directory-results-heading">
              <div>
                <ResultsHeading id="directory-title" className="section-title">
                  {query.q ? `Resultados para “${query.q}”` : "Profissionais da rede"}
                </ResultsHeading>
                <p className="mt-1 text-sm font-semibold text-[var(--color-muted)]">
                  {results.total} {results.total === 1 ? "anúncio" : "anúncios"}
                </p>
              </div>
              {reviewsEnabled && results.total > 1 && <SortOptions query={query} />}
            </div>

            <div className="directory-result-content" key={JSON.stringify(query)}>
              {results.items.length === 0 ? (
                <EmptyResults query={query.q} isFiltered={Boolean(query.q || query.category)} />
              ) : (
                <div className="directory-results">
                  {results.items.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      showRating={reviewsEnabled}
                    />
                  ))}
                </div>
              )}
            </div>

            {results.pageCount > 1 && (
              <nav
                aria-label="Paginação"
                className="mt-12 flex items-center justify-center gap-3 text-sm"
              >
                {results.page > 1 && (
                  <Link
                    href={pageHref(params, results.page - 1)}
                    className="rounded-[var(--radius)] border border-[var(--color-line)] bg-white/80 px-4 py-2 font-bold transition hover:bg-white"
                  >
                    Anterior
                  </Link>
                )}
                <span className="text-[var(--color-muted)]">
                  Página {results.page} de {results.pageCount}
                </span>
                {results.page < results.pageCount && (
                  <Link
                    href={pageHref(params, results.page + 1)}
                    className="rounded-[var(--radius)] border border-[var(--color-line)] bg-white/80 px-4 py-2 font-bold transition hover:bg-white"
                  >
                    Próxima
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </section>

      {isYoungDirectory && (
        <section className="site-frame directory-invite" aria-labelledby="invite-title">
          <h2 id="invite-title" className="section-title">A rede está começando.</h2>
          <p>
            Presta algum serviço? Seja um dos primeiros a anunciar. A administração revisa o anúncio e
            ele entra no ar para toda a comunidade.
          </p>
          <Link href={advertiseHref} className="site-button">Anunciar meu serviço</Link>
        </section>
      )}
    </>
  );
}
