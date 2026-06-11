"use client";

import { logger } from "@/utils/logger";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { authGet, authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { Select, Tag } from "antd";
import type { Company } from "./types";

type CatalogModel = { id: string; created?: number };

export function CompanyOpenAiModelsSection({
  company,
  onSaved,
}: {
  company: Company;
  onSaved: () => void;
}) {
  const { success, error: showError } = useToast();
  const [catalog, setCatalog] = useState<CatalogModel[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  const isPro = company.isPro === true;
  const selectedIds = useMemo(() => Array.from(selected), [selected]);
  const selectedModels = useMemo(() => catalog.filter((m) => selected.has(m.id)), [catalog, selected]);
  const modelOptions = useMemo(
    () => catalog.map((m) => ({ value: m.id, label: m.id })),
    [catalog]
  );

  useEffect(() => {
    setSelected(new Set(company.allowedOpenAiChatModels ?? []));
  }, [company.id, company.allowedOpenAiChatModels]);

  const loadCatalog = useCallback(async () => {
    try {
      setLoadingCatalog(true);
      const result = await authGet<{ models: CatalogModel[] }>("/api/super-admin/openai/models");
      if (result.error) {
        throw new Error(result.error);
      }
      const models = result.data?.models ?? [];
      const list = Array.isArray(models) ? models : [];
      setCatalog(
        [...list].sort((a, b) => (b.created ?? 0) - (a.created ?? 0) || a.id.localeCompare(b.id))
      );
    } catch (e) {
      logger.error("[CompanyOpenAiModelsSection] Failed to load OpenAI models", e);
      showError(e instanceof Error ? e.message : "Failed to load OpenAI models");
      setCatalog([]);
    } finally {
      setLoadingCatalog(false);
    }
  }, [showError]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const handleSave = async () => {
    if (!isPro) {
      showError("Only Pro companies can be assigned chat models.");
      return;
    }
    try {
      setSaving(true);
      const result = await authJson(`/api/company/${company.id}/openai-chat-models`, "PUT", {
        modelIds: Array.from(selected),
      });
      if (result.error) {
        showError(result.error);
        return;
      }
      success("OpenAI model access updated");
      onSaved();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="mt-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">OpenAI chat models</h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm max-w-7xl">
            Choose which models this Pro company may use.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full sm:w-auto"
          onClick={() => void loadCatalog()}
          disabled={loadingCatalog}
        >
          Refresh catalog
        </Button>
      </div>

      {loadingCatalog ? (
        <p className="text-sm text-slate-500">Loading model catalog from OpenAI…</p>
      ) : catalog.length === 0 ? (
        <p className="text-sm text-slate-500">
          No models returned. Check that OPENAI_PRO_API_KEY is set on the server, then click Refresh catalog.
        </p>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/80 p-4 sm:p-5">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500 sm:text-sm">
              Showing {catalog.length} models • Selected {selected.size}
            </p>
          </div>

          <div className="w-full">
            <Select
              mode="multiple"
              value={selectedIds}
              onChange={(values) => setSelected(new Set(values))}
              options={modelOptions}
              disabled={!isPro}
              loading={loadingCatalog}
              showSearch
              allowClear
              size="large"
              className="w-full"
              maxTagCount="responsive"
              optionFilterProp="label"
              placeholder={isPro ? "Select models" : "Enable Pro to assign models"}
              notFoundContent="No models match your search."
              popupMatchSelectWidth={false}
            />
            <p className="mt-2 text-xs text-slate-500">
              Search by model name and select one or more models to allow access.
            </p>
          </div>

          {selectedModels.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {selectedModels.slice(0, 12).map((model) => (
                <Tag key={model.id} className="rounded-full px-2.5 py-0.5 font-mono text-xs">
                  {model.id}
                </Tag>
              ))}
              {selectedModels.length > 12 && (
                <Tag className="rounded-full px-2.5 py-0.5 text-xs">
                  +{selectedModels.length - 12} more
                </Tag>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={() => void handleSave()}
          disabled={!isPro || saving || loadingCatalog}
        >
          {saving ? "Saving…" : "Save model access"}
        </Button>
      </div>
    </Card>
  );
}
