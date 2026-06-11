import { useEffect, useState, useCallback } from "react";
import { authGet, authJson } from "@/utils/authClient";
import { io, Socket } from "socket.io-client";
import type { BillingCycleValue } from "@/utils/subscriptionDisplay";

import { logger } from "@/utils/logger";
export type Subscription = {
  id: string;
  companyId: string;
  planTier: "FREE" | "PRO";
  isPro: boolean;
  status: string;
  billingCycle?: BillingCycleValue | null;
  subscriptionStartDate?: string | null;
  billingAnchorDay?: number | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  nextBillingAt?: string | null;
  cancelAtPeriodEnd?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UpgradeRequest = {
  id: string;
  companyId: string;
  name: string;
  companyName: string;
  email: string;
  phone?: string | null;
  message?: string | null;
  status: string;
  notes?: string | null;
  processedById?: string | null;
  processedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Invoice = {
  id: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  status: string;
  periodStart: string;
  periodEnd: string;
  invoiceUrl?: string | null;
  pdfUrl?: string | null;
  paidAt?: string | null;
  createdAt: string;
};

export type UsageRecord = {
  id: string;
  subscriptionId: string;
  metric: string;
  quantity: number;
  limit?: number | null;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
};

export function useSubscription() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<Subscription>(`/api/subscriptions/me`);
      if (result.error) {
        if (result.error.includes("not found")) {
          setSubscription(null);
          return;
        }
        throw new Error(result.error);
      }
      setSubscription(result.data ?? null);
    } catch (err) {
      logger.error("[useSubscription] Failed to load subscription", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { subscription, loading, error, refresh };
}

export function useInvoices(subscriptionId?: string) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!subscriptionId) {
      setInvoices([]);
      return;
    }

    const loadInvoices = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<Invoice[]>(`/api/subscriptions/invoices?subscriptionId=${subscriptionId}`);
        if (result.error) {
          // Handle "not found" errors gracefully - it's normal if subscription doesn't exist
          if (result.error.includes("not found") || result.error.includes("Subscription not found")) {
            setInvoices([]);
            return;
          }
          throw new Error(result.error);
        }
        setInvoices(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        logger.error("[useInvoices] Failed to load invoices", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void loadInvoices();
  }, [subscriptionId]);

  return { invoices, loading, error };
}

export function useUsageRecords(subscriptionId?: string) {
  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!subscriptionId) {
      setRecords([]);
      return;
    }

    const loadRecords = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<UsageRecord[]>(`/api/subscriptions/${subscriptionId}/usage`);
        if (result.error) {
          // Handle "not found" errors gracefully - it's normal if subscription doesn't exist
          if (result.error.includes("not found") || result.error.includes("Subscription not found")) {
            setRecords([]);
            return;
          }
          throw new Error(result.error);
        }
        setRecords(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        logger.error("[useUsageRecords] Failed to load usage records", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void loadRecords();
  }, [subscriptionId]);

  return { records, loading, error };
}

export function useUpgradeRequests() {
  const [requests, setRequests] = useState<UpgradeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<UpgradeRequest[]>(`/api/upgrade-requests/my`);
      if (result.error) {
        throw new Error(result.error);
      }
      setRequests(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      logger.error("[useUpgradeRequests] Failed to load upgrade requests", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const socket: Socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on("upgrade_request:updated", () => {
      void loadRequests();
    });

    socket.on("company:pro_status_updated", () => {
      void loadRequests();
    });

    return () => {
      socket.disconnect();
    };
  }, [BACKEND_URL, loadRequests]);

  const createRequest = async (data: {
    name: string;
    companyName: string;
    email: string;
    phone?: string;
    message?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const result = await authJson<UpgradeRequest>(`/api/upgrade-requests`, "POST", data);
      if (result.error) {
        // Preserve fieldErrors when throwing error
        const error = new Error(result.error) as Error & { fieldErrors?: Record<string, string> };
        if (result.fieldErrors) {
          error.fieldErrors = result.fieldErrors;
        }
        throw error;
      }
      if (result.data) {
        setRequests((prev) => [result.data!, ...prev]);
      }
      return result.data;
    } catch (err) {
      logger.error("[useUpgradeRequests] Failed to create request", err);
      setError(err instanceof Error ? err.message : "Unknown error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { requests, loading, error, createRequest };
}

