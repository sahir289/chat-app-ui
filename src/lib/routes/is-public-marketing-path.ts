/** Marketing/landing pages where the embeddable chat widget should load. */
export function isPublicMarketingPath(pathname: string): boolean {
  return !(
    pathname.startsWith("/platform-prime") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/super-admin") || pathname.startsWith("/embed")
  );
}
