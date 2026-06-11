"use client";

import { Card } from "antd";
import type { CrmIntegration } from "@/hooks/useCrmIntegrations";
import { CrmProviderCard } from "./CrmProviderCard";
import type { CrmPrimaryButtonStyle } from "./types";

type CrmProvidersSectionProps = {
  hubspotIntegration?: CrmIntegration;
  webhookIntegration?: CrmIntegration;
  primaryButtonStyle: CrmPrimaryButtonStyle;
  onTestHubSpot: () => void | Promise<void>;
  onTestWebhook: () => void | Promise<void>;
  onDisconnectHubSpot: () => void;
  onDisconnectWebhook: () => void;
  onConnectHubSpot: () => void;
  onConnectWebhook: () => void;
};

export function CrmProvidersSection({
  hubspotIntegration,
  webhookIntegration,
  primaryButtonStyle,
  onTestHubSpot,
  onTestWebhook,
  onDisconnectHubSpot,
  onDisconnectWebhook,
  onConnectHubSpot,
  onConnectWebhook,
}: CrmProvidersSectionProps) {
  return (
    <Card size="small" className="!rounded-xl">
      <h2 className="mb-3 text-sm font-semibold">Available Providers</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <CrmProviderCard
          provider="HUBSPOT"
          title="HubSpot CRM"
          integration={hubspotIntegration}
          primaryButtonStyle={primaryButtonStyle}
          connectLabel="Connect HubSpot"
          onTest={onTestHubSpot}
          onDisconnect={onDisconnectHubSpot}
          onConnect={onConnectHubSpot}
        />
        <CrmProviderCard
          provider="WEBHOOK"
          title="Custom Webhook"
          integration={webhookIntegration}
          primaryButtonStyle={primaryButtonStyle}
          connectLabel="Connect Webhook"
          onTest={onTestWebhook}
          onDisconnect={onDisconnectWebhook}
          onConnect={onConnectWebhook}
        />
      </div>
    </Card>
  );
}
