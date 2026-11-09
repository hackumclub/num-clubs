// Production uses an explicit, trusted origin; local development supports any port.
export function getAuthSiteUrl(requestOrigin?: string | null): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    const url = new URL(configured);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
      throw new Error("INVALID_SITE_URL");
    }
    return url.origin;
  }
  if (process.env.NODE_ENV !== "production" && requestOrigin) {
    const url = new URL(requestOrigin);
    if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && ["http:", "https:"].includes(url.protocol)) {
      return url.origin;
    }
  }
  throw new Error("SITE_URL_NOT_CONFIGURED");
}
