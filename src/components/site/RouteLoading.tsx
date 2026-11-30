interface RouteLoadingProps {
  /** Admin pages sit inside the admin rail, without the public site frame. */
  inAdmin?: boolean;
}

const LINE_WIDTHS = ["60%", "92%", "84%", "70%"] as const;

/**
 * Shown the instant a link is clicked, while the server renders the next page.
 * Without it the previous page stays frozen until the response arrives.
 */
export function RouteLoading({ inAdmin = false }: RouteLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={inAdmin ? "route-loading" : "site-frame route-loading directory-section"}
    >
      <span className="sr-only">Carregando…</span>
      <div className="route-loading-bar route-loading-title" aria-hidden="true" />
      {LINE_WIDTHS.map((width) => (
        <div key={width} className="route-loading-bar" style={{ width }} aria-hidden="true" />
      ))}
    </div>
  );
}
