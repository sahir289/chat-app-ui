/**
 * Post-login return URL: relative app paths only, prefix whitelist, no open redirects.
 */

export const RETURN_URL_QUERY = "returnUrl";

const MAX_RETURN_LEN = 2048;

/** Public routes users may return to after login (path prefix, before query). */
const ALLOWED_PATH_PREFIXES = ["/dashboard", "/platform-prime", "/super-admin"] as const;

function pathWithoutHash(pathWithOptionalHash: string): string {
  const i = pathWithOptionalHash.indexOf("#");
  return i === -1 ? pathWithOptionalHash : pathWithOptionalHash.slice(0, i);
}

/** Decode once when valid; otherwise keep string (e.g. query values already decoded by Next.js). */
function safeDecodeURIComponent(input: string): string {
  try {
    return decodeURIComponent(input.replace(/\+/g, " "));
  } catch {
    return input;
  }
}

/**
 * Validates a decoded path+query string for use as an internal redirect target.
 * Returns null if unsafe or disallowed.
 */
export function getSafeReturnPath(raw: string | null | undefined): string | null {
  if (raw == null || typeof raw !== "string") return null;

  let s = safeDecodeURIComponent(raw.trim());
  if (!s || s.length > MAX_RETURN_LEN) return null;

  s = pathWithoutHash(s).trim();
  if (!s || s.length > MAX_RETURN_LEN) return null;

  if (!s.startsWith("/") || s.startsWith("//")) return null;
  if (s.includes("\\") || s.includes("@")) return null;
  if (/[\u0000-\u001f\u007f]/.test(s)) return null;

  const lower = s.toLowerCase();
  if (lower.includes("javascript:") || lower.includes("data:")) return null;

  const pathOnly = s.split("?")[0] ?? "";
  if (
    pathOnly.startsWith("/auth/login") ||
    pathOnly.startsWith("/auth/register") ||
    pathOnly === "/auth"
  ) {
    return null;
  }

  const allowed = ALLOWED_PATH_PREFIXES.some(
    (p) => pathOnly === p || pathOnly.startsWith(`${p}/`),
  );
  if (!allowed) return null;

  return s;
}

/**
 * Builds `/auth/login?returnUrl=...` for the current or given location.
 * Omits `returnUrl` when the location is not an allowed post-login target.
 */
export function buildLoginRedirectHref(pathname?: string, search?: string | null): string {
  const path =
    pathname ??
    (typeof window !== "undefined" ? window.location.pathname : "/");
  const query =
    search !== undefined
      ? search ?? ""
      : typeof window !== "undefined"
        ? window.location.search
        : "";

  const pathWithQuery = `${path}${query}`;
  const safe = getSafeReturnPath(pathWithQuery);
  if (!safe) return "/auth/login";

  return `/auth/login?${RETURN_URL_QUERY}=${encodeURIComponent(safe)}`;
}

export function resolvePostLoginPath(
  returnUrlFromQuery: string | null | undefined,
  isSuperAdmin: boolean,
): string {
  const safe = getSafeReturnPath(returnUrlFromQuery ?? null);
  if (safe) return safe;
  return isSuperAdmin ? "/platform-prime" : "/dashboard";
}
