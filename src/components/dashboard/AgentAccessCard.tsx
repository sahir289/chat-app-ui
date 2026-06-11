"use client";

import { useCallback, useEffect, useState } from "react";
import { authGet, getAuthUser, getCurrentUser } from "@/utils/authClient";
import { Card } from "../shared/Card";
import {
  CheckCircle2,
  XCircle,
  Building2,
  BookOpen,
  ChartBar,
  Users,
  SquareUserRound,
  Eye,
  Landmark,
  CreditCard,
  Settings,
} from "lucide-react";
import { logger } from "@/utils/logger";
import { acquireDashboardSocket, releaseDashboardSocket } from "./hooks/dashboardSocketManager";

interface AgentAccessData {
  moduleAccess: {
    leadsAccess: boolean;
    analyticsAccess: boolean;
    propertiesAccess: boolean;
    knowledgeBaseAccess: boolean;
    visitorsAccess: boolean;
    companyAccess: boolean;
    billingAccess: boolean;
    settingsAccess: boolean;
  } | null;
  chatAccessScope: "ALL_CHATS" | "ONLY_ASSIGNED_CHATS";
  propertyIds: string[];
  properties: Array<{ id: string; name: string; domain: string | null }>;
}

interface AgentAccessCardProps {
  refreshInterval?: number;
}

const FALLBACK_REFRESH_INTERVAL_MS = 60_000;

export function AgentAccessCard({ refreshInterval = FALLBACK_REFRESH_INTERVAL_MS }: AgentAccessCardProps) {
  const [access, setAccess] = useState<AgentAccessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAgent, setIsAgent] = useState<boolean | null>(null);

  useEffect(() => {
    const checkUserRole = async () => {
      const userFromStore = getAuthUser();
      if (userFromStore) {
        setIsAgent(userFromStore.role === "AGENT");
        return;
      }
      try {
        const result = await getCurrentUser();
        if (result.data) {
          setIsAgent(result.data.role === "AGENT");
        } else {
          setIsAgent(false);
        }
      } catch (err) {
        logger.error("[AgentAccessCard] Failed to check user role", err);
        setIsAgent(false);
      }
    };

    void checkUserRole();
  }, []);

  const loadAccess = useCallback(async () => {
    if (isAgent === false) {
      setLoading(false);
      return;
    }

    if (isAgent === null) {
      return;
    }

    try {
      const result = await authGet<AgentAccessData>("/api/team/my-access");
      if (result.error) {
        if (result.error.includes("only available for agents") || result.error.includes("403")) {
          setAccess(null);
          setLoading(false);
          return;
        }
        logger.error("[AgentAccessCard] API error:", result.error);
        setError(result.error);
        setLoading(false);
        return;
      }
      
      if (!result.data) {
        logger.warn("[AgentAccessCard] No data returned from API");
        setError("No access data available");
        setLoading(false);
        return;
      }

      logger.log("[AgentAccessCard] Access data loaded:", result.data);
      setAccess(result.data);
      setError(null);
    } catch (err) {
      logger.error("[AgentAccessCard] Failed to load access", err);
      if (err instanceof Error && !err.message.includes("only available for agents")) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [isAgent]);

  useEffect(() => {
    // Only load if user is confirmed to be an agent
    if (isAgent === false) {
      setLoading(false);
      return;
    }

    if (isAgent === null) {
      return;
    }

    // Primary refresh on mount/role resolution.
    void loadAccess();

    // Slow fallback polling to recover from missed updates.
    const interval = setInterval(() => {
      void loadAccess();
    }, refreshInterval);

    const handleWindowFocus = () => {
      void loadAccess();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void loadAccess();
      }
    };

    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Optional shared dashboard socket-based refresh for reconnect and event-driven updates.
    const socket = acquireDashboardSocket();

    const handleSocketConnect = () => {
      void loadAccess();
    };

    const handleAccessUpdated = () => {
      void loadAccess();
    };

    socket?.on("connect", handleSocketConnect);
    // Future-friendly event for immediate access updates from backend.
    socket?.on("agent:access_updated", handleAccessUpdated);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      socket?.off("connect", handleSocketConnect);
      socket?.off("agent:access_updated", handleAccessUpdated);
      releaseDashboardSocket();
    };
  }, [isAgent, loadAccess, refreshInterval]);

  if (isAgent === false) {
    return null;
  }

  if (loading || isAgent === null) {
    return (
      <Card className="border-indigo-200 bg-indigo-50/50">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-pulse rounded-full bg-indigo-200" />
          <div className="h-4 w-32 animate-pulse rounded bg-indigo-200" />
        </div>
      </Card>
    );
  }

  if (!access) {
    return null;
  }

  const moduleIcons = {
    leadsAccess: SquareUserRound,
    analyticsAccess: ChartBar,
    propertiesAccess: Building2,
    knowledgeBaseAccess: BookOpen,
    visitorsAccess: Users,
    companyAccess: Landmark,
    billingAccess: CreditCard,
    settingsAccess: Settings,
  };

  const moduleLabels = {
    leadsAccess: "Leads",
    analyticsAccess: "Analytics",
    propertiesAccess: "Properties",
    knowledgeBaseAccess: "Knowledge Base",
    visitorsAccess: "Visitors",
    companyAccess: "Company",
    billingAccess: "Billing",
    settingsAccess: "Account & security",
  };

  const hasConfiguredAccess =
    access.moduleAccess !== null ||
    access.properties.length > 0 ||
    access.chatAccessScope !== "ALL_CHATS";
  const hasPropertyAccess = access.properties.length > 0;
  const chatAccessLabel =
    access.chatAccessScope === "ONLY_ASSIGNED_CHATS"
      ? "Only assigned chats"
      : "All chats";
  const chatAccessDescription =
    access.chatAccessScope === "ONLY_ASSIGNED_CHATS"
      ? "You can open only chats that are explicitly assigned to you."
      : "You can open all chats for your approved properties.";

  return (
    <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50/50 to-white">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">Your Approved Access</h3>
        </div>
        <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Live updates" />
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {hasConfiguredAccess ? (
        <div className="space-y-4">
          {access.moduleAccess !== null && (
            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">
                Module Access
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(access.moduleAccess).map(([key, value]) => {
                  const Icon = moduleIcons[key as keyof typeof moduleIcons] ?? Eye;
                  const label = moduleLabels[key as keyof typeof moduleLabels] ?? key;
                  return (
                    <div
                      key={key}
                      className={`flex items-center gap-2 rounded-lg p-2 ${
                        value ? "bg-emerald-50 border border-emerald-200" : "bg-slate-50 border border-slate-200"
                      }`}
                    >
                      {value ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      {Icon && <Icon className="h-4 w-4 text-slate-600 shrink-0" />}
                      <span className={`text-xs font-medium ${value ? "text-emerald-800" : "text-slate-500"}`}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasPropertyAccess && (
            <div>
              <h4 className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">
                Property Access
              </h4>
              <div className="space-y-1">
                {access.properties.map((property) => (
                  <div
                    key={property.id}
                    className="flex items-center gap-2 rounded-lg bg-indigo-50 border border-indigo-200 p-2"
                  >
                    <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-indigo-900 truncate">{property.name}</div>
                      {property.domain && (
                        <div className="text-xs text-indigo-600 truncate">{property.domain}</div>
                      )}
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">
              Chat Access
            </h4>
            <div className="flex items-start gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-indigo-900">{chatAccessLabel}</div>
                <div className="text-xs text-indigo-700">{chatAccessDescription}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-600">
          <p className="mb-2">You have default access. Contact your admin to request additional permissions.</p>
          <p className="text-xs text-slate-500">
            Default access includes: Chats and Messages
          </p>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-200">
        <p className="text-xs text-slate-500">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5" />
          Updates automatically when admin changes your access
        </p>
      </div>
    </Card>
  );
}
