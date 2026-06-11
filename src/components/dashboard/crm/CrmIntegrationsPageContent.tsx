"use client";

import { useEffect, useMemo, useState } from "react";
import { theme } from "antd";
import { Skeleton } from "@/components/shared/Skeleton";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import {
  type CrmLeadSource,
  type CrmProvider,
  useCrmIntegrations,
} from "@/hooks/useCrmIntegrations";
import { CRM_BRAND_PRIMARY_COLOR } from "./constants";
import { CrmConnectModals } from "./CrmConnectModals";
import { CrmFieldMappingSection } from "./CrmFieldMappingSection";
import { CrmProvidersSection } from "./CrmProvidersSection";
import { CrmSyncActivitySection } from "./CrmSyncActivitySection";
import { CrmSyncStatCard } from "./CrmSyncStatCard";
import { CrmSyncToolbar } from "./CrmSyncToolbar";
import type { CrmSyncLogStatusFilter, SupportedCrmProvider } from "./types";
import { computeCrmSyncStats, formatRelativeTime } from "./utils";
import { useCrmFieldMapping } from "./useCrmFieldMapping";

export function CrmIntegrationsPageContent() {
  const { token } = theme.useToken();
  const primaryButtonStyle = useMemo(
    () => ({
      backgroundColor: CRM_BRAND_PRIMARY_COLOR,
      borderColor: CRM_BRAND_PRIMARY_COLOR,
      color: token.colorTextLightSolid,
    }),
    [token.colorTextLightSolid]
  );

  const {
    integrations,
    leadSync,
    mappings,
    logs,
    loading,
    error,
    connectWebhook,
    connectHubSpot,
    disconnect,
    testConnection,
    saveMapping,
    retryLeadSync,
    refresh,
    fieldsByProvider,
    backfillUnsyncedLeads,
  } = useCrmIntegrations();

  const { success, error: showError } = useToast();
  const { confirm } = useConfirmation();

  const [isWebhookModalOpen, setIsWebhookModalOpen] = useState(false);
  const [isHubSpotModalOpen, setIsHubSpotModalOpen] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [isWebhookSecretRevealOpen, setIsWebhookSecretRevealOpen] = useState(false);
  const [webhookSecretRevealOnce, setWebhookSecretRevealOnce] = useState("");
  const [hubspotToken, setHubspotToken] = useState("");
  const [hubspotPortalId, setHubspotPortalId] = useState("");
  const [isSavingConnection, setIsSavingConnection] = useState(false);

  const [selectedSource, setSelectedSource] = useState<CrmLeadSource>("WEBSITE");
  const [selectedProvider, setSelectedProvider] = useState<SupportedCrmProvider>("HUBSPOT");
  const [logStatusFilter, setLogStatusFilter] = useState<CrmSyncLogStatusFilter>("ALL");
  const [logPage, setLogPage] = useState(1);
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);
  const [isBackfillingLeads, setIsBackfillingLeads] = useState(false);

  const hubspotIntegration = integrations.find((item) => item.provider === "HUBSPOT");
  const webhookIntegration = integrations.find((item) => item.provider === "WEBHOOK");

  const syncStats = useMemo(() => computeCrmSyncStats(logs), [logs]);

  const fieldMapping = useCrmFieldMapping({
    mappings,
    fieldsByProvider,
    selectedProvider,
    selectedSource,
    onSave: async (provider, source, mappingRecord) => {
      await saveMapping(provider, source, mappingRecord);
    },
  });

  useEffect(() => {
    setLogPage(1);
  }, [logStatusFilter]);

  const handleConnectWebhook = async () => {
    if (!webhookUrl.trim()) {
      showError("Webhook URL is required");
      return;
    }
    try {
      setIsSavingConnection(true);
      const data = await connectWebhook(webhookUrl.trim(), webhookSecret.trim());
      setIsWebhookModalOpen(false);
      setWebhookUrl("");
      setWebhookSecret("");
      if (data?.webhookSecretRevealOnce) {
        setWebhookSecretRevealOnce(data.webhookSecretRevealOnce);
        setIsWebhookSecretRevealOpen(true);
      }
      success("CRM webhook connected");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to connect CRM");
    } finally {
      setIsSavingConnection(false);
    }
  };

  const handleConnectHubSpot = async () => {
    if (!hubspotToken.trim()) {
      showError("Service Key Token is required");
      return;
    }
    try {
      setIsSavingConnection(true);
      await connectHubSpot(hubspotToken.trim(), hubspotPortalId.trim() || undefined);
      setIsHubSpotModalOpen(false);
      setHubspotToken("");
      setHubspotPortalId("");
      success("HubSpot connected");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to connect HubSpot");
    } finally {
      setIsSavingConnection(false);
    }
  };

  const handleDisconnect = async (provider: SupportedCrmProvider) => {
    const integration = provider === "HUBSPOT" ? hubspotIntegration : webhookIntegration;
    if (!integration) return;

    const confirmed = await confirm({
      title: "Disconnect CRM",
      message: "CRM credentials and sync configuration for this provider will be removed.",
      confirmText: "Disconnect",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await disconnect(integration.id);
      success("CRM disconnected");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to disconnect CRM");
    }
  };

  const handleTestConnection = async (provider: SupportedCrmProvider) => {
    try {
      await testConnection(provider);
      success(provider === "HUBSPOT" ? "HubSpot connection test succeeded" : "Webhook connection test succeeded");
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : provider === "HUBSPOT"
            ? "HubSpot test failed"
            : "Webhook test failed"
      );
    }
  };

  const handleSaveMapping = async () => {
    try {
      const saved = await fieldMapping.saveMappingRows();
      if (saved) success("Field mapping saved");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to save field mapping");
    }
  };

  const handleSyncNow = async () => {
    if (!leadSync?.effectiveProvider) {
      showError("Connect a CRM integration before syncing leads.");
      return;
    }

    try {
      setIsBackfillingLeads(true);
      const summary = await backfillUnsyncedLeads({
        provider: leadSync.effectiveProvider,
        limit: 500,
      });
      const queued = summary?.queued ?? 0;
      const failed = summary?.failed ?? 0;

      if (failed > 0) {
        success(`Queued ${queued} unsynced leads for CRM sync (${failed} could not be queued).`);
      } else if (queued === 0) {
        success("No unsynced leads to send; everything in range is already synced or syncing.");
      } else {
        success(`Queued ${queued} unsynced leads for CRM sync.`);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to queue CRM sync");
    } finally {
      setIsBackfillingLeads(false);
    }
  };

  const handleRetryLead = async (logId: string, leadId: string, provider: CrmProvider) => {
    try {
      setRetryingLogId(logId);
      await retryLeadSync(leadId, provider);
      success("Lead queued for CRM sync");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Retry failed");
    } finally {
      setRetryingLogId(null);
    }
  };

  if (loading) {
    return (
      <main className="h-full min-h-0 bg-slate-50 px-4 py-4 sm:px-6 sm:py-5">
        <Skeleton className="h-80 w-full" />
      </main>
    );
  }

  return (
    <main className="h-full min-h-0 py-4 text-slate-900 sm:py-5" style={{ backgroundColor: token.colorBgLayout }}>
      <div className="mx-auto max-w-[95%] space-y-3">
        {error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>
        ) : null}

        <div className="space-y-3">
          <CrmSyncToolbar
            primaryButtonStyle={primaryButtonStyle}
            canSyncLeads={Boolean(leadSync?.effectiveProvider)}
            isBackfilling={isBackfillingLeads}
            onRefresh={() => void refresh()}
            onSyncNow={() => void handleSyncNow()}
          />
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <CrmSyncStatCard
              className="h-full"
              title="Recent successes"
              value={String(syncStats.successCount)}
              subtitle="Last 100 sync jobs"
            />
            <CrmSyncStatCard
              className="h-full"
              title="Recent failures"
              value={String(syncStats.failed)}
              variant="danger"
              subtitle="Last 100 sync jobs"
            />
            <CrmSyncStatCard
              className="h-full"
              title="Recent pending"
              value={String(syncStats.pending)}
              variant="warning"
              subtitle="Last 100 sync jobs"
            />
            <CrmSyncStatCard
              className="h-full"
              title="Last success"
              value={formatRelativeTime(syncStats.lastSyncAt)}
            />
          </section>
        </div>

        <CrmProvidersSection
          hubspotIntegration={hubspotIntegration}
          webhookIntegration={webhookIntegration}
          primaryButtonStyle={primaryButtonStyle}
          onTestHubSpot={() => void handleTestConnection("HUBSPOT")}
          onTestWebhook={() => void handleTestConnection("WEBHOOK")}
          onDisconnectHubSpot={() => void handleDisconnect("HUBSPOT")}
          onDisconnectWebhook={() => void handleDisconnect("WEBHOOK")}
          onConnectHubSpot={() => setIsHubSpotModalOpen(true)}
          onConnectWebhook={() => setIsWebhookModalOpen(true)}
        />

        <CrmFieldMappingSection
          selectedProvider={selectedProvider}
          selectedSource={selectedSource}
          mappingRows={fieldMapping.mappingRows}
          mappingError={fieldMapping.mappingError}
          chatbotFieldOptions={fieldMapping.chatbotFieldOptions}
          crmFieldOptions={fieldMapping.crmFieldOptions}
          primaryButtonStyle={primaryButtonStyle}
          onProviderChange={(provider) => {
            setSelectedProvider(provider);
            fieldMapping.clearMappingError();
          }}
          onSourceChange={(source) => {
            setSelectedSource(source);
            fieldMapping.clearMappingError();
          }}
          onSave={() => void handleSaveMapping()}
          onAddRow={fieldMapping.addMappingRow}
          onResetDefaults={fieldMapping.resetMappingRowsToDefaults}
          onUpdateRow={fieldMapping.updateMappingRow}
          onRemoveRow={fieldMapping.removeMappingRow}
        />

        <CrmSyncActivitySection
          logs={logs}
          statusFilter={logStatusFilter}
          currentPage={logPage}
          retryingLogId={retryingLogId}
          onStatusFilterChange={setLogStatusFilter}
          onPageChange={setLogPage}
          onRetryLead={handleRetryLead}
        />
      </div>

      <CrmConnectModals
        isWebhookModalOpen={isWebhookModalOpen}
        isHubSpotModalOpen={isHubSpotModalOpen}
        isWebhookSecretRevealOpen={isWebhookSecretRevealOpen}
        isSaving={isSavingConnection}
        webhookUrl={webhookUrl}
        webhookSecret={webhookSecret}
        webhookSecretRevealOnce={webhookSecretRevealOnce}
        hubspotToken={hubspotToken}
        hubspotPortalId={hubspotPortalId}
        onWebhookUrlChange={setWebhookUrl}
        onWebhookSecretChange={setWebhookSecret}
        onHubSpotTokenChange={setHubspotToken}
        onHubSpotPortalIdChange={setHubspotPortalId}
        onCloseWebhookModal={() => setIsWebhookModalOpen(false)}
        onCloseHubSpotModal={() => setIsHubSpotModalOpen(false)}
        onCloseWebhookSecretReveal={() => {
          setIsWebhookSecretRevealOpen(false);
          setWebhookSecretRevealOnce("");
        }}
        onConnectWebhook={() => void handleConnectWebhook()}
        onConnectHubSpot={() => void handleConnectHubSpot()}
      />
    </main>
  );
}
