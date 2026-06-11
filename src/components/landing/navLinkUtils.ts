export function hashFromHref(href: string): string | null {
  const i = href.indexOf("#");
  return i === -1 ? null : href.slice(i);
}

export function pathFromHref(href: string): string {
  const i = href.indexOf("#");
  const raw = i === -1 ? href : href.slice(0, i);
  return raw === "" ? "/" : raw;
}

export function isNavLinkActive(href: string, pathname: string, locationHash: string): boolean {
  const fragment = hashFromHref(href);
  if (fragment !== null) {
    const pathOnly = pathFromHref(href);
    if (pathname !== pathOnly) return false;
    const h = locationHash || "";
    return h === fragment || h === decodeURIComponent(fragment);
  }
  /* Home: "/" must not use startsWith("/") — that matches every route. Active only at `/` with no section hash. */
  if (href === "/") {
    if (pathname !== "/") return false;
    const h = locationHash || "";
    return h === "" || h === "#";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
