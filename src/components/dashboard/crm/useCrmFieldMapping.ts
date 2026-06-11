import { useEffect, useMemo, useState } from "react";
import type { CrmFieldMapping, CrmLeadSource, CrmProviderFields } from "@/hooks/useCrmIntegrations";
import type { CrmFieldMappingRow, SupportedCrmProvider } from "./types";
import {
  buildMappingRowsFromRecord,
  getDefaultFieldMappings,
  validateFieldMappingRows,
} from "./utils";

type UseCrmFieldMappingParams = {
  mappings: CrmFieldMapping[];
  fieldsByProvider: Partial<Record<SupportedCrmProvider, CrmProviderFields>>;
  selectedProvider: SupportedCrmProvider;
  selectedSource: CrmLeadSource;
  onSave: (
    provider: SupportedCrmProvider,
    source: CrmLeadSource,
    mappingRecord: Record<string, string>
  ) => Promise<void>;
};

export function useCrmFieldMapping({
  mappings,
  fieldsByProvider,
  selectedProvider,
  selectedSource,
  onSave,
}: UseCrmFieldMappingParams) {
  const [mappingRows, setMappingRows] = useState<CrmFieldMappingRow[]>([]);
  const [mappingError, setMappingError] = useState<string | null>(null);

  const providerFields = fieldsByProvider[selectedProvider];
  const supportedCrmFieldKeys = useMemo(
    () => new Set((providerFields?.crmFields ?? []).map((field) => field.key)),
    [providerFields]
  );

  const defaultMappingObject = useMemo(
    () => getDefaultFieldMappings(selectedProvider),
    [selectedProvider]
  );

  const defaultMappingKeys = useMemo(
    () => new Set(Object.keys(defaultMappingObject)),
    [defaultMappingObject]
  );

  const savedMappingObject = useMemo(() => {
    const saved = mappings.find(
      (mapping) => mapping.provider === selectedProvider && mapping.source === selectedSource
    );
    return saved?.mappings ?? defaultMappingObject;
  }, [mappings, selectedProvider, selectedSource, defaultMappingObject]);

  useEffect(() => {
    setMappingRows(buildMappingRowsFromRecord(savedMappingObject, defaultMappingKeys));
    setMappingError(null);
  }, [savedMappingObject, defaultMappingKeys]);

  const chatbotFieldOptions = useMemo(
    () =>
      (providerFields?.chatbotFields ?? []).map((field) => ({
        label: `{{${field.key}}}`,
        value: field.key,
      })),
    [providerFields]
  );

  const crmFieldOptions = useMemo(
    () => (providerFields?.crmFields ?? []).map((field) => ({ label: field.key, value: field.key })),
    [providerFields]
  );

  const addMappingRow = () => {
    setMappingRows((previous) => [
      ...previous,
      { id: `custom-${Date.now()}`, sourceField: "", crmField: "", isDefault: false },
    ]);
  };

  const resetMappingRowsToDefaults = () => {
    setMappingRows(buildMappingRowsFromRecord(defaultMappingObject, defaultMappingKeys));
    setMappingError(null);
  };

  const updateMappingRow = (rowId: string, patch: Partial<Pick<CrmFieldMappingRow, "sourceField" | "crmField">>) => {
    setMappingRows((previous) =>
      previous.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
  };

  const removeMappingRow = (rowId: string) => {
    setMappingRows((previous) => previous.filter((row) => row.id !== rowId));
  };

  const clearMappingError = () => setMappingError(null);

  const saveMappingRows = async () => {
    setMappingError(null);
    const validationError = validateFieldMappingRows(mappingRows, {
      provider: selectedProvider,
      supportedCrmFieldKeys,
    });
    if (validationError) {
      setMappingError(validationError);
      return false;
    }

    await onSave(
      selectedProvider,
      selectedSource,
      Object.fromEntries(mappingRows.map((row) => [row.sourceField, row.crmField]))
    );
    return true;
  };

  return {
    mappingRows,
    mappingError,
    chatbotFieldOptions,
    crmFieldOptions,
    addMappingRow,
    resetMappingRowsToDefaults,
    updateMappingRow,
    removeMappingRow,
    clearMappingError,
    saveMappingRows,
  };
}
