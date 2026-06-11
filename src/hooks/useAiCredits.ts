"use client";

import { useCallback, useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { authGet, authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/slices/authSlice";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const AI_CREDITS_UPDATED = "ai_credits:updated" as const;
import type {
    AiCreditsAddonRequest,
    AiUsageHistory,
    AiUsageHistoryPublic,
    AiUsageSummary,
    AiUsageSummaryPublic,
} from "@/components/super-admin/types";

type CreateCompanyAiTopupInput = {
    creditsAdded: number;
    amount: number;
};

type UpdateCompanyAiCreditsInput = {
    monthlyCredits?: number;
    tokensPerCredit?: number;
    resetTopup?: boolean;
};

type CompanyAiTopupResponse = {
    topup: {
        id: string;
        companyId: string;
        creditsAdded: number;
        creditsRemaining: number;
        amount: number;
        createdAt: string;
    };
    usage: AiUsageSummary;
};

function getCurrentMonthValue(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `${now.getFullYear()}-${month}`;
}

function getMonthRange(monthValue: string): { startDate: string; endDate: string } | null {
    const match = /^(\d{4})-(\d{2})$/.exec(monthValue);
    if (!match) {
        return null;
    }

    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
        return null;
    }

    const start = new Date(year, monthIndex, 1, 0, 0, 0, 0);
    const end = new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);
    return {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
    };
}

/** Company history: one request returns all distinct days in the selected month (max 31). */
const COMPANY_AI_USAGE_HISTORY_MONTH_LIMIT = 31;

function createEmptyAiUsageHistory(page: number, limit: number): AiUsageHistory {
    return {
        items: [],
        totals: {
            promptTokensUsed: 0,
            completionTokensUsed: 0,
            totalTokensUsed: 0,
            creditsConsumed: 0,
        },
        pagination: {
            page,
            limit,
            total: 0,
            totalPages: 1,
        },
    };
}

function createEmptyCompanyAiUsageHistory(): AiUsageHistory {
    return createEmptyAiUsageHistory(1, COMPANY_AI_USAGE_HISTORY_MONTH_LIMIT);
}

export function useAiUsage() {
    const { error: showError } = useToast();
    const companyId = useAppSelector(selectUser)?.companyId ?? null;
    const [usage, setUsage] = useState<AiUsageSummaryPublic | null>(null);
    const [history, setHistory] = useState<AiUsageHistoryPublic | null>(null);
    const [historyMonth, setHistoryMonth] = useState(getCurrentMonthValue);
    const [loading, setLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadUsage = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await authGet<AiUsageSummaryPublic>("/api/ai/usage");
            if (result.error) {
                throw new Error(result.error);
            }

            setUsage(result.data || null);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to load AI usage";
            setError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, [showError]);

    const loadUsageHistory = useCallback(async (options?: { monthValue?: string }) => {
        if (!companyId) {
            setHistory(null);
            setHistoryLoading(false);
            return;
        }

        const effectiveMonth = options?.monthValue ?? historyMonth;
        const range = getMonthRange(effectiveMonth);

        if (!range) {
            setHistory({
                items: [],
                totals: { creditsConsumed: 0 },
                pagination: createEmptyCompanyAiUsageHistory().pagination,
            });
            setHistoryLoading(false);
            return;
        }

        try {
            setHistoryLoading(true);
            const params = new URLSearchParams({
                startDate: range.startDate,
                endDate: range.endDate,
                page: "1",
                limit: String(COMPANY_AI_USAGE_HISTORY_MONTH_LIMIT),
            });
            const result = await authGet<AiUsageHistoryPublic>(`/api/ai/usage-history?${params.toString()}`);
            if (result.error) {
                throw new Error(result.error);
            }

            setHistory(
                result.data ?? {
                    items: [],
                    totals: { creditsConsumed: 0 },
                    pagination: createEmptyCompanyAiUsageHistory().pagination,
                }
            );
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to load AI usage history");
        } finally {
            setHistoryLoading(false);
        }
    }, [companyId, historyMonth, showError]);

    useEffect(() => {
        void loadUsage();
    }, [loadUsage]);

    useEffect(() => {
        void loadUsageHistory({ monthValue: historyMonth });
    }, [historyMonth, loadUsageHistory]);

    useEffect(() => {
        if (typeof window === "undefined" || !companyId || !BACKEND_URL) return;

        const socket: Socket = io(BACKEND_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        const onCreditsUpdated = (data: { companyId: string }) => {
            if (data.companyId === companyId) {
                void loadUsage();
                void loadUsageHistory({ monthValue: historyMonth });
            }
        };

        socket.on(AI_CREDITS_UPDATED, onCreditsUpdated);

        return () => {
            socket.off(AI_CREDITS_UPDATED, onCreditsUpdated);
            socket.disconnect();
        };
    }, [companyId, historyMonth, loadUsage, loadUsageHistory]);

    const handleHistoryMonthChange = useCallback((month: string) => {
        setHistoryMonth(month);
    }, []);

    return {
        usage,
        history,
        historyMonth,
        loading,
        historyLoading,
        error,
        refresh: loadUsage,
        refreshHistory: () => loadUsageHistory({ monthValue: historyMonth }),
        setHistoryMonth: handleHistoryMonthChange,
    };
}

export function useAiAddonCreditsRequests() {
    const { success, error: showError } = useToast();
    const companyId = useAppSelector(selectUser)?.companyId ?? null;
    const [requests, setRequests] = useState<AiCreditsAddonRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const loadRequests = useCallback(async () => {
        try {
            setLoading(true);
            const result = await authGet<AiCreditsAddonRequest[]>("/api/ai/addon-requests/my");
            if (result.error) {
                throw new Error(result.error);
            }
            setRequests(Array.isArray(result.data) ? result.data : []);
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to load addon credit requests");
        } finally {
            setLoading(false);
        }
    }, [showError]);

    useEffect(() => {
        void loadRequests();
    }, [loadRequests]);

    useEffect(() => {
        if (typeof window === "undefined" || !companyId || !BACKEND_URL) return;

        const socket: Socket = io(BACKEND_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        const onCreditsUpdated = (data: { companyId: string }) => {
            if (data.companyId === companyId) {
                void loadRequests();
            }
        };

        socket.on(AI_CREDITS_UPDATED, onCreditsUpdated);

        return () => {
            socket.off(AI_CREDITS_UPDATED, onCreditsUpdated);
            socket.disconnect();
        };
    }, [companyId, loadRequests]);

    const createRequest = useCallback(
        async (input: { message?: string | null; requestedCredits?: number | null }): Promise<boolean> => {
            try {
                setSubmitting(true);
                const result = await authJson<AiCreditsAddonRequest>("/api/ai/addon-requests", "POST", {
                    message: input.message ?? null,
                    requestedCredits: input.requestedCredits ?? null,
                });
                if (result.error) {
                    throw new Error(result.error);
                }
                if (result.data) {
                    setRequests((prev) => [result.data!, ...prev]);
                } else {
                    await loadRequests();
                }
                success("Addon credits request sent");
                return true;
            } catch (err) {
                showError(err instanceof Error ? err.message : "Failed to submit request");
                return false;
            } finally {
                setSubmitting(false);
            }
        },
        [loadRequests, showError, success]
    );

    return {
        requests,
        loading,
        submitting,
        refresh: loadRequests,
        createRequest,
    };
}

export function useCompanyAiCredits(companyId: string) {
    const { success, error: showError } = useToast();
    const [usage, setUsage] = useState<AiUsageSummary | null>(null);
    const [history, setHistory] = useState<AiUsageHistory | null>(null);
    const [historyMonth, setHistoryMonth] = useState(getCurrentMonthValue);
    const [loading, setLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [savingCredits, setSavingCredits] = useState(false);
    const [addingTopup, setAddingTopup] = useState(false);
    const [resettingTopup, setResettingTopup] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string> | undefined>(undefined);

    const loadUsage = useCallback(async () => {
        if (!companyId) {
            setUsage(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const result = await authGet<AiUsageSummary>(`/api/company/${companyId}/ai-credits`);
            if (result.error) {
                throw new Error(result.error);
            }

            setUsage(result.data || null);
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to load AI credits");
        } finally {
            setLoading(false);
        }
    }, [companyId, showError]);

    const loadUsageHistory = useCallback(async (options?: { monthValue?: string }) => {
        if (!companyId) {
            setHistory(null);
            setHistoryLoading(false);
            return;
        }

        const effectiveMonth = options?.monthValue ?? historyMonth;
        const range = getMonthRange(effectiveMonth);
        if (!range) {
            setHistory(createEmptyCompanyAiUsageHistory());
            setHistoryLoading(false);
            return;
        }

        try {
            setHistoryLoading(true);
            const params = new URLSearchParams({
                startDate: range.startDate,
                endDate: range.endDate,
                page: "1",
                limit: String(COMPANY_AI_USAGE_HISTORY_MONTH_LIMIT),
            });
            const result = await authGet<AiUsageHistory>(
                `/api/company/${companyId}/ai-usage-history?${params.toString()}`
            );
            if (result.error) {
                throw new Error(result.error);
            }

            setHistory(result.data ?? createEmptyCompanyAiUsageHistory());
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to load AI usage history");
        } finally {
            setHistoryLoading(false);
        }
    }, [companyId, historyMonth, showError]);

    const updateCredits = useCallback(async (input: UpdateCompanyAiCreditsInput): Promise<boolean> => {
        if (!companyId) return false;

        try {
            setSavingCredits(true);
            setFieldErrors(undefined);

            const result = await authJson<AiUsageSummary>(`/api/company/${companyId}/ai-credits`, "PATCH", input);
            if (result.error) {
                setFieldErrors(result.fieldErrors);
                throw new Error(result.error);
            }

            if (result.data) {
                setUsage(result.data);
            } else {
                await loadUsage();
            }

            await loadUsageHistory({ monthValue: historyMonth });
            success("AI credit settings updated");
            return true;
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to update AI credit settings");
            return false;
        } finally {
            setSavingCredits(false);
        }
    }, [companyId, historyMonth, loadUsage, loadUsageHistory, showError, success]);

    const addTopup = useCallback(async (input: CreateCompanyAiTopupInput): Promise<boolean> => {
        if (!companyId) return false;

        try {
            setAddingTopup(true);
            setFieldErrors(undefined);

            const result = await authJson<CompanyAiTopupResponse>(`/api/company/${companyId}/ai-topups`, "POST", input);
            if (result.error) {
                setFieldErrors(result.fieldErrors);
                throw new Error(result.error);
            }

            if (result.data?.usage) {
                setUsage(result.data.usage);
            } else {
                await loadUsage();
            }

            await loadUsageHistory({ monthValue: historyMonth });

            success("AI top-up added");
            return true;
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to add AI top-up");
            return false;
        } finally {
            setAddingTopup(false);
        }
    }, [companyId, historyMonth, loadUsage, loadUsageHistory, showError, success]);

    const resetTopup = useCallback(async (): Promise<boolean> => {
        if (!companyId) return false;

        try {
            setResettingTopup(true);
            setFieldErrors(undefined);

            const result = await authJson<AiUsageSummary>(`/api/company/${companyId}/ai-credits`, "PATCH", {
                resetTopup: true,
            });
            if (result.error) {
                setFieldErrors(result.fieldErrors);
                throw new Error(result.error);
            }

            if (result.data) {
                setUsage(result.data);
            } else {
                await loadUsage();
            }

            await loadUsageHistory({ monthValue: historyMonth });

            success("AI top-up balance reset");
            return true;
        } catch (err) {
            showError(err instanceof Error ? err.message : "Failed to reset AI top-up balance");
            return false;
        } finally {
            setResettingTopup(false);
        }
    }, [companyId, historyMonth, loadUsage, loadUsageHistory, showError, success]);

    useEffect(() => {
        void loadUsage();
    }, [loadUsage]);

    useEffect(() => {
        void loadUsageHistory({ monthValue: historyMonth });
    }, [historyMonth, loadUsageHistory]);

    useEffect(() => {
        if (typeof window === "undefined" || !companyId || !BACKEND_URL) return;

        const socket: Socket = io(BACKEND_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        const onCreditsUpdated = (data: { companyId: string }) => {
            if (data.companyId === companyId) {
                void loadUsage();
                void loadUsageHistory({ monthValue: historyMonth });
            }
        };

        socket.on(AI_CREDITS_UPDATED, onCreditsUpdated);

        return () => {
            socket.off(AI_CREDITS_UPDATED, onCreditsUpdated);
            socket.disconnect();
        };
    }, [companyId, historyMonth, loadUsage, loadUsageHistory]);

    const handleHistoryMonthChange = useCallback((month: string) => {
        setHistoryMonth(month);
    }, []);

    return {
        usage,
        history,
        historyMonth,
        loading,
        historyLoading,
        savingCredits,
        addingTopup,
        resettingTopup,
        fieldErrors,
        refresh: loadUsage,
        refreshHistory: () => loadUsageHistory({ monthValue: historyMonth }),
        setHistoryMonth: handleHistoryMonthChange,
        updateCredits,
        addTopup,
        resetTopup,
    };
}
