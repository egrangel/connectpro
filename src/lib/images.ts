const OPTIMIZABLE_HOST = /\.public\.blob\.vercel-storage\.com$/;

/**
 * Whether next/image may resize this source. Our Blob store and files under
 * /public are allowed by next.config; any other URL (an admin could paste one
 * in the branding settings) must be served untouched or next/image throws.
 */
export function canOptimizeImage(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZABLE_HOST.test(url.hostname);
  } catch {
    return false;
  }
}
