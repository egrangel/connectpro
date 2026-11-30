import Link from "next/link";
import type { Metadata } from "next";
import { DirectorySearch } from "@/components/search/SearchFilters";
import { listingQuerySchema } from "@/modules/listings/schema";

export const metadata: Metadata = { title: "Página não encontrada" };

/**
 * Most visitors land here from an old link shared on WhatsApp, usually to a
 * listing that was archived. Say that plainly and hand them the search.
 */
export default function NotFound() {
  return (
    <div className="site-frame member-page">
      <div className="member-page-panel">
        <h1 className="section-title">Não encontramos esta página</h1>
        <p className="mt-3 max-w-prose text-sm leading-6 text-[var(--color-muted)]">
          Se você chegou por um link de anúncio, ele pode ter saído do ar ou mudado de endereço.
          Busque o profissional pelo nome ou pelo serviço.
        </p>
        <div className="mt-6">
          <DirectorySearch query={listingQuerySchema.parse({})} />
        </div>
        <Link href="/#listagens" className="site-button mt-6">
          Ver todos os profissionais
        </Link>
      </div>
    </div>
  );
}
