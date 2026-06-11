import type { CrmSyncLog } from "@/hooks/useCrmIntegrations";
import {
  CRM_HUBSPOT_DEFAULT_MAPPINGS,
  CRM_WEBHOOK_DEFAULT_MAPPINGS,
} from "./constants";
import type { CrmFieldMappingRow, CrmSyncStats, SupportedCrmProvider } from "./types";

export function getDefaultFieldMappings(provider: SupportedCrmProvider): Record<string, string> {
  const rows = provider === "HUBSPOT" ? CRM_HUBSPOT_DEFAULT_MAPPINGS : CRM_WEBHOOK_DEFAULT_MAPPINGS;
  return Object.fromEntries(rows);
}

export function buildMappingRowsFromRecord(
  mappings: Record<string, string>,
  defaultMappingKeys: Set<string>
): CrmFieldMappingRow[] {
  return Object.entries(mappings).map(([sourceField, crmField], index) => ({
    id: `${sourceField}-${index}`,
    sourceField,
    crmField,
    isDefault: defaultMappingKeys.has(sourceField),
  }));
}

export function computeCrmSyncStats(logs: CrmSyncLog[]): CrmSyncStats {
  const successCount = logs.filter((log) => log.status === "SUCCESS").length;
  const failed = logs.filter((log) => log.status === "FAILED").length;
  const pending = logs.filter((log) => log.status === "PENDING").length;
  const lastSyncAt = logs.find((log) => log.status === "SUCCESS")?.createdAt ?? null;

  return {
    successCount,
    failed,
    pending,
    total: logs.length,
    lastSyncAt,
  };
}

export function validateFieldMappingRows(
  rows: CrmFieldMappingRow[],
  options: { provider: SupportedCrmProvider; supportedCrmFieldKeys: Set<string> }
): string | null {
  const hasEmptyRows = rows.some((row) => !row.sourceField.trim() || !row.crmField.trim());
  if (hasEmptyRows) {
    return "Please fill both chatbot and CRM fields for all rows, or remove empty rows.";
  }

  const sourceFieldSet = new Set<string>();
  const duplicateSource = rows.find((row) => {
    if (sourceFieldSet.has(row.sourceField)) return true;
    sourceFieldSet.add(row.sourceField);
    return false;
  });
  if (duplicateSource) {
    return "Duplicate chatbot fields are not allowed.";
  }

  const crmFieldSet = new Set<string>();
  const duplicateCrm = rows.find((row) => {
    if (crmFieldSet.has(row.crmField)) return true;
    crmFieldSet.add(row.crmField);
    return false;
  });
  if (duplicateCrm) {
    return "Duplicate CRM destination fields are not allowed.";
  }

  if (options.provider === "HUBSPOT") {
    const hasUnsupportedField = rows.some((row) => !options.supportedCrmFieldKeys.has(row.crmField));
    if (hasUnsupportedField) {
      return "This CRM field may not exist in HubSpot. Please create it in HubSpot first or remove this mapping.";
    }
  }

  return null;
}

export function formatCrmSyncTrigger(trigger: string): string {
  return trigger
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatCrmProviderLabel(provider: string): string {
  return provider === "WEBHOOK" ? "Custom Webhook" : provider;
}

export function extractCrmSyncLogLeadValue(log: unknown, key: "leadName" | "leadEmail"): string {
  if (!log || typeof log !== "object") return "";
  const record = log as Record<string, unknown>;
  const top = record[key];
  if (typeof top === "string" && top.trim()) return top;

  const payload = record.requestPayload;
  if (!payload || typeof payload !== "object") return "";
  const lead = (payload as { lead?: Record<string, unknown> }).lead;
  if (!lead || typeof lead !== "object") return "";

  if (key === "leadName") {
    const name = lead.name ?? lead.fullName;
    return typeof name === "string" ? name : "";
  }

  const email = lead.email;
  return typeof email === "string" ? email : "";
}

export function getCrmSyncLogWarning(log: unknown): string {
  if (!log || typeof log !== "object") return "";
  const responsePayload = (log as { responsePayload?: unknown }).responsePayload;
  if (!responsePayload || typeof responsePayload !== "object") return "";
  const warning = (responsePayload as { warning?: unknown }).warning;
  return typeof warning === "string" ? warning : "";
}

export function getCrmSyncStatusTagClass(status: string): string {
  if (status === "SUCCESS") return "bg-emerald-50 text-emerald-700";
  if (status === "FAILED") return "bg-rose-50 text-rose-700";
  return "bg-amber-50 text-amber-700";
}

export function formatRelativeTime(dateValue: string | null): string {
  if (!dateValue) return "--";
  const diffMs = Date.now() - new Date(dateValue).getTime();
  if (diffMs < 60_000) return "just now";
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) return `${minutes} mins ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hrs ago`;
  const days = Math.floor(hours / 24);
  return `${days} days ago`;
}
