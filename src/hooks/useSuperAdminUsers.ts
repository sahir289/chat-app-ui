import {
    startTransition,
    useCallback,
    useDeferredValue,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { SuperAdminUsersResponse } from "@/components/super-admin/types";
import {
    hasAnyUsersListFilter,
    operationalFilterToApiIsActive,
    planFilterToApiIsPro,
    readUsersListFiltersFromSearchParams,
    roleFilterToApiRole,
    syncUsersListFiltersToSearchParams,
    type SuperAdminUsersListUrlFilters,
    type SuperAdminUsersOperationalFilter,
    type SuperAdminUsersPlanFilter,
    type SuperAdminUsersRoleFilter,
} from "@/components/super-admin/superAdminUsersListConfig";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { authGet } from "@/utils/authClient";
import logger from "@/utils/logger";

const EMPTY_USERS_RESPONSE: SuperAdminUsersResponse = {
    users: [],
    pagination: {
        page: 1,
        limit: 100,
        total: 0,
        totalPages: 0,
    },
};

function buildListDescription(filters: SuperAdminUsersListUrlFilters): string {
    const parts: string[] = [];
    if (filters.plan === "pro") parts.push("Pro companies");
    else if (filters.plan === "free") parts.push("Free / trial companies");
    if (filters.role === "ADMIN") parts.push("admins");
    else if (filters.role === "AGENT") parts.push("agents");
    if (filters.operational === "active") parts.push("operationally active");
    else if (filters.operational === "inactive") parts.push("not fully active");
    if (parts.length === 0) {
        return "Manage all users across all companies";
    }
    return `Filtered: ${parts.join(" · ")}`;
}

export function useSuperAdminUsers() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [data, setData] = useState<SuperAdminUsersResponse | null>(null);
    const [initialLoading, setInitialLoading] = useState(true);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [pageSize, setPageSize] = useState(10);
    const hasLoadedOnce = useRef(false);

    const searchParamsString = searchParams.toString();
    const urlFilters = useMemo(
        () => readUsersListFiltersFromSearchParams(new URLSearchParams(searchParamsString)),
        [searchParamsString]
    );

    const deferredSearchQuery = useDeferredValue(searchQuery);
    const debouncedSearchQuery = useDebouncedValue(deferredSearchQuery.trim(), 350);

    const replaceUrlFilters = useCallback(
        (next: SuperAdminUsersListUrlFilters) => {
            const merged = syncUsersListFiltersToSearchParams(new URLSearchParams(), next);
            const qs = merged.toString();
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        },
        [pathname, router]
    );

    const getUrlFiltersSnapshot = useCallback(() => {
        return readUsersListFiltersFromSearchParams(new URLSearchParams(searchParamsString));
    }, [searchParamsString]);

    const setRoleFilter = useCallback(
        (role: SuperAdminUsersRoleFilter) => {
            replaceUrlFilters({ ...getUrlFiltersSnapshot(), role });
        },
        [getUrlFiltersSnapshot, replaceUrlFilters]
    );

    const setOperationalFilter = useCallback(
        (operational: SuperAdminUsersOperationalFilter) => {
            replaceUrlFilters({ ...getUrlFiltersSnapshot(), operational });
        },
        [getUrlFiltersSnapshot, replaceUrlFilters]
    );

    const setPlanFilter = useCallback(
        (plan: SuperAdminUsersPlanFilter) => {
            replaceUrlFilters({ ...getUrlFiltersSnapshot(), plan });
        },
        [getUrlFiltersSnapshot, replaceUrlFilters]
    );

    const clearAllFilters = useCallback(() => {
        startTransition(() => {
            setSearchQuery("");
        });
        router.replace(pathname, { scroll: false });
    }, [pathname, router]);

    const loadUsers = useCallback(async () => {
        try {
            if (hasLoadedOnce.current) {
                setLoading(true);
            } else {
                setInitialLoading(true);
            }

            const params = new URLSearchParams({
                page: "1",
                limit: "100",
            });

            const apiRole = roleFilterToApiRole(urlFilters.role);
            if (apiRole) {
                params.set("role", apiRole);
            }

            const apiIsActive = operationalFilterToApiIsActive(urlFilters.operational);
            if (apiIsActive !== undefined) {
                params.set("isActive", String(apiIsActive));
            }

            const apiIsPro = planFilterToApiIsPro(urlFilters.plan);
            if (apiIsPro !== undefined) {
                params.set("isPro", String(apiIsPro));
            }

            if (debouncedSearchQuery) {
                params.set("search", debouncedSearchQuery);
            }

            const result = await authGet<SuperAdminUsersResponse>(
                `/api/super-admin/users?${params.toString()}`
            );
            if (result.error) {
                throw new Error(result.error);
            }

            setData(result.data || EMPTY_USERS_RESPONSE);
            hasLoadedOnce.current = true;
        } catch (err) {
            logger.error("[super-admin/users] Failed to load users", err);
            setData(EMPTY_USERS_RESPONSE);
            hasLoadedOnce.current = true;
        } finally {
            setInitialLoading(false);
            setLoading(false);
        }
    }, [debouncedSearchQuery, urlFilters]);

    useEffect(() => {
        void loadUsers();
    }, [loadUsers]);

    const updateSearchQuery = useCallback((value: string) => {
        startTransition(() => {
            setSearchQuery(value);
        });
    }, []);

    const users = useMemo(() => data?.users || [], [data]);

    const hasActiveFilters = useMemo(
        () =>
            hasAnyUsersListFilter({
                ...urlFilters,
                searchTrimmed: searchQuery.trim(),
            }),
        [urlFilters, searchQuery]
    );

    const listDescription = useMemo(() => buildListDescription(urlFilters), [urlFilters]);

    return {
        data,
        initialLoading,
        loading,
        pageSize,
        searchQuery,
        setPageSize,
        setSearchQuery: updateSearchQuery,
        users,
        urlFilters,
        roleFilter: urlFilters.role,
        operationalFilter: urlFilters.operational,
        planFilter: urlFilters.plan,
        setRoleFilter,
        setOperationalFilter,
        setPlanFilter,
        clearAllFilters,
        hasActiveFilters,
        listDescription,
    };
}
