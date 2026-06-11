import { useCallback, useEffect, useState } from "react";
import { authGet, authJson } from "@/utils/authClient";
import { logger } from "@/utils/logger";

export type FAQ = {
    id: string;
    companyId: string;
    propertyId: string;
    question: string;
    answer: string;
    order: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export function useFAQs(propertyId: string | null) {
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadFAQs = useCallback(async () => {
        if (!propertyId) {
            setFaqs([]);
            setError(null);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const result = await authGet<FAQ[]>(`/api/faqs/${propertyId}?includeInactive=true`);

            if (result.error) {
                if (
                    result.error.includes("Session expired") ||
                    result.error.includes("Invalid or expired token")
                ) {
                    return;
                }
                // Handle "Property not found" gracefully - this can happen during initial load
                // when propertyId is set from localStorage before properties are fully loaded
                if (result.error.includes("Property not found")) {
                    setFaqs([]);
                    setError(null); // Don't show error for property not found during initial load
                    return;
                }
                throw new Error(result.error);
            }

            if (result.data && Array.isArray(result.data)) {
                setFaqs(result.data);
            } else {
                setFaqs([]);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";
            // Handle "Property not found" errors gracefully
            if (errorMessage.includes("Property not found")) {
                setFaqs([]);
                setError(null); // Don't show error for property not found
            } else {
                logger.error("[useFAQs] Failed to load FAQs", err);
                setError(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    }, [propertyId]);

    useEffect(() => {
        void loadFAQs();
    }, [loadFAQs]);

    const createFAQ = async (data: {
        propertyId: string;
        question: string;
        answer: string;
        order?: number;
        isActive?: boolean;
    }): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<FAQ>("/api/faqs", "POST", data);

            if (result.error) {
                return { success: false, error: result.error };
            }

            if (!result.data) {
                return { success: false, error: "Failed to create FAQ: No data returned" };
            }

            await loadFAQs();
            return { success: true };
        } catch (err) {
            logger.error("[useFAQs] Error creating FAQ:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    const updateFAQ = async (
        id: string,
        data: {
            question?: string;
            answer?: string;
            order?: number;
            isActive?: boolean;
        }
    ): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<FAQ>(`/api/faqs/${id}`, "PUT", data);

            if (result.error) {
                return { success: false, error: result.error };
            }

            if (!result.data) {
                return { success: false, error: "Failed to update FAQ: No data returned" };
            }

            await loadFAQs();
            return { success: true };
        } catch (err) {
            logger.error("[useFAQs] Error updating FAQ:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    const deleteFAQ = async (id: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<Record<string, never>>(`/api/faqs/${id}`, "DELETE");

            if (result.error) {
                return { success: false, error: result.error };
            }

            await loadFAQs();
            return { success: true };
        } catch (err) {
            logger.error("[useFAQs] Error deleting FAQ:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    return {
        faqs,
        loading,
        error,
        createFAQ,
        updateFAQ,
        deleteFAQ,
        refetch: loadFAQs,
    };
}

