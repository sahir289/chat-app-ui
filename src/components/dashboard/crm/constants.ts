import type { CrmLeadSource } from "@/hooks/useCrmIntegrations";

export const CRM_SYNC_LOG_PAGE_SIZE = 10;

export const CRM_LEAD_SOURCE_OPTIONS: CrmLeadSource[] = [
  "WEBSITE",
  "WHATSAPP",
  "INSTAGRAM",
  "FACEBOOK",
  "MANUAL",
  "API",
];

export const CRM_WEBHOOK_DEFAULT_MAPPINGS: ReadonlyArray<readonly [string, string]> = [
  ["visitor.name", "firstname"],
  ["visitor.userId", "user_id"],
  ["visitor.email", "email"],
  ["visitor.phone", "phone"],
  ["lead.companyName", "company"],
  ["lead.source", "lead_source"],
  ["lead.channel", "lead_channel"],
  ["lead.status", "lead_status"],
];

export const CRM_HUBSPOT_DEFAULT_MAPPINGS: ReadonlyArray<readonly [string, string]> = [
  ...CRM_WEBHOOK_DEFAULT_MAPPINGS,
  ["lead.id", "chatbot_lead_id"],
];

export const CRM_PRIMARY_BUTTON_CLASS =
  "!h-8 border-[#292555] !rounded-md !px-3 !text-xs !font-medium !text-white !bg-[#292555]";

export const CRM_SECONDARY_BUTTON_CLASS = "!h-8 !rounded-md !px-3 !text-xs !font-medium";

export const CRM_DANGER_BUTTON_CLASS = "!h-8 !rounded-md !px-3 !text-xs !font-medium";

export const CRM_BRAND_PRIMARY_COLOR = "#292555";
