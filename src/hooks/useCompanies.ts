import { useState, useEffect, useCallback, useRef } from "react";
import { authGet } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import type { CompaniesResponse, Company } from "@/components/super-admin/types";

import { logger } from "@/utils/logger";
type StatusFilter = "all" | "active" | "suspended" | "inactive" | "archived";
type ProFilter = "all" | "pro" | "free";

interface UseCompaniesReturn {
    data: CompaniesResponse | null;
    filteredCompanies: Company[];
    loading: boolean;
    searchQuery: string;
    currentPage: number;
    pageSize: number;
    setSearchQuery: (query: string) => void;
    setCurrentPage: (page: number) => void;
    setPageSize: (size: number) => void;
    statusFilter: StatusFilter;
    proFilter: ProFilter;
    setStatusFilter: (filter: StatusFilter) => void;
    setProFilter: (filter: ProFilter) => void;
    clearFilters: () => void;
    loadCompanies: () => Promise<void>;
    refresh: () => Promise<void>;
}

export function useCompanies(): UseCompaniesReturn {
    const { error: showError } = useToast();
    const [data, setData] = useState<CompaniesResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [proFilter, setProFilter] = useState<ProFilter>("all");
    const prevSearchQueryRef = useRef<string>("");
    const prevStatusFilterRef = useRef<StatusFilter>("all");
    const prevProFilterRef = useRef<ProFilter>("all");

    const loadCompanies = useCallback(
        async (page?: number, search?: string, limit?: number, status?: StatusFilter, plan?: ProFilter) => {
            const pageToUse = page ?? currentPage;
            const searchToUse = search ?? searchQuery;
            const limitToUse = limit ?? pageSize;
            const statusToUse = status ?? statusFilter;
            const planToUse = plan ?? proFilter;

            try {
                setLoading(true);
                const params = new URLSearchParams({
                    page: pageToUse.toString(),
                    limit: limitToUse.toString(),
                });
                if (searchToUse.trim()) {
                    params.append("search", searchToUse.trim());
                }
                if (statusToUse && statusToUse !== "all") {
                    params.append("status", statusToUse);
                }
                if (planToUse && planToUse !== "all") {
                    params.append("plan", planToUse);
                }
                const result = await authGet<CompaniesResponse>(`/api/company?${params.toString()}`);
                if (result.error) {
                    throw new Error(result.error);
                }
                setData(
                    result.data || {
                        companies: [],
                        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
                    }
                );
            } catch (err) {
                logger.error("Failed to load companies", err);
                showError(err instanceof Error ? err.message : "Failed to load companies");
                setData({
                    companies: [],
                    pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
                });
            } finally {
                setLoading(false);
            }
        },
        [currentPage, searchQuery, pageSize, statusFilter, proFilter, showError]
    );

    const filteredCompanies = data?.companies || [];

    useEffect(() => {
        if (prevSearchQueryRef.current !== searchQuery) {
            prevSearchQueryRef.current = searchQuery;
            setCurrentPage(1);
        }
    }, [searchQuery]);

    useEffect(() => {
        if (prevStatusFilterRef.current !== statusFilter) {
            prevStatusFilterRef.current = statusFilter;
            setCurrentPage(1);
        }
    }, [statusFilter]);

    useEffect(() => {
        if (prevProFilterRef.current !== proFilter) {
            prevProFilterRef.current = proFilter;
            setCurrentPage(1);
        }
    }, [proFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadCompanies();
        }, searchQuery ? 500 : 0);

        return () => clearTimeout(timer);
    }, [currentPage, searchQuery, pageSize, statusFilter, proFilter, loadCompanies]);

    const refresh = useCallback(async () => {
        await loadCompanies();
    }, [loadCompanies]);

    const clearFilters = useCallback(() => {
        setStatusFilter("all");
        setProFilter("all");
        setSearchQuery("");
    }, []);

    return {
        data,
        filteredCompanies,
        loading,
        searchQuery,
        currentPage,
        pageSize,
        setSearchQuery,
        setCurrentPage,
        setPageSize,
        statusFilter,
        proFilter,
        setStatusFilter,
        setProFilter,
        clearFilters,
        loadCompanies,
        refresh,
    };
}
