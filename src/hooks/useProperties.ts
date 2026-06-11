import { useEffect, useState, useCallback } from "react";
import { authGet } from "@/utils/authClient";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/slices/authSlice";

import { logger } from "@/utils/logger";
export type Property = {
  id: string;
  name: string;
  domain: string | null;
  widgetKey?: string;
  createdAt?: string;
  chatbotName?: string | null;
  chatbotLogo?: string | null;
  launcherButtonColor?: string | null;
  primaryColor?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  rightMessageBackgroundColor?: string | null;
  rightMessageTextColor?: string | null;
  welcomeMessage?: string | null;
  position?: string | null;
  aiEnabled?: boolean;
  removeBranding?: boolean;
  openAiChatModelId?: string | null;
  allowedOpenAiChatModels?: string[];
  effectiveOpenAiChatModelId?: string;
};

export function useProperties(refreshTrigger?: number, enableAutoRefresh: boolean = false) {
  const authUser = useAppSelector(selectUser);
  const authScope = `${authUser?.id ?? "anonymous"}:${authUser?.companyId ?? "no-company"}:${authUser?.role ?? "no-role"}`;
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProperties = useCallback(async () => {
    // Skip API call if user is not authenticated (e.g., after logout)
    if (!authUser) {
      setProperties([]);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await authGet<any[]>(`/api/properties`);
      if (result.error) {
        // Don't log expected/graceful failures (network, auth, or agent without module access)
        const isNetworkError = result.error.includes("Cannot connect to backend");
        const isAuthError = result.error.includes("Authorization token missing") ||
          result.error.includes("Authentication required");
        const isModuleAccessDenied = result.error.includes("Module access not granted by admin");
        if (!isNetworkError && !isAuthError && !isModuleAccessDenied) {
          logger.error("[useProperties] Failed to load properties:", result.error);
        }
        setError(result.error);
        return;
      }
      if (!result.data) {
        setError("Failed to load properties");
        return;
      }
      const list = Array.isArray(result.data) ? result.data : [];
      setProperties(
        list.map((p: any) => ({
          id: p.id,
          name: p.name,
          domain: p.domain ?? null,
          widgetKey: p.widgetKey,
          createdAt: p.createdAt,
          chatbotName: p.chatbotName ?? null,
          chatbotLogo: p.chatbotLogo ?? null,
          launcherButtonColor: p.launcherButtonColor ?? null,
          primaryColor: p.primaryColor ?? null,
          backgroundColor: p.backgroundColor ?? null,
          textColor: p.textColor ?? null,
          leftMessageBackgroundColor: p.leftMessageBackgroundColor ?? null,
          leftMessageTextColor: p.leftMessageTextColor ?? null,
          rightMessageBackgroundColor: p.rightMessageBackgroundColor ?? null,
          rightMessageTextColor: p.rightMessageTextColor ?? null,
          welcomeMessage: p.welcomeMessage ?? null,
          position: p.position ?? null,
          aiEnabled: p.aiEnabled,
          removeBranding: p.removeBranding,
          openAiChatModelId: p.openAiChatModelId ?? null,
          allowedOpenAiChatModels: Array.isArray(p.allowedOpenAiChatModels) ? p.allowedOpenAiChatModels : [],
          effectiveOpenAiChatModelId:
            typeof p.effectiveOpenAiChatModelId === "string" && p.effectiveOpenAiChatModelId.trim()
              ? p.effectiveOpenAiChatModelId
              : undefined,
        }))
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      const isNetworkError = errorMessage.includes("Cannot connect to backend") || errorMessage === "Failed to fetch";
      const isAuthError = errorMessage.includes("Authorization token missing") ||
        errorMessage.includes("Authentication required");
      const isModuleAccessDenied = errorMessage.includes("Module access not granted by admin");
      if (!isNetworkError && !isAuthError && !isModuleAccessDenied) {
        logger.error("[useProperties] Failed to load properties", err);
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    setProperties([]);
    setError(null);
  }, [authScope]);

  useEffect(() => {
    void loadProperties();
  }, [refreshTrigger, loadProperties]);

  // Auto-refresh properties every 5 seconds to catch new properties
  useEffect(() => {
    if (!enableAutoRefresh) return;
    const interval = setInterval(() => {
      void loadProperties();
    }, 5000);
    return () => clearInterval(interval);
  }, [enableAutoRefresh, loadProperties]);

  return { properties, loading, error, refresh: loadProperties };
}

