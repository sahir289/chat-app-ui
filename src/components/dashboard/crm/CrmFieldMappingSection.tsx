"use client";

import { AlertCircle, Trash2 } from "lucide-react";
import { Button as AntButton, Card, Select, theme } from "antd";
import type { CrmLeadSource } from "@/hooks/useCrmIntegrations";
import { CRM_LEAD_SOURCE_OPTIONS, CRM_PRIMARY_BUTTON_CLASS } from "./constants";
import type { CrmFieldMappingRow, CrmPrimaryButtonStyle, SupportedCrmProvider } from "./types";

type SelectOption = { label: string; value: string };

type CrmFieldMappingSectionProps = {
  selectedProvider: SupportedCrmProvider;
  selectedSource: CrmLeadSource;
  mappingRows: CrmFieldMappingRow[];
  mappingError: string | null;
  chatbotFieldOptions: SelectOption[];
  crmFieldOptions: SelectOption[];
  primaryButtonStyle: CrmPrimaryButtonStyle;
  onProviderChange: (provider: SupportedCrmProvider) => void;
  onSourceChange: (source: CrmLeadSource) => void;
  onSave: () => void;
  onAddRow: () => void;
  onResetDefaults: () => void;
  onUpdateRow: (rowId: string, patch: Partial<Pick<CrmFieldMappingRow, "sourceField" | "crmField">>) => void;
  onRemoveRow: (rowId: string) => void;
};

export function CrmFieldMappingSection({
  selectedProvider,
  selectedSource,
  mappingRows,
  mappingError,
  chatbotFieldOptions,
  crmFieldOptions,
  primaryButtonStyle,
  onProviderChange,
  onSourceChange,
  onSave,
  onAddRow,
  onResetDefaults,
  onUpdateRow,
  onRemoveRow,
}: CrmFieldMappingSectionProps) {
  const { token } = theme.useToken();

  return (
    <Card size="small" className="!mt-3 !rounded-xl">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold">Field Mapping</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={selectedProvider}
            options={[
              { label: "Custom Webhook CRM", value: "WEBHOOK" },
              { label: "HubSpot CRM", value: "HUBSPOT" },
            ]}
            onChange={(value) => onProviderChange(value as SupportedCrmProvider)}
            className="min-w-[170px]"
          />
          <Select
            value={selectedSource}
            options={CRM_LEAD_SOURCE_OPTIONS.map((source) => ({ label: source, value: source }))}
            onChange={(value) => onSourceChange(value as CrmLeadSource)}
            className="min-w-[130px]"
          />
          <AntButton
            type="primary"
            className={CRM_PRIMARY_BUTTON_CLASS}
            style={primaryButtonStyle}
            onClick={onSave}
          >
            Save Mapping
          </AntButton>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="grid grid-cols-[1fr_1fr] border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase text-slate-600">
          <p>Chatbot Field (Source)</p>
          <p>CRM Field (Destination)</p>
        </div>
        {mappingRows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[1fr_1fr_auto] items-start gap-3 border-b border-slate-200 p-2.5 last:border-b-0"
          >
            <Select
              size="small"
              value={row.sourceField || undefined}
              options={chatbotFieldOptions}
              placeholder="Select chatbot field"
              onChange={(value) => onUpdateRow(row.id, { sourceField: value })}
              showSearch
              disabled={row.isDefault}
            />
            <Select
              size="small"
              mode="tags"
              maxCount={1}
              value={row.crmField ? [row.crmField] : []}
              options={crmFieldOptions}
              onChange={(values) => onUpdateRow(row.id, { crmField: values?.[0] ?? "" })}
              placeholder="Select or type CRM field"
              showSearch
            />
            <AntButton
              size="small"
              type="text"
              danger
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => onRemoveRow(row.id)}
              disabled={row.isDefault}
            />
          </div>
        ))}
      </div>

      {mappingError ? (
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-rose-700">
          <AlertCircle className="h-3.5 w-3.5" />
          {mappingError}
        </p>
      ) : null}

      <div className="mt-1 flex items-center gap-4">
        <AntButton type="link" style={{ color: token.colorPrimary }} className="!px-0" onClick={onAddRow}>
          + Add Field Mapping
        </AntButton>
        <AntButton type="link" className="!px-0" onClick={onResetDefaults}>
          Reset to default
        </AntButton>
      </div>
    </Card>
  );
}
