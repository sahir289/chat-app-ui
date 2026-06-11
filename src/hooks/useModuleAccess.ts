import { useEffect, useState, useRef } from "react";
import { authGet, getAuthUser } from "@/utils/authClient";
import { io, Socket } from "socket.io-client";
import logger from "@/utils/logger";

export type ModuleName =
  | "chats"
  | "messages"
  | "leads"
  | "properties"
  | "analytics"
  | "team"
  | "company"
  | "billing"
  | "account"
  | "attachments"
  | "chat_ratings"
  | "chat_notes"
  | "tags"
  | "canned_responses"
  | "api_keys"
  | "webhooks"
  | "departments"
  | "assignment_rules"
  | "custom_fields"
  | "sla_management"
  | "integrations"
  | "feature_flags"
  | "proactive_triggers"
  | "automation_workflows"
  | "visitor_segments"
  | "knowledge_base"
  | "subscriptions"
  | "visitors";

export type ModuleAccess = {
  modules: Record<ModuleName, boolean>;
  subscription: {
    status: string | null;
    planTier: string | null;
    isActive: boolean;
  };
  disabledModules: ModuleName[];
  isPro: boolean;
};

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export function useModuleAccess() {
  const [access, setAccess] = useState<ModuleAccess | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const loadAccess = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<ModuleAccess>(`/api/module-access`);
      if (result.error) {
        throw new Error(result.error);
      }
      setAccess(result.data);
    } catch (err) {
      logger.error("[useModuleAccess] Failed to load module access", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAccess();
  }, []);

  // Set up socket connection to listen for real-time pro status updates
  useEffect(() => {
    if (typeof window === "undefined") return;

    const socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      logger.log("[useModuleAccess] Socket connected");
    });

    // Listen for company pro status updates
    socket.on("company:pro_status_updated", (data: { companyId: string; isPro: boolean }) => {
      // Get current user to check if this update is for their company
      const user = getAuthUser();
      if (user?.companyId && data.companyId === user.companyId) {
        logger.log("[useModuleAccess] Pro status updated for current company, refreshing...");
        void loadAccess();
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []); // Only run once on mount

  const hasModule = (module: ModuleName): boolean => {
    return access?.modules[module] ?? false;
  };

  const isModuleDisabled = (module: ModuleName): boolean => {
    return access?.disabledModules.includes(module) ?? false;
  };

  const canAccessPaidModules = (): boolean => {
    return access?.subscription.isActive ?? false;
  };

  const getSubscriptionStatus = (): string | null => {
    return access?.subscription.status ?? null;
  };

  const isPro = (): boolean => {
    return access?.isPro ?? false;
  };

  return {
    access,
    loading,
    error,
    hasModule,
    isModuleDisabled,
    canAccessPaidModules,
    getSubscriptionStatus,
    isPro,
    refresh: async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<ModuleAccess>(`/api/module-access`);
        if (result.error) {
          throw new Error(result.error);
        }
        setAccess(result.data);
      } catch (err) {
        logger.error("[useModuleAccess] Failed to refresh", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
  };
}

