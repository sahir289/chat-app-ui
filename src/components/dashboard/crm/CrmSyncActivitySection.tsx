"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { Button as AntButton, Card, Pagination, Select, Table, Tag } from "antd";
import { EmptyState } from "@/components/shared/EmptyState";
import type { CrmProvider, CrmSyncLog } from "@/hooks/useCrmIntegrations";
import { CRM_SYNC_LOG_PAGE_SIZE } from "./constants";
import type { CrmSyncLogStatusFilter } from "./types";
import {
  extractCrmSyncLogLeadValue,
  formatCrmProviderLabel,
  formatCrmSyncTrigger,
  getCrmSyncLogWarning,
  getCrmSyncStatusTagClass,
} from "./utils";

type CrmSyncActivitySectionProps = {
  logs: CrmSyncLog[];
  statusFilter: CrmSyncLogStatusFilter;
  currentPage: number;
  retryingLogId: string | null;
  onStatusFilterChange: (filter: CrmSyncLogStatusFilter) => void;
  onPageChange: (page: number) => void;
  onRetryLead: (logId: string, leadId: string, provider: CrmProvider) => Promise<void>;
};

export function CrmSyncActivitySection({
  logs,
  statusFilter,
  currentPage,
  retryingLogId,
  onStatusFilterChange,
  onPageChange,
  onRetryLead,
}: CrmSyncActivitySectionProps) {
  const filteredLogs = logs.filter((log) => (statusFilter === "ALL" ? true : log.status === statusFilter));
  const pagedLogs = filteredLogs.slice(
    (currentPage - 1) * CRM_SYNC_LOG_PAGE_SIZE,
    currentPage * CRM_SYNC_LOG_PAGE_SIZE
  );

  return (
    <Card size="small" className="!mt-3 !rounded-xl">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Recent Sync Activity</h2>
        <Select
          size="small"
          value={statusFilter}
          options={[
            { label: "All Status", value: "ALL" },
            { label: "Success", value: "SUCCESS" },
            { label: "Failed", value: "FAILED" },
            { label: "Pending", value: "PENDING" },
          ]}
          onChange={(value) => onStatusFilterChange(value as CrmSyncLogStatusFilter)}
          className="min-w-[120px]"
        />
      </div>

      {logs.length === 0 ? (
        <EmptyState title="No sync logs" message="No activity yet." />
      ) : (
        <>
          <div className="max-h-[360px] overflow-auto">
            <Table
              size="small"
              pagination={false}
              rowKey="id"
              dataSource={pagedLogs}
              columns={[
                {
                  title: "Event",
                  dataIndex: "trigger",
                  render: (value: string) => formatCrmSyncTrigger(value),
                },
                {
                  title: "Provider",
                  dataIndex: "provider",
                  render: (value: string) => formatCrmProviderLabel(value),
                },
                {
                  title: "Status",
                  dataIndex: "status",
                  render: (status: string) => (
                    <Tag className={getCrmSyncStatusTagClass(status)}>
                      {status === "SUCCESS" ? (
                        <CheckCircle2 className="mr-1 inline h-3 w-3" />
                      ) : (
                        <XCircle className="mr-1 inline h-3 w-3" />
                      )}
                      {status}
                    </Tag>
                  ),
                },
                {
                  title: "Lead Info",
                  render: (_, row) =>
                    [extractCrmSyncLogLeadValue(row, "leadName"), extractCrmSyncLogLeadValue(row, "leadEmail")]
                      .filter(Boolean)
                      .join(" / ") || "--",
                },
                {
                  title: "Warning",
                  render: (_, row) => {
                    const warning = getCrmSyncLogWarning(row);
                    return warning ? <span className="text-xs text-amber-700">{warning}</span> : "-";
                  },
                },
                {
                  title: "Timestamp",
                  dataIndex: "createdAt",
                  render: (value: string) => new Date(value).toLocaleString(),
                },
                {
                  title: "Action",
                  render: (_, row) => {
                    if (row.status === "FAILED" && row.leadId) {
                      return (
                        <AntButton
                          size="small"
                          type="default"
                          className="!rounded-md !text-xs !font-medium"
                          loading={retryingLogId === row.id}
                          disabled={Boolean(retryingLogId && retryingLogId !== row.id)}
                          onClick={() => void onRetryLead(row.id, row.leadId as string, row.provider)}
                        >
                          Retry
                        </AntButton>
                      );
                    }
                    if (row.status === "FAILED") {
                      return (
                        <span className="text-xs text-slate-500" title="No lead ID on this log — use Leads to sync manually">
                          —
                        </span>
                      );
                    }
                    return "-";
                  },
                },
              ]}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {Math.min(filteredLogs.length, CRM_SYNC_LOG_PAGE_SIZE * currentPage)} / {filteredLogs.length}
            </p>
            <Pagination
              size="small"
              current={currentPage}
              pageSize={CRM_SYNC_LOG_PAGE_SIZE}
              total={filteredLogs.length}
              showSizeChanger={false}
              onChange={onPageChange}
            />
          </div>
        </>
      )}
    </Card>
  );
}
