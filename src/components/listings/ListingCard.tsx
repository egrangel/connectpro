import Image from "next/image";
import Link from "next/link";
import { canOptimizeImage } from "@/lib/images";
import { ReviewedSeal } from "@/components/site/ReviewedSeal";
import { StarRating } from "@/components/ui/StarRating";
import { WhatsappIcon } from "@/components/ui/contact-icons";
import { normalizeContactPhone } from "@/modules/listings/contact-phone";
import type { PublicListing } from "@/modules/listings/service";

interface ListingCardProps {
  listing: PublicListing;
  /** Hidden when the admin turns the review system off (Configurações). */
  showRating?: boolean;
}

/**
 * One listing in the directory. The title link covers the card; the WhatsApp
 * action sits outside it (links can't nest), so the most common path, "message
 * this person", is one tap from the results.
 */
export function ListingCard({ listing, showRating = true }: ListingCardProps) {
  const cover = listing.photos[0];
  const whatsappDigits = normalizeContactPhone(listing.contactWhatsapp);

  return (
    <article className="listing-preview">
      {cover && (
        <div className="listing-preview-media">
          <Image
            src={cover.storageKey}
            alt={cover.altText ?? ""}
            fill
            sizes="(min-width: 48rem) 22rem, 100vw"
            unoptimized={!canOptimizeImage(cover.storageKey)}
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 py-3">
        <p className="text-sm text-[var(--color-muted)]">
          {listing.category.name}{listing.city && ` · ${listing.city}`}
        </p>
        <h3>
          <Link href={`/p/${listing.slug}`} className="listing-preview-link">
            {listing.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm leading-6 text-[var(--color-muted)]">{listing.description}</p>
        {showRating && (
          <div className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
            {listing.ratingCount > 0 ? (
              <>
                <StarRating value={listing.ratingAvg} />
                <span className="font-semibold">{listing.ratingAvg.toFixed(1)} ({listing.ratingCount})</span>
              </>
            ) : "Sem avaliações"}
          </div>
        )}
        <div className="listing-preview-footer">
          <ReviewedSeal />
          {whatsappDigits && (
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="listing-preview-whatsapp"
              aria-label={`Chamar ${listing.title} no WhatsApp`}
            >
              <WhatsappIcon className="h-5 w-5" />
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
