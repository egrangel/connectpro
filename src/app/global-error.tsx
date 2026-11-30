"use client";

import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

/**
 * Replaces the root layout when the layout itself fails (for example the
 * settings read). No theme or branding is available here, so it uses the
 * built-in defaults from globals.css.
 */
export default function GlobalError({ error, unstable_retry }: GlobalErrorProps) {
  return (
    <html lang="pt-BR">
      <body className="min-h-full">
        <title>Instabilidade no site</title>
        <main className="site-frame member-page">
          <div className="member-page-panel" role="alert">
            <h1 className="section-title">O site está com instabilidade</h1>
            <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
              Tente de novo em alguns instantes.
            </p>
            {error.digest && (
              <p className="mt-2 text-xs text-[var(--color-muted)]">Código para suporte: {error.digest}</p>
            )}
            <button type="button" className="site-button mt-6" onClick={() => unstable_retry()}>
              Tentar de novo
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
