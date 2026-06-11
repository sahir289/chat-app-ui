"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";

import type { UpgradeRequestAdmin } from "@/components/super-admin/types";
import { useToast } from "@/contexts/ToastContext";
import { authGet } from "@/utils/authClient";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const UPGRADE_REQUESTS_PENDING_PATH = "/api/upgrade-requests/admin/all?status=PENDING";

type UpgradeRequestSocketPayload = {
  companyId: string;
  requestId: string;
  status: string;
  eventKind?: "created" | "updated";
  companyName?: string;
  requesterName?: string;
};

type SuperAdminUpgradeRequestsContextValue = {
  pendingCount: number;
  refreshPendingCount: () => Promise<void>;
};

const SuperAdminUpgradeRequestsContext =
  createContext<SuperAdminUpgradeRequestsContextValue | null>(null);

export function useSuperAdminPendingUpgradeCount(): number {
  const ctx = useContext(SuperAdminUpgradeRequestsContext);
  return ctx?.pendingCount ?? 0;
}

/**
 * Loads pending upgrade request count, keeps it in sync via Socket.IO, and shows toasts for new requests.
 */
export function SuperAdminUpgradeRequestsProvider({ children }: { children: ReactNode }) {
  const { info } = useToast();
  const [pendingCount, setPendingCount] = useState(0);
  const lastAnnouncedIdRef = useRef<string | null>(null);

  const refreshPendingCount = useCallback(async () => {
    try {
      const result = await authGet<UpgradeRequestAdmin[]>(UPGRADE_REQUESTS_PENDING_PATH);
      if (result.error) {
        return;
      }
      setPendingCount(Array.isArray(result.data) ? result.data.length : 0);
    } catch {
      // Non-blocking; count stays stale until next refresh
    }
  }, []);

  useEffect(() => {
    void refreshPendingCount();
  }, [refreshPendingCount]);

  useEffect(() => {
    if (typeof window === "undefined" || !BACKEND_URL) {
      return;
    }

    const socket: Socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    const onUpgradeEvent = (data: UpgradeRequestSocketPayload) => {
      void refreshPendingCount();

      if (data.eventKind !== "created") {
        return;
      }
      if (!data.requestId || data.requestId === lastAnnouncedIdRef.current) {
        return;
      }
      lastAnnouncedIdRef.current = data.requestId;

      const company = data.companyName?.trim() || "A company";
      const requester = data.requesterName?.trim();
      const message = requester
        ? `New Pro upgrade request from ${company} (${requester})`
        : `New Pro upgrade request from ${company}`;

      info(message, 6500);

      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification("Pro upgrade request", {
            body: message,
            tag: `upgrade-request-${data.requestId}`,
          });
        } catch {
          // Ignore unsupported environments
        }
      }
    };

    const onProOrCompanyRefresh = () => {
      void refreshPendingCount();
    };

    socket.on("upgrade_request:updated", onUpgradeEvent);
    socket.on("company:pro_status_updated", onProOrCompanyRefresh);

    return () => {
      socket.off("upgrade_request:updated", onUpgradeEvent);
      socket.off("company:pro_status_updated", onProOrCompanyRefresh);
      socket.disconnect();
    };
  }, [info, refreshPendingCount]);

  const value = useMemo(
    () => ({ pendingCount, refreshPendingCount }),
    [pendingCount, refreshPendingCount]
  );

  return (
    <SuperAdminUpgradeRequestsContext.Provider value={value}>{children}</SuperAdminUpgradeRequestsContext.Provider>
  );
}
