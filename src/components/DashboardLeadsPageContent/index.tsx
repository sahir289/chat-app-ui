"use client";
import { useEffect, useState } from "react";
import { DatePicker, ConfigProvider } from "antd";
import { Search, X } from "lucide-react";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

export const dynamic = 'force-dynamic';
import { LeadsTable } from "@/components/dashboard/LeadsTable";
import { useProperty } from "@/contexts/PropertyContext";
import { useLeads } from "@/hooks/useLeads";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
import { useDashboardSocket } from "@/components/dashboard/hooks/useDashboardSocket";
import { FormInput } from "@/components/shared/FormInput";
import { PhoneInput } from "@/components/shared/PhoneInput";
import { Modal } from "@/components/shared/Modal";
import { authFetch, authGet, authJson } from "@/utils/authClient";
import type { CrmIntegrationsPayload } from "@/hooks/useCrmIntegrations";
import { useToast } from "@/contexts/ToastContext";
import { countryCodes, type CountryCodeItem } from "@/services/data/countryCodes";
import { validatePhoneLength } from "@/validators/leadFormValidators";
const { RangePicker } = DatePicker;

type ManualLeadForm = {
  fullName: string;
  email: string;
  phoneNationalDigits: string;
};

type BackfillProgress = {
  startedAt: string;
  provider: "WEBHOOK" | "HUBSPOT";
  queued: number;
  syncing: number;
  completed: number;
  failed: number;
  done: boolean;
};

const emptyForm: ManualLeadForm = {
  fullName: "",
  email: "",
  phoneNationalDigits: "",
};

const defaultCountry =
  countryCodes.find((c) => c.code === "IN") || countryCodes[0] || null;

export default function DashboardLeadsPageContent() {
  const { selectedPropertyId, selectedProperty } = useProperty();
  const { canAccessPaidFeatures, loading: accessLoading } = useFeatureAccess();
  const { success, error: showError, warning } = useToast();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>("");
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<ManualLeadForm>(emptyForm);
  const [phoneCountry, setPhoneCountry] = useState<CountryCodeItem | null>(defaultCountry);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [leadsRefreshTrigger, setLeadsRefreshTrigger] = useState(0);
  const [crmConnected, setCrmConnected] = useState(false);
  const [crmProvider, setCrmProvider] = useState<"WEBHOOK" | "HUBSPOT">("WEBHOOK");
  const [crmLoading, setCrmLoading] = useState(true);
  const [syncingLeadIds, setSyncingLeadIds] = useState<string[]>([]);
  const [bulkSyncing, setBulkSyncing] = useState(false);
  const [backfilling, setBackfilling] = useState(false);
  const [backfillProgress, setBackfillProgress] = useState<BackfillProgress | null>(null);
  const [importingCsv, setImportingCsv] = useState(false);
  const { leads, loading: loadingLeads } = useLeads({
    propertyId: selectedPropertyId,
    search: debouncedSearchTerm || undefined,
    startDate: dateRange[0] ? dateRange[0].format("YYYY-MM-DD") : null,
    endDate: dateRange[1] ? dateRange[1].format("YYYY-MM-DD") : null,
  }, leadsRefreshTrigger);

  useEffect(() => {
    let active = true;

    const loadCrmStatus = async () => {
      setCrmLoading(true);
      const result = await authGet<CrmIntegrationsPayload>("/api/crm/integrations");
      if (!active) return;
      setCrmLoading(false);

      const payload = result.data;
      if (result.error || !payload?.leadSync) {
        setCrmConnected(false);
        return;
      }

      const connectedCount = payload.leadSync.connectedProviders?.length ?? 0;
      setCrmConnected(connectedCount > 0);
      const eff = payload.leadSync.effectiveProvider;
      setCrmProvider(eff === "HUBSPOT" || eff === "WEBHOOK" ? eff : "WEBHOOK");
    };

    void loadCrmStatus();

    return () => {
      active = false;
    };
  }, []);

  // Listen for real-time updates - refresh leads when new chat is created (which may create a lead)
  useDashboardSocket({
    propertyId: selectedPropertyId,
    onChatNew: () => {
      // New chat might create a lead, refresh the list
      setLeadsRefreshTrigger(prev => prev + 1);
    },
    onChatUpdated: () => {
      // Chat updates might affect leads (e.g., visitor info updated)
      setLeadsRefreshTrigger(prev => prev + 1);
    },
    onMessage: () => {
      // New messages might include lead information
      setLeadsRefreshTrigger(prev => prev + 1);
    },
  });

  useEffect(() => {
    const handle = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 400);
    return () => clearTimeout(handle);
  }, [searchTerm]);


  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setDateRange([null, null]);
  };

  const hasActiveFilters = searchTerm.trim() !== "" || dateRange[0] !== null || dateRange[1] !== null;

  const isPro = canAccessPaidFeatures();
  const canAddManualLead = isPro && !accessLoading && Boolean(selectedPropertyId);

  const openAddModal = () => {
    setForm(emptyForm);
    setPhoneCountry(defaultCountry);
    setFieldErrors({});
    setSubmitError(null);
    setAddOpen(true);
  };

  const submitManualLead = async () => {
    if (!selectedPropertyId) {
      setSubmitError("Select a property first.");
      return;
    }
    setSubmitError(null);
    setFieldErrors({});
    setSubmitting(true);
    const body: Record<string, unknown> = {
      propertyId: selectedPropertyId,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
    };

    const national = form.phoneNationalDigits.trim();
    if (national.length > 0) {
      const phoneErr = validatePhoneLength(national, phoneCountry);
      if (phoneErr) {
        setSubmitting(false);
        setFieldErrors({ phone: phoneErr });
        return;
      }
      if (phoneCountry) {
        body.phone = `${phoneCountry.dial_code}${national}`;
      }
    }

    const result = await authJson<{ id: string }>("/api/leads/manual", "POST", body);
    setSubmitting(false);
    if (result.error) {
      setSubmitError(result.error);
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      return;
    }
    setAddOpen(false);
    setForm(emptyForm);
    setLeadsRefreshTrigger((p) => p + 1);
  };

  const refreshLeads = () => setLeadsRefreshTrigger((p) => p + 1);

  const handleSendLeadToCrm = async (leadId: string) => {
    setSyncingLeadIds((current) => [...new Set([...current, leadId])]);
    const result = await authJson<{ queued: number; skippedAlreadySynced: number; failed: number }>(
      `/api/crm/sync/lead/${leadId}`,
      "POST",
      { provider: crmProvider }
    );
    setSyncingLeadIds((current) => current.filter((id) => id !== leadId));

    if (result.error) {
      showError(result.error);
      return;
    }

    success("Lead queued for CRM sync");
    refreshLeads();
  };

  const handleSendSelectedToCrm = async (leadIds: string[]) => {
    setBulkSyncing(true);
    const result = await authJson<{ queued: number; skippedAlreadySynced: number; failed: number }>(
      "/api/crm/sync/leads/bulk",
      "POST",
      { leadIds, provider: crmProvider }
    );
    setBulkSyncing(false);

    if (result.error) {
      showError(result.error);
      return;
    }

    const summary = result.data;
    success(`CRM sync queued: ${summary?.queued ?? 0}, skipped: ${summary?.skippedAlreadySynced ?? 0}, failed: ${summary?.failed ?? 0}`);
    refreshLeads();
  };

  const handleBackfillUnsyncedLeads = async () => {
    const startedAt = new Date().toISOString();
    setBackfilling(true);
    const result = await authJson<{ queued: number; skippedAlreadySynced: number; failed: number }>(
      "/api/crm/sync/leads/backfill",
      "POST",
      {
        propertyId: selectedPropertyId || undefined,
        limit: 100,
        provider: crmProvider,
      }
    );
    setBackfilling(false);

    if (result.error) {
      showError(result.error);
      return;
    }

    const summary = result.data;
    const queued = summary?.queued ?? 0;
    setBackfillProgress({
      startedAt,
      provider: crmProvider,
      queued,
      syncing: queued,
      completed: 0,
      failed: summary?.failed ?? 0,
      done: queued === 0,
    });
    success(`CRM backfill queued: ${summary?.queued ?? 0}, skipped: ${summary?.skippedAlreadySynced ?? 0}, failed: ${summary?.failed ?? 0}`);
    refreshLeads();
  };

  useEffect(() => {
    if (!backfillProgress || backfillProgress.done || backfillProgress.queued === 0) {
      return;
    }

    let active = true;
    const timer = setInterval(async () => {
      const result = await authGet<Array<{ status: "PENDING" | "SUCCESS" | "FAILED"; trigger: string; createdAt: string; provider: string }>>(
        `/api/crm/sync/logs?provider=${backfillProgress.provider}&limit=200`
      );
      if (!active || result.error || !Array.isArray(result.data)) {
        return;
      }

      const startedAtTs = new Date(backfillProgress.startedAt).getTime();
      const relevantLogs = result.data
        .filter((log) => log.trigger === "MANUAL" && log.provider === backfillProgress.provider)
        .filter((log) => new Date(log.createdAt).getTime() >= startedAtTs)
        .slice(0, backfillProgress.queued);

      const syncing = relevantLogs.filter((log) => log.status === "PENDING").length;
      const completed = relevantLogs.filter((log) => log.status === "SUCCESS").length;
      const failed = relevantLogs.filter((log) => log.status === "FAILED").length;
      const done = completed + failed >= backfillProgress.queued;

      setBackfillProgress((current) => {
        if (!current) return current;
        return {
          ...current,
          syncing,
          completed,
          failed,
          done,
        };
      });
    }, 2000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [backfillProgress]);

  const handleImportCsv = async (file: File) => {
    if (!selectedPropertyId) {
      showError("Select a property first.");
      return;
    }

    const formData = new FormData();
    formData.append("propertyId", selectedPropertyId);
    formData.append("file", file);

    setImportingCsv(true);
    try {
      const response = await authFetch("/api/leads/import/csv", {
        method: "POST",
        body: formData,
      });
      const json = await response.json().catch(() => null);
      const isSuccess = json?.success === true || json?.ok === true;

      if (!response.ok || !isSuccess) {
        showError(json?.message || json?.error || "Failed to import CSV");
        return;
      }

      const summary = json.data as { created?: number; failed?: number; warnings?: Array<{ row: number; message: string }> } | null;
      const created = summary?.created ?? 0;
      const failed = summary?.failed ?? 0;
      const warningPreview = summary?.warnings?.slice(0, 2).map((item) => `Row ${item.row}: ${item.message}`).join("; ");
      success(`Imported ${created} lead${created === 1 ? "" : "s"}${failed ? `, skipped ${failed}` : ""}`);
      if (warningPreview) {
        warning(warningPreview);
      }
      refreshLeads();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to import CSV");
    } finally {
      setImportingCsv(false);
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 8,
          colorPrimary: "#6366f1",
        },
      }}
    >
      <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
        {/* Filters Section */}
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            {/* Search Bar - Left Side */}
            <div className="w-full sm:flex-1 max-w-md" suppressHydrationWarning>
              <div className="relative">
                <FormInput
                  placeholder="Search by name, user ID, email, phone..."
                  icon={<Search className="w-4 h-4 text-slate-400" />}
                  value={searchTerm}
                  onChange={handleSearchChange}
                  suppressHydrationWarning
                  className="w-full"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    type="button"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Calendar - Right Side */}
            <div className="flex flex-wrap items-center gap-3">
              <RangePicker
                value={dateRange[0] && dateRange[1] ? [dateRange[0], dateRange[1]] : null}
                onChange={(dates) => {
                  if (dates?.[0] && dates?.[1]) {
                    setDateRange([dates[0], dates[1]]);
                  } else {
                    setDateRange([null, null]);
                  }
                }}
                disabledDate={(current, { from }) => {
                  if (!current) return false;
                  
                  // Disable all future dates (dates after today)
                  if (current.isAfter(dayjs(), 'day')) {
                    return true;
                  }
                  
                  // Disable dates before startDate when selecting endDate
                  if (from) {
                    // When selecting end date, disable dates before start date
                    return current.isBefore(from, 'day');
                  }
                  
                  // When selecting start date, only future dates are disabled (already handled above)
                  return false;
                }}
                format="YYYY-MM-DD"
                placeholder={["Start Date", "End Date"]}
                size="large"
                className="w-full sm:w-auto"
                allowClear
                maxDate={dayjs()}
              />
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="px-3 py-2 sm:px-4 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap border border-slate-300 rounded-md hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>

        <LeadsTable
          leads={leads}
          loading={loadingLeads}
          propertyName={selectedProperty?.name}
          propertyId={selectedPropertyId}
          showAddLeadButton
          onAddLead={openAddModal}
          addLeadDisabled={!canAddManualLead}
          crmConnected={crmConnected}
          crmLoading={crmLoading}
          syncingLeadIds={syncingLeadIds}
          bulkSyncing={bulkSyncing}
          backfilling={backfilling}
          onSendLeadToCrm={handleSendLeadToCrm}
          onSendSelectedLeadsToCrm={handleSendSelectedToCrm}
          onSyncUnsyncedLeadsToCrm={handleBackfillUnsyncedLeads}
          importingCsv={importingCsv}
          onImportCsv={handleImportCsv}
        />
        {backfillProgress ? (
          <div className="mt-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
            <span className="font-medium">CRM sync progress:</span>{" "}
            Queued {backfillProgress.queued} | Syncing {backfillProgress.syncing} | Completed {backfillProgress.completed} | Failed {backfillProgress.failed}
          </div>
        ) : null}

        <Modal
          open={addOpen}
          onClose={() => !submitting && setAddOpen(false)}
          title="Add lead manually"
          size="lg"
          primaryLabel={submitting ? "Saving…" : "Save lead"}
          secondaryLabel="Cancel"
          onSecondary={() => !submitting && setAddOpen(false)}
          onPrimary={() => void submitManualLead()}
          primaryDisabled={submitting}
        >
          <div className="flex flex-col gap-3">
            {selectedProperty?.name && (
              <p className="text-xs text-slate-500">
                Property: <span className="font-medium text-slate-700">{selectedProperty.name}</span>
              </p>
            )}
            {submitError && (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {submitError}
              </p>
            )}
            <FormInput
              label="Full name"
              labelRequired
              placeholder="Enter full name"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              error={fieldErrors.fullName}
              maxLength={50}
              autoComplete="name"
            />
            <FormInput
              label="Email"
              labelRequired
              type="email"
              placeholder="Enter email address"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={fieldErrors.email}
              autoComplete="email"
            />
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-700">
                Phone <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <PhoneInput
                value={form.phoneNationalDigits}
                onChange={(digits) =>
                  setForm((f) => ({ ...f, phoneNationalDigits: digits }))
                }
                selectedCountry={phoneCountry}
                onCountrySelect={(country) => {
                  setPhoneCountry(country);
                  setForm((f) => ({ ...f, phoneNationalDigits: "" }));
                }}
                error={fieldErrors.phone}
                disabled={submitting}
              />
            </div>
          </div>
        </Modal>
      </main>
    </ConfigProvider>
  );
}
