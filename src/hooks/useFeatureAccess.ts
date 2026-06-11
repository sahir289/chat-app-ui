import { useCallback, useEffect, useState } from "react";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/slices/authSlice";
import { authGet, getAuthUser } from "@/utils/authClient";
import { acquireDashboardSocket, releaseDashboardSocket } from "@/components/dashboard/hooks/dashboardSocketManager";

import { logger } from "@/utils/logger";
export type FeatureName =
  | "advanced_analytics"
  | "custom_branding"
  | "api_access"
  | "webhooks"
  | "priority_support"
  | "custom_integrations"
  | "unlimited_agents"
  | "advanced_automation"
  | "data_export"
  | "sso";

export type SubscriptionStatus = "ACTIVE" | "SUSPENDED" | "PAST_DUE" | "CANCELED" | "EXPIRED" | "TRIALING";

export type FeatureAccess = {
  features: Record<FeatureName, boolean>;
  subscription: {
    status: SubscriptionStatus | null;
    planTier: string | null;
    isActive: boolean;
    canAccessPaidFeatures: boolean;
  };
};

function hasConfirmedSession(): boolean {
  const u = getAuthUser();
  return Boolean(u?.email?.trim());
}

export function useFeatureAccess() {
  const user = useAppSelector(selectUser);
  const [access, setAccess] = useState<FeatureAccess | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAccess = useCallback(async (options?: { silent?: boolean }) => {
    const isSilentRefresh = options?.silent ?? false;
    try {
      if (!hasConfirmedSession()) {
        if (!isSilentRefresh) {
          setAccess(null);
          setError(null);
          setLoading(false);
        }
        return;
      }

      if (!isSilentRefresh) {
        setLoading(true);
      }
      setError(null);
      const result = await authGet<FeatureAccess>(`/api/feature-access`);
      if (result.error) {
        // Don't log network errors as errors - they're expected if backend isn't running
        const isNetworkError = result.error.includes("Cannot connect to backend");
        const isUnauthenticated =
          /authorization token missing|invalid or expired token|unauthorized/i.test(
            result.error,
          );
        if (!isNetworkError && !isUnauthenticated) {
          logger.error("[useFeatureAccess] Failed to load feature access:", result.error);
        }
        setError(result.error);
        return;
      }
      setAccess(result.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      const isNetworkError = errorMessage.includes("Cannot connect to backend") || errorMessage === "Failed to fetch";
      if (!isNetworkError) {
        logger.error("[useFeatureAccess] Failed to load feature access", err);
      }
      setError(errorMessage);
    } finally {
      if (!isSilentRefresh) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadAccess();
  }, [loadAccess, user?.email]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const socket = acquireDashboardSocket();
    if (!socket) return;

    const handleProStatusUpdated = (data: { companyId?: string | null }) => {
      const userCompanyId = getAuthUser()?.companyId;
      if (!userCompanyId || data?.companyId !== userCompanyId) {
        return;
      }
      void loadAccess({ silent: true });
    };

    socket.on("company:pro_status_updated", handleProStatusUpdated);

    return () => {
      socket.off("company:pro_status_updated", handleProStatusUpdated);
      releaseDashboardSocket();
    };
  }, [loadAccess]);

  const hasFeature = (feature: FeatureName): boolean => {
    return access?.features[feature] ?? false;
  };

  const canAccessPaidFeatures = (): boolean => {
    return access?.subscription.canAccessPaidFeatures ?? false;
  };

  const getSubscriptionStatus = (): SubscriptionStatus | null => {
    return access?.subscription.status ?? null;
  };

  return {
    access,
    loading,
    error,
    hasFeature,
    canAccessPaidFeatures,
    getSubscriptionStatus,
    refresh: async () => {
      await loadAccess();
    },
  };
}

