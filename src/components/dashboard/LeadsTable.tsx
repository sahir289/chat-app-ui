"use client";

import { logger } from "@/utils/logger";
import { useRouter } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import { EmptyState } from "../shared/EmptyState";
import { useUpgradeModal } from "../../contexts/UpgradeModalContext";
import { Button } from "../shared/Button";
import { Modal } from "../shared/Modal";
import { Table, ConfigProvider, Dropdown, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { MenuProps } from "antd";
import type { Lead } from "../../hooks/useLeads";
import Link from "next/link";
import { Download, FileText, FileSpreadsheet, File, AlertCircle, UserPlus, Send, UploadCloud, FileUp } from "lucide-react";
import { exportLeads } from "../../utils/exportLeads";
import { useFeatureAccess } from "../../hooks/useFeatureAccess";

interface LeadsTableProps {
  leads: Lead[];
  loading: boolean;
  propertyName?: string | null;
  propertyId?: string | null;
  showAddLeadButton?: boolean;
  onAddLead?: () => void;
  addLeadDisabled?: boolean;
  crmConnected?: boolean;
  crmLoading?: boolean;
  syncingLeadIds?: string[];
  bulkSyncing?: boolean;
  backfilling?: boolean;
  importingCsv?: boolean;
  onSendLeadToCrm?: (leadId: string) => void | Promise<void>;
  onSendSelectedLeadsToCrm?: (leadIds: string[]) => void | Promise<void>;
  onSyncUnsyncedLeadsToCrm?: () => void | Promise<void>;
  onImportCsv?: (file: File) => void | Promise<void>;
}

export function LeadsTable({
  leads,
  loading,
  propertyName,
  propertyId,
  showAddLeadButton = false,
  onAddLead,
  addLeadDisabled = false,
  crmConnected = false,
  crmLoading = false,
  syncingLeadIds = [],
  bulkSyncing = false,
  backfilling = false,
  importingCsv = false,
  onSendLeadToCrm,
  onSendSelectedLeadsToCrm,
  onSyncUnsyncedLeadsToCrm,
  onImportCsv,
}: LeadsTableProps) {
  const { message } = App.useApp();
  const router = useRouter();
  const { openModal: openUpgradeModal } = useUpgradeModal();
  const { hasFeature, canAccessPaidFeatures, loading: accessLoading } = useFeatureAccess();
  const [pageSize, setPageSize] = useState(10);
  const [exporting, setExporting] = useState<"csv" | "pdf" | "excel" | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showFreeLimitPopup, setShowFreeLimitPopup] = useState(false);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  
  // Check if user has Pro access for data export
  // Free trial users can also export (once, with 10 leads limit)
  const isPro = canAccessPaidFeatures();
  const crmFeatureLocked = !accessLoading && !isPro;
  const canExport = hasFeature("data_export") || !isPro; // Allow free trial users to attempt export

  const formatLeadDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleExport = async (format: "csv" | "pdf" | "excel") => {
    // Pro users need feature access
    if (isPro && !hasFeature("data_export")) {
      openUpgradeModal();
      return;
    }

    try {
      setExporting(format);
      await exportLeads(format, propertyId || undefined);
      
      // Show success message with info for free trial users
      if (!isPro) {
        message.success({
          content: "Leads exported successfully! (Free trial: 1 export of up to 10 leads. Upgrade for unlimited exports.)",
          duration: 5,
        });
      } else {
        message.success(`Leads exported successfully as ${format.toUpperCase()}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : `Failed to export leads as ${format.toUpperCase()}`;
      
      // Check if error is about free export limit exceeded
      const isFreeLimitExceeded = 
        errorMessage.includes("already used your free export") ||
        errorMessage.includes("free export");
      
      // Check if it's a general upgrade error
      const isUpgradeError = 
        errorMessage.includes("Pro access") ||
        errorMessage.includes("upgrade") ||
        errorMessage.includes("Upgrade") ||
        errorMessage.includes("Export feature requires");
      
      if (isFreeLimitExceeded) {
        // Show custom popup for free limit exceeded
        setShowFreeLimitPopup(true);
      } else if (isUpgradeError) {
        openUpgradeModal();
      } else {
        // Only log unexpected errors
        logger.error("[LeadsTable] Export error:", error);
        message.error(errorMessage);
      }
    } finally {
      setExporting(null);
    }
  };

  const exportMenuItems: MenuProps["items"] = [
    {
      key: "csv",
      label: "Export as CSV",
      icon: <FileText className="w-4 h-4" />,
      onClick: () => handleExport("csv"),
      disabled: exporting !== null || leads.length === 0 || !canExport,
    },
    {
      key: "pdf",
      label: "Export as PDF",
      icon: <File className="w-4 h-4" />,
      onClick: () => handleExport("pdf"),
      disabled: exporting !== null || leads.length === 0 || !canExport,
    },
    {
      key: "excel",
      label: "Export as Excel",
      icon: <FileSpreadsheet className="w-4 h-4" />,
      onClick: () => handleExport("excel"),
      disabled: exporting !== null || leads.length === 0 || !canExport,
    },
  ];

  const selectedSendableLeadIds = selectedLeadIds
    .map(String)
    .filter((leadId) => {
      const lead = leads.find((item) => item.id === leadId);
      return lead && !lead.isBlurred && lead.crmStatus !== "Synced" && lead.crmStatus !== "Queued";
    });

  const canUseCrmActions = !crmFeatureLocked && crmConnected && !crmLoading;
  const canImportCsv = showAddLeadButton && Boolean(propertyId) && !addLeadDisabled;
  const lockedButtonClass = crmFeatureLocked
    ? "disabled:!bg-slate-500 disabled:!text-slate-50 disabled:!border-slate-500 disabled:!shadow-none"
    : "";

  const columns: ColumnsType<Lead> = [
    {
      title: "Name",
      dataIndex: "fullName",
      key: "fullName",
      width: "20%",
      render: (text: string, record: Lead) => {
        const isBlurred = record.isBlurred === true;
        return (
          <span
            className={isBlurred ? "text-slate-400 blur-sm" : "text-slate-900 font-medium"}
          >
            {text}
          </span>
        );
      },
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
      title: "User ID",
      dataIndex: "userId",
      key: "userId",
      width: "25%",
      render: (_text: string | null, record: Lead) => {
        const isBlurred = record.isBlurred === true;
        const displayValue = record.userId || record.email;
        if (isBlurred) {
          return <span className="text-slate-400">Hidden</span>;
        }
        if (!displayValue) {
          return <span className="text-slate-400">—</span>;
        }
        if (record.email && !record.userId) {
          return (
            <Link
              href={`mailto:${record.email}`}
              className="text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer break-all text-xs sm:text-sm"
            >
              {record.email}
            </Link>
          );
        }
        return (
          <span className="text-slate-900 break-all text-xs sm:text-sm font-mono">
            {displayValue}
          </span>
        );
      },
      responsive: ["sm", "md", "lg", "xl"],
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      width: "15%",
      render: (text: string | null, record: Lead) => {
        const isBlurred = record.isBlurred === true;
        if (isBlurred) {
          return <span className="text-slate-400">Hidden</span>;
        }
        if (!text) {
          return <span className="text-slate-400">—</span>;
        }
        return (
          <Link
            href={`tel:${text}`}
            className="text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer text-xs sm:text-sm whitespace-nowrap"
          >
            {text}
          </Link>
        );
      },
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      width: "20%",
      render: (text: string) => (
        <span className="text-xs text-slate-500 whitespace-nowrap">{formatLeadDate(text)}</span>
      ),
      responsive: ["lg", "xl"],
      sorter: (a, b) => {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      },
    },
    {
      title: "CRM",
      key: "crmStatus",
      width: "18%",
      render: (_: unknown, record: Lead) => {
        const status = record.crmStatus ?? "Not synced";
        return (
          <div className="min-w-[150px]">
            <span className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${crmStatusClass(status)}`}>
              {status}
            </span>
            {record.crmLastSyncedAt ? (
              <p className="mt-1 text-[11px] text-slate-500">
                {new Date(record.crmLastSyncedAt).toLocaleString()}
              </p>
            ) : null}
            {record.crmLastError ? (
              <p className="mt-1 max-w-[220px] truncate text-[11px] text-rose-700" title={record.crmLastError}>
                {record.crmLastError}
              </p>
            ) : null}
          </div>
        );
      },
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      width: "15%",
      render: (_: unknown, record: Lead) => {
        const isBlurred = record.isBlurred === true;
        const crmStatus = record.crmStatus ?? "Not synced";
        const isSyncing = syncingLeadIds.includes(record.id);
        const sendDisabled =
          !canUseCrmActions ||
          crmStatus === "Synced" ||
          crmStatus === "Queued" ||
          isSyncing;
        if (isBlurred) {
          return (
            <Button
              size="sm"
              variant="primary"
              onClick={openUpgradeModal}
              className="text-xs whitespace-nowrap"
            >
              <span className="hidden sm:inline">Upgrade to Pro</span>
              <span className="sm:hidden">Upgrade</span>
            </Button>
          );
        }
        return (
          <div className="flex flex-wrap justify-end gap-2">
            {record.chatId ? (
              <button
                onClick={() => router.push(`/dashboard/chats/${record.chatId}`)}
                className="text-indigo-600 hover:text-indigo-800 hover:underline text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                View Chat
              </button>
            ) : (
              <span className="text-xs text-slate-400 whitespace-nowrap" title="Added manually">
                Manual
              </span>
            )}
            <Button
              size="sm"
              variant="secondary"
              disabled={sendDisabled}
              onClick={() => void onSendLeadToCrm?.(record.id)}
              className={`gap-1.5 text-xs whitespace-nowrap ${lockedButtonClass}`}
              title={
                crmFeatureLocked
                  ? "Pro Features"
                  : !crmConnected
                    ? "Connect CRM first"
                    : crmStatus === "Synced"
                      ? "Already synced"
                      : undefined
              }
            >
              <Send className="h-3.5 w-3.5" />
              {isSyncing ? "Queueing..." : "Send to CRM"}
            </Button>
          </div>
        );
      },
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-3 py-2.5 sm:px-4 sm:py-3 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <h2 className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
            {propertyName ? `${propertyName} Leads` : "All Leads"}
          </h2>
          <div className="flex w-full flex-wrap items-center gap-2 justify-end sm:w-auto">
            <Button
              size="sm"
              variant="secondary"
              disabled={!canUseCrmActions || selectedSendableLeadIds.length === 0 || bulkSyncing}
              onClick={() => void onSendSelectedLeadsToCrm?.(selectedSendableLeadIds)}
              className={`flex items-center gap-1.5  font-medium font-poppins sm:gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center ${lockedButtonClass}`}
              title={
                crmFeatureLocked
                  ? "Pro Features"
                  : !crmConnected
                    ? "Connect CRM first"
                    : selectedSendableLeadIds.length === 0
                      ? "Select unsynced leads"
                      : undefined
              }
            >
              <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{bulkSyncing ? "Queueing..." : "Send Selected"}</span>
              <span className="sm:hidden">Selected</span>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={!canUseCrmActions || backfilling}
              onClick={() => void onSyncUnsyncedLeadsToCrm?.()}
              className={`flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center ${lockedButtonClass}`}
              title={crmFeatureLocked ? "Pro Features" : !crmConnected ? "Connect CRM first" : undefined}
            >
              <UploadCloud className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{backfilling ? "Queueing..." : "Sync Unsynced"}</span>
              <span className="sm:hidden">Unsynced</span>
            </Button>
            {showAddLeadButton && (
              <>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={onAddLead}
                  disabled={addLeadDisabled}
                  className={`flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center ${lockedButtonClass}`}
                  title={!propertyId ? "Choose a property in the header to add a lead" : addLeadDisabled ? "Pro Features" : undefined}
                >
                  <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Add Lead</span>
                  <span className="sm:hidden">Add</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => csvInputRef.current?.click()}
                  disabled={!canImportCsv || importingCsv}
                  className={`flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center ${lockedButtonClass}`}
                  title={!propertyId ? "Choose a property in the header to import leads" : !canImportCsv ? "Pro Features" : undefined}
                >
                  <FileUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">{importingCsv ? "Importing..." : "Import CSV"}</span>
                  <span className="sm:hidden">Import</span>
                </Button>
                <input
                  ref={csvInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) {
                      void onImportCsv?.(file);
                    }
                  }}
                />
              </>
            )}
            {canExport ? (
              <Dropdown
                menu={{ items: exportMenuItems }}
                placement="bottomRight"
                trigger={["click"]}
              >
                <Button
                  size="sm"
                  variant="primary"
                  disabled={exporting !== null || leads.length === 0}
                  className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center"
                >
                  <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">
                    {exporting ? `Exporting ${exporting.toUpperCase()}...` : "Export Leads"}
                  </span>
                  <span className="sm:hidden">Export</span>
                </Button>
              </Dropdown>
            ) : (
              <Button
                size="sm"
                variant="primary"
                onClick={openUpgradeModal}
                className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center"
              >
                <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Upgrade to Export</span>
                <span className="xs:hidden">Upgrade</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfigProvider
        theme={{
          token: {
            borderRadius: 8,
            colorPrimary: "#6366f1",
          },
        }}
      >
        {leads.length === 0 && !loading ? (
          <div className="p-4 sm:p-6 md:p-8">
            <EmptyState
              title="No leads yet"
              message={
                propertyName
                  ? `No leads have been collected for ${propertyName} yet. Leads will appear here when visitors provide their contact information.`
                  : "No leads have been collected yet. Leads will appear here when visitors provide their contact information."
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-full px-3 sm:px-4 md:px-6 pb-4 sm:pb-6">
              <Table
                columns={columns}
                dataSource={leads}
                rowKey="id"
                rowSelection={{
                  selectedRowKeys: selectedLeadIds,
                  onChange: (keys) => setSelectedLeadIds(keys.map(String)),
                  getCheckboxProps: (record) => ({
                    disabled: record.isBlurred === true || record.crmStatus === "Synced" || record.crmStatus === "Queued",
                  }),
                }}
                loading={loading}
                pagination={{
                  pageSize: pageSize,
                  showSizeChanger: !isMobile,
                  pageSizeOptions: ["10", "20", "50", "100"],
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} lead${total !== 1 ? "s" : ""}`,
                  onShowSizeChange: (_current, size) => {
                    setPageSize(size);
                  },
                  responsive: true,
                  simple: isMobile,
                  className: "pagination-responsive",
                }}
                scroll={{ x: "max-content" }}
                className="ant-table-responsive"
                rowClassName={(record) => (record.isBlurred === true ? "opacity-60" : "")}
                size={isMobile ? "small" : "middle"}
              />
            </div>
          </div>
        )}
      </ConfigProvider>

      {/* Free Limit Exceeded Popup */}
      <Modal
        open={showFreeLimitPopup}
        title="Free Plan Limit Exceeded"
        onClose={() => setShowFreeLimitPopup(false)}
        primaryLabel="Upgrade to Pro Plan"
        onPrimary={() => {
          setShowFreeLimitPopup(false);
          router.push("/dashboard/company");
        }}
        size="md"
      >
        <div className="py-4">
          <div className="flex items-start gap-4">
            <div className="shrink-0">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-700 leading-relaxed">
                You have already used your free export limit. 
                Upgrade to Pro plan to get unlimited exports and access to all premium features.
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function crmStatusClass(status: Lead["crmStatus"]) {
  if (status === "Synced") return "bg-emerald-50 text-emerald-700";
  if (status === "Queued") return "bg-amber-50 text-amber-700";
  if (status === "Retrying") return "bg-blue-50 text-blue-700";
  if (status === "Failed") return "bg-rose-50 text-rose-700";
  return "bg-slate-100 text-slate-600";
}

