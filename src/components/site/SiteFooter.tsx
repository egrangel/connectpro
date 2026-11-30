import Image from "next/image";
import type { BrandingConfig } from "@/modules/settings/schema";

interface SiteFooterProps {
  branding: BrandingConfig;
}

const footerLinkClass =
  "font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline";

export function SiteFooter({ branding }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-frame site-footer-inner text-sm text-[var(--color-muted)]">
        <div>
          <p className="section-title text-[var(--color-text)]">{branding.siteName}</p>
          {branding.footerText && <p className="mt-2 max-w-2xl leading-6">{branding.footerText}</p>}
          <p className="mt-4 text-xs">
            <a href="https://wapit.com.br" target="_blank" rel="noopener" className="underline-offset-4 hover:text-[var(--color-primary)] hover:underline">
              desenvolvido por wapit
            </a>
          </p>
        </div>
        {/* Whose network this is, with the church's own emblem. */}
        <div className="site-footer-church">
          <Image src="/branding/ipr-maringa-emblem.png" alt="" width={56} height={56} className="h-14 w-14 object-contain" />
          <p className="text-xs leading-5">
            Uma rede da{" "}
            <a href="https://www.iprmaringa.com.br/" target="_blank" rel="noopener noreferrer" className={footerLinkClass}>
              1ª Igreja Presbiteriana Renovada de Maringá
            </a>
            <br />
            <a href="https://www.instagram.com/rede.connectupp/" target="_blank" rel="noopener noreferrer" className={footerLinkClass}>
              @rede.connectupp no Instagram
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
