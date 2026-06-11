"use client";

import { Building2, Webhook } from "lucide-react";
import { Button as AntButton, Card, Tag, theme } from "antd";
import type { CrmIntegration } from "@/hooks/useCrmIntegrations";
import {
  CRM_DANGER_BUTTON_CLASS,
  CRM_PRIMARY_BUTTON_CLASS,
  CRM_SECONDARY_BUTTON_CLASS,
} from "./constants";
import type { CrmPrimaryButtonStyle, SupportedCrmProvider } from "./types";

type CrmProviderCardProps = {
  provider: SupportedCrmProvider;
  title: string;
  integration?: CrmIntegration;
  primaryButtonStyle: CrmPrimaryButtonStyle;
  connectLabel: string;
  onTest: () => void | Promise<void>;
  onDisconnect: () => void;
  onConnect: () => void;
};

export function CrmProviderCard({
  provider,
  title,
  integration,
  primaryButtonStyle,
  connectLabel,
  onTest,
  onDisconnect,
  onConnect,
}: CrmProviderCardProps) {
  const { token } = theme.useToken();
  const isConnected = integration?.status === "CONNECTED";
  const ProviderIcon = provider === "HUBSPOT" ? Building2 : Webhook;

  const connectButtonStyle = { borderColor: token.colorPrimaryBorder };
  const disconnectButtonStyle = {
    color: token.colorError,
    borderColor: token.colorErrorBorder,
    backgroundColor: token.colorErrorBg,
  };
  const iconWrapperStyle = {
    color: token.colorPrimary,
    backgroundColor: token.colorPrimaryBg,
    borderColor: token.colorPrimaryBorder,
  };
  const connectedTagStyle = {
    color: token.colorPrimary,
    borderColor: token.colorPrimaryBorder,
    backgroundColor: token.colorPrimaryBg,
  };
  const disconnectedTagStyle = {
    color: token.colorTextSecondary,
    borderColor: token.colorBorderSecondary,
    backgroundColor: token.colorFillTertiary,
  };

  return (
    <Card
      size="small"
      className="!rounded-xl !border-slate-200"
      style={isConnected ? { borderColor: token.colorPrimaryBorder } : undefined}
      styles={{ body: { padding: 12 } }}
    >
      <div className="mb-2 flex items-center justify-between">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border"
          style={iconWrapperStyle}
          aria-hidden
        >
          <ProviderIcon className="h-4 w-4" />
        </span>
        <Tag
          style={isConnected ? connectedTagStyle : disconnectedTagStyle}
          className="!mr-0 !rounded-full !px-2.5 !py-0.5 !text-[10px] !font-semibold"
        >
          {isConnected ? "CONNECTED" : "DISCONNECTED"}
        </Tag>
      </div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="mb-2 text-[11px] text-slate-500">
        Last sync: {integration?.lastSyncAt ? new Date(integration.lastSyncAt).toLocaleString() : "--"}
      </p>
      <div className="flex gap-2">
        {isConnected ? (
          <>
            <AntButton
              size="small"
              type="default"
              className={CRM_SECONDARY_BUTTON_CLASS}
              style={connectButtonStyle}
              onClick={onTest}
            >
              Test
            </AntButton>
            <AntButton
              size="small"
              type="default"
              className={CRM_DANGER_BUTTON_CLASS}
              style={disconnectButtonStyle}
              onClick={onDisconnect}
            >
              Disconnect
            </AntButton>
          </>
        ) : (
          <AntButton
            size="small"
            type="primary"
            className={CRM_PRIMARY_BUTTON_CLASS}
            style={primaryButtonStyle}
            onClick={onConnect}
          >
            {connectLabel}
          </AntButton>
        )}
      </div>
    </Card>
  );
}
