import { useState, useEffect, useCallback } from "react";
import { authGet } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { io, Socket } from "socket.io-client";
import { logger } from "@/utils/logger";
import type {
  AiCreditsAddonRequestAdmin,
  Company,
  Subscription,
  UpgradeRequest,
  ModuleAccess,
} from "@/components/super-admin/types";

interface UseCompanyDetailsReturn {
  // Data
  company: Company | null;
  subscription: Subscription | null;
  upgradeRequests: UpgradeRequest[];
  aiCreditsAddonRequests: AiCreditsAddonRequestAdmin[];
  moduleAccess: ModuleAccess | null;

  // Loading states
  loading: boolean;
  loadingRequests: boolean;
  loadingAiAddonRequests: boolean;
  loadingModules: boolean;

  // Actions
  loadCompany: () => Promise<void>;
  loadSubscription: () => Promise<void>;
  loadUpgradeRequests: () => Promise<void>;
  loadAiCreditsAddonRequests: () => Promise<void>;
  loadModuleAccess: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const dedupeUpgradeRequests = (requests: UpgradeRequest[]): UpgradeRequest[] => {
  const seen = new Set<string>();

  return requests.filter((request) => {
    const key = `${request.companyId}:${request.email.toLowerCase()}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

export function useCompanyDetails(companyId: string): UseCompanyDetailsReturn {
  const { error: showError } = useToast();
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [company, setCompany] = useState<Company | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [aiCreditsAddonRequests, setAiCreditsAddonRequests] = useState<AiCreditsAddonRequestAdmin[]>([]);
  const [moduleAccess, setModuleAccess] = useState<ModuleAccess | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingAiAddonRequests, setLoadingAiAddonRequests] = useState(false);
  const [loadingModules, setLoadingModules] = useState(false);

  const loadCompany = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      const result = await authGet<Company>(`/api/company/${companyId}`);
      if (result.error) {
        const isCompanyNotFound = result.error.toLowerCase().includes("company not found");
        if (isCompanyNotFound) {
          setCompany(null);
          return;
        }
        throw new Error(result.error);
      }
      setCompany(result.data || null);
    } catch (err) {
      logger.error("Failed to load company", err);
      showError(err instanceof Error ? err.message : "Failed to load company");
    } finally {
      setLoading(false);
    }
  }, [companyId, showError]);

  const loadSubscription = useCallback(async () => {
    if (!companyId) return;
    try {
      const result = await authGet<Subscription>(
        `/api/super-admin/subscriptions/by-company/${companyId}`
      );
      if (result.error) {
        throw new Error(result.error);
      }
      setSubscription(result.data ?? null);
    } catch (err) {
      logger.error("Failed to load subscription", err);
    }
  }, [companyId]);

  const loadUpgradeRequests = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoadingRequests(true);
      const result = await authGet<UpgradeRequest[]>(`/api/upgrade-requests/admin/all`);
      if (result.error) {
        throw new Error(result.error);
      }
      const allRequests = Array.isArray(result.data) ? result.data : [];
      const companyRequests = allRequests.filter((req) => req.companyId === companyId);
      setUpgradeRequests(dedupeUpgradeRequests(companyRequests));
    } catch (err) {
      logger.error("Failed to load upgrade requests", err);
    } finally {
      setLoadingRequests(false);
    }
  }, [companyId]);

  const loadAiCreditsAddonRequests = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoadingAiAddonRequests(true);
      const result = await authGet<AiCreditsAddonRequestAdmin[]>(`/api/ai/addon-requests/admin/all`);
      if (result.error) {
        throw new Error(result.error);
      }
      const all = Array.isArray(result.data) ? result.data : [];
      setAiCreditsAddonRequests(all.filter((r) => r.companyId === companyId));
    } catch (err) {
      logger.error("Failed to load AI addon requests", err);
    } finally {
      setLoadingAiAddonRequests(false);
    }
  }, [companyId]);

  const loadModuleAccess = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoadingModules(true);
      const result = await authGet<ModuleAccess>(
        `/api/super-admin/modules/companies/${companyId}`
      );
      if (result.error) {
        const isCompanyNotFound = result.error.toLowerCase().includes("company not found");
        if (isCompanyNotFound) {
          setModuleAccess(null);
          return;
        }
        throw new Error(result.error);
      }
      setModuleAccess(result.data || null);
    } catch (err) {
      logger.error("Failed to load module access", err);
    } finally {
      setLoadingModules(false);
    }
  }, [companyId]);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadCompany(),
      loadSubscription(),
      loadUpgradeRequests(),
      loadAiCreditsAddonRequests(),
      loadModuleAccess(),
    ]);
  }, [loadCompany, loadSubscription, loadUpgradeRequests, loadAiCreditsAddonRequests, loadModuleAccess]);

  useEffect(() => {
    if (companyId) {
      void loadCompany();
      void loadSubscription();
      void loadUpgradeRequests();
      void loadAiCreditsAddonRequests();
      void loadModuleAccess();
    }
  }, [companyId, loadCompany, loadSubscription, loadUpgradeRequests, loadAiCreditsAddonRequests, loadModuleAccess]);

  useEffect(() => {
    if (typeof window === "undefined" || !companyId) return;

    const socket: Socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on("upgrade_request:updated", (data: { companyId: string }) => {
      if (data.companyId === companyId) {
        void loadUpgradeRequests();
      }
    });

    socket.on("company:pro_status_updated", (data: { companyId: string }) => {
      if (data.companyId === companyId) {
        void loadCompany();
        void loadSubscription();
        void loadModuleAccess();
      }
    });

    socket.on("ai_credits:updated", (data: { companyId: string }) => {
      if (data.companyId === companyId) {
        void loadAiCreditsAddonRequests();
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [BACKEND_URL, companyId, loadCompany, loadSubscription, loadUpgradeRequests, loadAiCreditsAddonRequests, loadModuleAccess]);

  return {
    company,
    subscription,
    upgradeRequests,
    aiCreditsAddonRequests,
    moduleAccess,
    loading,
    loadingRequests,
    loadingAiAddonRequests,
    loadingModules,
    loadCompany,
    loadSubscription,
    loadUpgradeRequests,
    loadAiCreditsAddonRequests,
    loadModuleAccess,
    refreshAll,
  };
}

