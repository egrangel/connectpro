interface ReviewedSealProps {
  /** Cards use the compact form; the listing header shows the full sentence. */
  size?: "compact" | "full";
}

/**
 * The network's mark of curation, drawn from the emblem's gilded ring and its
 * flame. It states exactly what happens (an admin reviewed the listing before
 * it went live) and never "verified": nobody checks credentials.
 */
export function ReviewedSeal({ size = "compact" }: ReviewedSealProps) {
  return (
    <span className={`reviewed-seal reviewed-seal--${size}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="reviewed-seal-mark">
        <circle cx="12" cy="12" r="10" className="reviewed-seal-ring" />
        <circle cx="12" cy="12" r="7.25" className="reviewed-seal-inner" />
        <path d="m8.6 12.2 2.3 2.3 4.6-4.9" className="reviewed-seal-check" />
        <circle cx="19.2" cy="4.8" r="2.1" className="reviewed-seal-flame" />
      </svg>
      {size === "full" ? "Revisado pela administração da rede" : "Revisado pela rede"}
    </span>
  );
}
