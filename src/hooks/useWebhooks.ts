import { useEffect, useState } from "react";
import { authGet, authJson } from "@/utils/authClient";

import { logger } from "@/utils/logger";
export type Webhook = {
  id: string;
  companyId: string;
  url: string;
  events: string[];
  isActive: boolean;
  lastTriggeredAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WebhookDelivery = {
  id: string;
  webhookId: string;
  event: string;
  payload: any;
  statusCode?: number | null;
  response?: string | null;
  error?: string | null;
  attemptedAt: string;
};

export function useWebhooks() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWebhooks = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<Webhook[]>(`/api/webhooks`);
        if (result.error) {
          // Handle PRO access errors gracefully - it's normal if user doesn't have PRO access
          if (result.error.includes("PRO access") || result.error.includes("upgrade to Pro") || result.error.includes("feature access")) {
            setWebhooks([]);
            return;
          }
          throw new Error(result.error);
        }
        setWebhooks(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        logger.error("[useWebhooks] Failed to load webhooks", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void loadWebhooks();
  }, []);

  const refresh = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<Webhook[]>(`/api/webhooks`);
      if (result.error) {
        // Handle PRO access errors gracefully - it's normal if user doesn't have PRO access
        if (result.error.includes("PRO access") || result.error.includes("upgrade to Pro") || result.error.includes("feature access")) {
          setWebhooks([]);
          return;
        }
        throw new Error(result.error);
      }
      setWebhooks(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      logger.error("[useWebhooks] Failed to refresh", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const createWebhook = async (data: { url: string; events: string[]; isActive?: boolean }) => {
    const result = await authJson<Webhook>("/api/webhooks", "POST", data);
    if (result.error) {
      throw new Error(result.error);
    }
    await refresh();
    return result.data;
  };

  const updateWebhook = async (id: string, data: { url?: string; events?: string[]; isActive?: boolean }) => {
    const result = await authJson<Webhook>(`/api/webhooks/${id}`, "PATCH", data);
    if (result.error) {
      throw new Error(result.error);
    }
    await refresh();
    return result.data;
  };

  const deleteWebhook = async (id: string) => {
    const result = await authJson(`/api/webhooks/${id}`, "DELETE");
    if (result.error) {
      throw new Error(result.error);
    }
    await refresh();
  };

  const testWebhook = async (id: string, event: string, payload?: any) => {
    const result = await authJson(`/api/webhooks/${id}/test`, "POST", { event, payload });
    if (result.error) {
      throw new Error(result.error);
    }
    return result.data;
  };

  return { webhooks, loading, error, refresh, createWebhook, updateWebhook, deleteWebhook, testWebhook };
}

export function useWebhookDeliveries(webhookId: string) {
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!webhookId) {
      setDeliveries([]);
      return;
    }

    const loadDeliveries = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<WebhookDelivery[]>(`/api/webhooks/${webhookId}/deliveries`);
        if (result.error) {
          // Handle PRO access errors gracefully - it's normal if user doesn't have PRO access
          if (result.error.includes("PRO access") || result.error.includes("upgrade to Pro") || result.error.includes("feature access")) {
            setDeliveries([]);
            return;
          }
          throw new Error(result.error);
        }
        setDeliveries(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        logger.error("[useWebhookDeliveries] Failed to load deliveries", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void loadDeliveries();
  }, [webhookId]);

  return { deliveries, loading, error };
}

