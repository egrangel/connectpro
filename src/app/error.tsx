"use client";

import Link from "next/link";

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

/** Page-level failure inside the site shell (header and footer still render). */
export default function ErrorPage({ error, unstable_retry }: ErrorPageProps) {
  return (
    <div className="site-frame member-page">
      <div className="member-page-panel" role="alert">
        <h1 className="section-title">Não foi possível carregar esta página</h1>
        <p className="mt-3 max-w-prose text-sm leading-6 text-[var(--color-muted)]">
          Pode ser uma falha de conexão momentânea. Tente de novo; se continuar, volte mais tarde.
        </p>
        {error.digest && (
          <p className="mt-2 text-xs text-[var(--color-muted)]">Código para suporte: {error.digest}</p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" className="site-button" onClick={() => unstable_retry()}>
            Tentar de novo
          </button>
          <Link href="/" className="font-bold text-[var(--color-primary)] hover:underline">
            Ir para o início
          </Link>
        </div>
      </div>
    </div>
  );
}
