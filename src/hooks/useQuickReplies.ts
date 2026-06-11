import { useCallback, useEffect, useState } from "react";
import { authGet, authJson } from "@/utils/authClient";

import { logger } from "@/utils/logger";

export type QuickReply = {
    id: string;
    companyId: string;
    propertyId: string;
    label: string;
    message: string;
    order: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export function useQuickReplies(propertyId: string | null) {
    const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadQuickReplies = useCallback(async () => {
        if (!propertyId) {
            setQuickReplies([]);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const result = await authGet<QuickReply[]>(`/api/quick-replies/${propertyId}?includeInactive=true`);

            if (result.error) {
                if (
                    result.error.includes("Session expired") ||
                    result.error.includes("Invalid or expired token")
                ) {
                    return;
                }
                throw new Error(result.error);
            }

            if (result.data && Array.isArray(result.data)) {
                setQuickReplies(result.data);
            } else {
                setQuickReplies([]);
            }
        } catch (err) {
            logger.error("[useQuickReplies] Failed to load quick replies", err);
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    }, [propertyId]);

    useEffect(() => {
        void loadQuickReplies();
    }, [loadQuickReplies]);

    const createQuickReply = async (data: {
        propertyId: string;
        label: string;
        message: string;
        order?: number;
        isActive?: boolean;
    }): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<QuickReply>("/api/quick-replies", "POST", data);

            if (result.error) {
                return { success: false, error: result.error };
            }

            if (!result.data) {
                return { success: false, error: "Failed to create quick reply: No data returned" };
            }

            await loadQuickReplies();
            return { success: true };
        } catch (err) {
            logger.error("[useQuickReplies] Error creating quick reply:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    const updateQuickReply = async (
        id: string,
        data: {
            label?: string;
            message?: string;
            order?: number;
            isActive?: boolean;
        }
    ): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<QuickReply>(`/api/quick-replies/${id}`, "PUT", data);

            if (result.error) {
                return { success: false, error: result.error };
            }

            if (!result.data) {
                return { success: false, error: "Failed to update quick reply: No data returned" };
            }

            await loadQuickReplies();
            return { success: true };
        } catch (err) {
            logger.error("[useQuickReplies] Error updating quick reply:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    const deleteQuickReply = async (id: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<Record<string, never>>(`/api/quick-replies/${id}`, "DELETE");

            if (result.error) {
                return { success: false, error: result.error };
            }

            await loadQuickReplies();
            return { success: true };
        } catch (err) {
            logger.error("[useQuickReplies] Error deleting quick reply:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    return {
        quickReplies,
        loading,
        error,
        createQuickReply,
        updateQuickReply,
        deleteQuickReply,
        refetch: loadQuickReplies,
    };
}

