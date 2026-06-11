/**
 * Super Admin user list — filter values and mapping to GET /api/super-admin/users query params.
 * Operational "active" matches backend: verified email, user enabled, company active and not suspended.
 */

export type SuperAdminUsersRoleFilter = "all" | "ADMIN" | "AGENT";

/** Operational access (not raw DB flag). */
export type SuperAdminUsersOperationalFilter = "all" | "active" | "inactive";

export type SuperAdminUsersPlanFilter = "all" | "pro" | "free";

const ROLE_VALUES = new Set<string>(["ADMIN", "AGENT"]);

export function parseRoleFilterFromUrl(value: string | null): SuperAdminUsersRoleFilter {
  if (!value) return "all";
  const upper = value.toUpperCase();
  if (ROLE_VALUES.has(upper)) {
    return upper as "ADMIN" | "AGENT";
  }
  return "all";
}

export function parseOperationalFilterFromUrl(isActiveParam: string | null): SuperAdminUsersOperationalFilter {
  if (!isActiveParam) return "all";
  const v = isActiveParam.toLowerCase();
  if (v === "true") return "active";
  if (v === "false") return "inactive";
  return "all";
}

export function parsePlanFilterFromUrl(isProParam: string | null): SuperAdminUsersPlanFilter {
  if (!isProParam) return "all";
  const v = isProParam.toLowerCase();
  if (v === "true") return "pro";
  if (v === "false") return "free";
  return "all";
}

export function operationalFilterToApiIsActive(
  filter: SuperAdminUsersOperationalFilter
): boolean | undefined {
  if (filter === "all") return undefined;
  return filter === "active";
}

export function planFilterToApiIsPro(filter: SuperAdminUsersPlanFilter): boolean | undefined {
  if (filter === "all") return undefined;
  return filter === "pro";
}

export function roleFilterToApiRole(
  filter: SuperAdminUsersRoleFilter
): "ADMIN" | "AGENT" | undefined {
  if (filter === "all") return undefined;
  return filter;
}

/** Write list filters into URLSearchParams (omits "all" / empty). */
export function syncUsersListFiltersToSearchParams(
  params: URLSearchParams,
  filters: {
    role: SuperAdminUsersRoleFilter;
    operational: SuperAdminUsersOperationalFilter;
    plan: SuperAdminUsersPlanFilter;
  }
): URLSearchParams {
  const next = new URLSearchParams(params.toString());
  next.delete("role");
  next.delete("isActive");
  next.delete("isPro");
  next.delete("startDate");
  next.delete("endDate");

  if (filters.role !== "all") {
    next.set("role", filters.role);
  }
  if (filters.operational !== "all") {
    next.set("isActive", filters.operational === "active" ? "true" : "false");
  }
  if (filters.plan !== "all") {
    next.set("isPro", filters.plan === "pro" ? "true" : "false");
  }
  return next;
}

export type SuperAdminUsersListUrlFilters = {
  role: SuperAdminUsersRoleFilter;
  operational: SuperAdminUsersOperationalFilter;
  plan: SuperAdminUsersPlanFilter;
};

/** Current filter values encoded in the page URL (search is handled separately). */
export function readUsersListFiltersFromSearchParams(params: URLSearchParams): SuperAdminUsersListUrlFilters {
  return {
    role: parseRoleFilterFromUrl(params.get("role")),
    operational: parseOperationalFilterFromUrl(params.get("isActive")),
    plan: parsePlanFilterFromUrl(params.get("isPro")),
  };
}

export function hasAnyUsersListFilter(filters: {
  role: SuperAdminUsersRoleFilter;
  operational: SuperAdminUsersOperationalFilter;
  plan: SuperAdminUsersPlanFilter;
  searchTrimmed: string;
}): boolean {
  return (
    filters.role !== "all" ||
    filters.operational !== "all" ||
    filters.plan !== "all" ||
    filters.searchTrimmed.length > 0
  );
}
