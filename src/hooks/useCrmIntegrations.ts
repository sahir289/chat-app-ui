import { useCallback, useEffect, useRef, useState } from "react";
import { authGet, authJson } from "@/utils/authClient";

export type CrmProvider = "WEBHOOK" | "HUBSPOT" | "ZOHO" | "SALESFORCE" | "PIPEDRIVE" | "FRESHSALES";
export type CrmLeadSource = "WEBSITE" | "WHATSAPP" | "INSTAGRAM" | "FACEBOOK" | "MANUAL" | "API";

export type CrmIntegration = {
  id: string;
  provider: CrmProvider;
  status: "CONNECTED" | "DISCONNECTED" | "ERROR";
  lastSyncAt?: string | null;
  lastError?: string | null;
  createdAt: string;
  updatedAt: string;
  /** Present only once when the backend auto-generated a webhook signing secret. */
  webhookSecretRevealOnce?: string;
};

export type CrmLeadSyncMeta = {
  primaryProvider: Extract<CrmProvider, "WEBHOOK" | "HUBSPOT"> | null;
  effectiveProvider: Extract<CrmProvider, "WEBHOOK" | "HUBSPOT"> | null;
  connectedProviders: Extract<CrmProvider, "WEBHOOK" | "HUBSPOT">[];
  requiresPrimaryChoice: boolean;
};

export type CrmIntegrationsPayload = {
  integrations: CrmIntegration[];
  leadSync: CrmLeadSyncMeta;
};

export type CrmFieldMapping = {
  id: string;
  provider: CrmProvider;
  source: CrmLeadSource;
  mappings: Record<string, string>;
};

export type CrmFieldDefinition = {
  key: string;
  label: string;
  required?: boolean;
};

export type CrmProviderFields = {
  chatbotFields: CrmFieldDefinition[];
  crmFields: CrmFieldDefinition[];
  defaultMappings: Record<string, string>;
};

export type CrmSyncLog = {
  id: string;
  leadId?: string | null;
  provider: CrmProvider;
  action: string;
  trigger: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  errorMessage?: string | null;
  requestPayload?: unknown;
  responsePayload?: {
    warning?: string | null;
    skippedUnsupportedProperties?: string[];
  } | null;
  retryCount: number;
  createdAt: string;
};

type UseCrmIntegrationsOptions = {
  enabled?: boolean;
  realtimeRefreshMs?: number;
  /** Max CRM sync log rows to load (backend caps at 100). */
  syncLogsLimit?: number;
};

export function useCrmIntegrations(options?: UseCrmIntegrationsOptions) {
  const enabled = options?.enabled ?? true;
  const realtimeRefreshMs = options?.realtimeRefreshMs ?? 10000;
  const syncLogsLimit = Math.min(Math.max(options?.syncLogsLimit ?? 100, 1), 100);
  const [integrations, setIntegrations] = useState<CrmIntegration[]>([]);
  const [leadSync, setLeadSync] = useState<CrmLeadSyncMeta | null>(null);
  const [mappings, setMappings] = useState<CrmFieldMapping[]>([]);
  const [logs, setLogs] = useState<CrmSyncLog[]>([]);
  const [fieldsByProvider, setFieldsByProvider] = useState<
    Partial<Record<Extract<CrmProvider, "WEBHOOK" | "HUBSPOT">, CrmProviderFields>>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(true);
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  const refresh = useCallback(async (refreshOptions?: { silent?: boolean }) => {
    if (!enabled) {
      setLoading(false);
      setError(null);
      return;
    }
    const isSilentRefresh = refreshOptions?.silent ?? false;
    if (isSilentRefresh && loadingRef.current) {
      return;
    }
    if (!isSilentRefresh) {
      setLoading(true);
    }
    setError(null);

    const [integrationsResult, logsResult] = await Promise.all([
      authGet<CrmIntegrationsPayload>("/api/crm/integrations"),
      authGet<CrmSyncLog[]>(`/api/crm/sync/logs?limit=${syncLogsLimit}`),
    ]);
    const [webhookMappingsResult, hubspotMappingsResult, webhookFieldsResult, hubspotFieldsResult] = await Promise.all([
      authGet<CrmFieldMapping[]>("/api/crm/field-mapping?provider=WEBHOOK"),
      authGet<CrmFieldMapping[]>("/api/crm/field-mapping?provider=HUBSPOT"),
      authGet<CrmProviderFields>("/api/crm/fields/WEBHOOK"),
      authGet<CrmProviderFields>("/api/crm/fields/HUBSPOT"),
    ]);

    if (!isSilentRefresh) {
      setLoading(false);
    }

    const nextError = integrationsResult.error ||
      webhookMappingsResult.error ||
      hubspotMappingsResult.error ||
      webhookFieldsResult.error ||
      hubspotFieldsResult.error ||
      logsResult.error;
    if (nextError) {
      setError(nextError);
      return;
    }

    const payload = integrationsResult.data;
    const nextIntegrations = payload?.integrations && Array.isArray(payload.integrations) ? payload.integrations : [];
    setIntegrations(nextIntegrations);
    setLeadSync(payload?.leadSync ?? null);
    setMappings([
      ...(Array.isArray(webhookMappingsResult.data) ? webhookMappingsResult.data : []),
      ...(Array.isArray(hubspotMappingsResult.data) ? hubspotMappingsResult.data : []),
    ]);
    setFieldsByProvider({
      WEBHOOK: webhookFieldsResult.data || undefined,
      HUBSPOT: hubspotFieldsResult.data || undefined,
    });
    setLogs(Array.isArray(logsResult.data) ? logsResult.data : []);
  }, [enabled, syncLogsLimit]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      setError(null);
      return;
    }
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled || realtimeRefreshMs <= 0) return;

    const timer = window.setInterval(() => {
      void refresh({ silent: true });
    }, realtimeRefreshMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [enabled, realtimeRefreshMs, refresh]);

  const connectWebhook = async (webhookUrl: string, webhookSecret?: string) => {
    const trimmedSecret = webhookSecret?.trim() ?? "";
    const result = await authJson<CrmIntegration>("/api/crm/integrations/connect", "POST", {
      provider: "WEBHOOK",
      webhookUrl,
      ...(trimmedSecret
        ? { webhookSecret: trimmedSecret }
        : { generateWebhookSecret: true }),
    });
    if (result.error) throw new Error(result.error);
    await refresh();
    return result.data;
  };

  const connectHubSpot = async (serviceKeyToken: string, portalId?: string) => {
    const result = await authJson<CrmIntegration>("/api/crm/integrations/connect", "POST", {
      provider: "HUBSPOT",
      serviceKeyToken,
      portalId: portalId || undefined,
    });
    if (result.error) throw new Error(result.error);
    await refresh();
    return result.data;
  };

  const disconnect = async (id: string) => {
    const result = await authJson(`/api/crm/integrations/${id}`, "DELETE");
    if (result.error) throw new Error(result.error);
    await refresh();
  };

  const testConnection = async (provider: CrmProvider = "WEBHOOK") => {
    const result = await authJson("/api/crm/webhook/test", "POST", { provider });
    if (result.error) throw new Error(result.error);
    await refresh();
    return result.data;
  };

  const saveMapping = async (provider: CrmProvider, source: CrmLeadSource, nextMappings: Record<string, string>) => {
    const result = await authJson<CrmFieldMapping>("/api/crm/field-mapping", "POST", {
      provider,
      source,
      mappings: nextMappings,
    });
    if (result.error) throw new Error(result.error);
    await refresh();
    return result.data;
  };

  const retryLeadSync = async (leadId: string, provider: CrmProvider) => {
    const result = await authJson<{ queued?: boolean }>(`/api/crm/sync/lead/${encodeURIComponent(leadId)}`, "POST", {
      provider,
    });
    if (result.error) throw new Error(result.error);
    await refresh({ silent: true });
    return result.data;
  };

  const setPrimaryLeadSyncProvider = async (provider: Extract<CrmProvider, "WEBHOOK" | "HUBSPOT">) => {
    const result = await authJson<CrmLeadSyncMeta>("/api/crm/integrations/primary-provider", "POST", {
      provider,
    });
    if (result.error) throw new Error(result.error);
    await refresh({ silent: true });
    return result.data;
  };

  const backfillUnsyncedLeads = async (body?: {
    provider?: Extract<CrmProvider, "WEBHOOK" | "HUBSPOT">;
    limit?: number;
    source?: string;
    propertyId?: string;
  }) => {
    const result = await authJson<{ queued: number; skippedAlreadySynced: number; failed: number }>(
      "/api/crm/sync/leads/backfill",
      "POST",
      { ...(body ?? {}) }
    );
    if (result.error) throw new Error(result.error);
    await refresh({ silent: true });
    return result.data;
  };

  return {
    integrations,
    leadSync,
    mappings,
    fieldsByProvider,
    logs,
    loading,
    error,
    refresh,
    connectWebhook,
    connectHubSpot,
    disconnect,
    testConnection,
    saveMapping,
    retryLeadSync,
    setPrimaryLeadSyncProvider,
    backfillUnsyncedLeads,
  };
}
