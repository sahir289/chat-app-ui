import { useCallback, useEffect, useState } from "react";
import { authGet, authJson } from "@/utils/authClient";

import { logger } from "@/utils/logger";
export type ChatbotFlow = {
    id: string;
    companyId: string;
    propertyId: string;
    name: string;
    description: string | null;
    flow: {
        triggers: string[];
        response: string;
        nextAction?: string;
    };
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export function useChatbotFlows(propertyId: string | null) {
    const [flows, setFlows] = useState<ChatbotFlow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadFlows = useCallback(async () => {
        if (!propertyId) {
            setFlows([]);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const result = await authGet<ChatbotFlow[]>(`/api/chatbot-flows/${propertyId}?includeInactive=true`);

            if (result.error) {
                if (
                    result.error.includes("Session expired") ||
                    result.error.includes("Invalid or expired token")
                ) {
                    return;
                }
                if (result.error.includes("Property not found")) {
                    // Can happen briefly while selected property is being reconciled from localStorage.
                    setFlows([]);
                    setError(null);
                    return;
                }
                throw new Error(result.error);
            }

            if (result.data && Array.isArray(result.data)) {
                setFlows(result.data);
            } else {
                setFlows([]);
            }
        } catch (err) {
            logger.error("[useChatbotFlows] Failed to load flows", err);
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    }, [propertyId]);

    useEffect(() => {
        void loadFlows();
    }, [loadFlows]);

    const createFlow = async (data: {
        propertyId: string;
        name: string;
        description?: string;
        flow: { triggers: string[]; response: string; nextAction?: string };
        isActive?: boolean;
    }): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<ChatbotFlow>("/api/chatbot-flows", "POST", data);

            if (result.error) {
                return { success: false, error: result.error };
            }

            if (!result.data) {
                return { success: false, error: "Failed to create flow: No data returned" };
            }

            await loadFlows();
            return { success: true };
        } catch (err) {
            logger.error("[useChatbotFlows] Error creating flow:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    const updateFlow = async (
        id: string,
        data: {
            name?: string;
            description?: string;
            flow?: { triggers: string[]; response: string; nextAction?: string };
            isActive?: boolean;
        }
    ): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<ChatbotFlow>(`/api/chatbot-flows/${id}`, "PUT", data);

            if (result.error) {
                return { success: false, error: result.error };
            }

            if (!result.data) {
                return { success: false, error: "Failed to update flow: No data returned" };
            }

            await loadFlows();
            return { success: true };
        } catch (err) {
            logger.error("[useChatbotFlows] Error updating flow:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    const deleteFlow = async (id: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const result = await authJson<Record<string, never>>(`/api/chatbot-flows/${id}`, "DELETE");

            if (result.error) {
                return { success: false, error: result.error };
            }

            await loadFlows();
            return { success: true };
        } catch (err) {
            logger.error("[useChatbotFlows] Error deleting flow:", err);
            return {
                success: false,
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    };

    return {
        flows,
        loading,
        error,
        createFlow,
        updateFlow,
        deleteFlow,
        refetch: loadFlows,
    };
}

