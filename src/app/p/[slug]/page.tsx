import { formatContactPhone, normalizeContactPhone } from "@/modules/listings/contact-phone";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PhotoCarousel } from "@/components/listings/PhotoCarousel";
import { ReviewsSection } from "@/components/reviews/ReviewsSection";
import {
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  WebsiteIcon,
  WhatsappIcon,
} from "@/components/ui/contact-icons";
import { StarRating } from "@/components/ui/StarRating";
import { ReviewedSeal } from "@/components/site/ReviewedSeal";
import { instagramProfileUrl } from "@/modules/listings/instagram";
import { getCurrentUser } from "@/lib/auth/session";
import { getPublishedListingBySlug } from "@/modules/listings/service";
import { resolveReviewError } from "@/modules/reviews/review-errors";
import { getSiteFeatures } from "@/modules/settings/service";
import {
  getUserReviewForListing,
  getVisibleReviews,
} from "@/modules/reviews/service";

type VisibleReview = Awaited<ReturnType<typeof getVisibleReviews>>[number];

interface ListingPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ reviewError?: string }>;
}

export async function generateMetadata({ params }: ListingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getPublishedListingBySlug(slug);
  if (!listing) return {};
  return {
    title: `${listing.title} - ${listing.category.name}`,
    description: listing.description.slice(0, 160),
  };
}

interface ContactRowProps {
  icon: ReactNode;
  label: string;
  value: string;
  href: string;
}

const contactRowClass =
  "group flex items-center gap-3 rounded-[var(--radius)] border border-[var(--color-line)] bg-white/72 p-3 transition hover:border-[var(--color-primary)] hover:bg-white";

function ContactRow({ icon, label, value, href }: ContactRowProps) {
  // Web links leave the site, so they open in a new tab — losing the listing to
  // web.whatsapp.com is how people lose the professional they just found.
  // tel: and mailto: hand off to an app instead of navigating, and a new tab
  // there would just sit blank behind the dialer or mail client.
  const opensInNewTab = /^https?:/i.test(href);

  return (
    <a
      href={href}
      className={contactRowClass}
      {...(opensInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span className="shrink-0 text-[var(--color-primary)]">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs font-bold uppercase text-[var(--color-muted)]">
          {label}
        </span>
        <span className="block truncate font-bold text-[var(--color-primary)] group-hover:underline">
          {value}
        </span>
      </span>
    </a>
  );
}

export default async function ListingPage({ params, searchParams }: ListingPageProps) {
  const [{ slug }, { reviewError: rawReviewError }] = await Promise.all([params, searchParams]);
  const reviewError = resolveReviewError(rawReviewError) ?? undefined;
  // Independent reads go out together: each one is a database round trip.
  const [listing, user, { reviewsEnabled }] = await Promise.all([
    getPublishedListingBySlug(slug),
    getCurrentUser(),
    getSiteFeatures(),
  ]);
  if (!listing) notFound();
  // With the review system off, skip the queries entirely — nothing renders.
  const [reviews, ownReview] = await Promise.all([
    reviewsEnabled ? getVisibleReviews(listing.id) : Promise.resolve<VisibleReview[]>([]),
    reviewsEnabled && user
      ? getUserReviewForListing(listing.id, user.id)
      : Promise.resolve(null),
  ]);

  const whatsappDigits = normalizeContactPhone(listing.contactWhatsapp);
  const phoneDigits = normalizeContactPhone(listing.contactPhone);

  const iconClass = "h-6 w-6";
  const contactEntries: Array<ContactRowProps | null> = [
    whatsappDigits && listing.contactWhatsapp
      ? {
          icon: <WhatsappIcon className={iconClass} />,
          label: "Chamar no WhatsApp",
          value: formatContactPhone(whatsappDigits),
          href: `https://wa.me/${whatsappDigits}`,
        }
      : null,
    phoneDigits && listing.contactPhone
      ? {
          icon: <PhoneIcon className={iconClass} />,
          label: "Ligar",
          value: formatContactPhone(phoneDigits),
          href: `tel:+${phoneDigits}`,
        }
      : null,
    listing.contactEmail
      ? {
          icon: <MailIcon className={iconClass} />,
          label: "Enviar e-mail",
          value: listing.contactEmail,
          href: `mailto:${listing.contactEmail}`,
        }
      : null,
    listing.instagram
      ? {
          icon: <InstagramIcon className={iconClass} />,
          label: "Ver no Instagram",
          value: `@${listing.instagram}`,
          href: instagramProfileUrl(listing.instagram),
        }
      : null,
    listing.websiteUrl
      ? {
          icon: <WebsiteIcon className={iconClass} />,
          label: "Abrir site",
          value: listing.websiteUrl.replace(/^https?:\/\//i, "").replace(/\/$/, ""),
          href: listing.websiteUrl,
        }
      : null,
  ];
  const contacts = contactEntries.filter(
    (contact): contact is ContactRowProps => contact !== null,
  );

  return (
    <article className="site-frame listing-profile">
      <nav aria-label="Você está em" className="mb-5 text-sm font-semibold text-[var(--color-muted)]">
        <Link href="/" className="hover:text-[var(--color-primary)]">Início</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/?category=${listing.category.slug}#listagens`} className="hover:text-[var(--color-primary)]">
          {listing.category.name}
        </Link>
      </nav>

      <header className="mb-8 border-b border-[var(--color-line)] pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="display-title mt-3">{listing.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[var(--color-muted)]">
              <ReviewedSeal size="full" />
              <span className="font-semibold">{listing.category.name}</span>
              {listing.city && <span className="font-semibold">{listing.city}</span>}
              {reviewsEnabled && (
                <span className="flex items-center gap-1.5 font-semibold">
                  <StarRating value={listing.ratingAvg} />
                  {listing.ratingCount > 0
                    ? `${listing.ratingAvg.toFixed(1)} · ${listing.ratingCount} ${
                        listing.ratingCount === 1 ? "avaliação" : "avaliações"
                      }`
                    : "Sem avaliações ainda"}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="listing-profile-grid">
        <aside className="listing-contact">
          <h2 className="mb-4 text-lg font-bold tracking-tight">Contato</h2>
          <div className="flex flex-col gap-3 text-sm">
            {contacts.map((contact) => (
              <ContactRow key={contact.label} {...contact} />
            ))}
            {contacts.length === 0 && (
              <p className="text-[var(--color-muted)]">Nenhum contato informado.</p>
            )}
          </div>
          {/* The seal in the header states the review; here, who does what. */}
          <p className="mt-4 text-xs leading-5 text-[var(--color-muted)]">
            O contato e a contratação são feitos direto com o profissional.
          </p>
        </aside>
        {listing.photos.length > 0 && <PhotoCarousel photos={listing.photos} title={listing.title} />}
        <section aria-label="Descrição" className="min-w-0">
          <h2 className="mb-3 text-lg font-bold tracking-tight">Sobre</h2>
          <p className="whitespace-pre-line leading-8 text-[var(--color-muted)]">
            {listing.description}
          </p>
        </section>

      </div>

      {reviewsEnabled && (
        <ReviewsSection
          listingId={listing.id}
          listingSlug={listing.slug}
          ratingAvg={listing.ratingAvg}
          ratingCount={listing.ratingCount}
          reviews={reviews}
          ownRating={ownReview?.rating ?? 0}
          ownComment={ownReview?.comment ?? ""}
          currentUserId={user?.id ?? null}
          error={reviewError}
        />
      )}
    </article>
  );
}
