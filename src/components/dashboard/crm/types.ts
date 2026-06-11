import type { CrmProvider, CrmSyncLog } from "@/hooks/useCrmIntegrations";

export type SupportedCrmProvider = Extract<CrmProvider, "WEBHOOK" | "HUBSPOT">;

export type CrmFieldMappingRow = {
  id: string;
  sourceField: string;
  crmField: string;
  isDefault: boolean;
};

export type CrmSyncLogStatusFilter = "ALL" | CrmSyncLog["status"];

export type CrmSyncStats = {
  successCount: number;
  failed: number;
  pending: number;
  total: number;
  lastSyncAt: string | null;
};

export type CrmPrimaryButtonStyle = {
  backgroundColor: string;
  borderColor: string;
  color: string;
};
