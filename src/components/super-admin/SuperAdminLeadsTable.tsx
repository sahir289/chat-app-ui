"use client";

import { logger } from "@/utils/logger";
import { useState, useEffect } from "react";
import { Table, ConfigProvider, Select, DatePicker, Dropdown, App } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import type { Dayjs } from "dayjs";
import type { MenuProps } from "antd";
import { authGet } from "@/utils/authClient";
import { EmptyState } from "../shared/EmptyState";
import { Button } from "../shared/Button";
import Link from "next/link";
import { X, Download, FileText, FileSpreadsheet, File } from "lucide-react";
import { exportSuperAdminLeads } from "@/utils/exportSuperAdminLeads";

const { RangePicker } = DatePicker;

type SuperAdminLead = {
  id: string;
  companyId: string;
  propertyId?: string;
  fullName: string;
  email: string | null;
  userId: string | null;
  phone?: string | null;
  status: string;
  source: string;
  createdAt: string;
  company?: {
    id: string;
    name: string;
  };
  property?: {
    id: string;
    name: string;
  };
};

type Property = {
  id: string;
  name: string;
  domain?: string | null;
};

interface SuperAdminLeadsTableProps {
  companyId?: string;
  properties?: Property[];
}

function SuperAdminLeadsTableContent({ companyId, properties = [] }: SuperAdminLeadsTableProps) {
  const { message } = App.useApp();
  const [leads, setLeads] = useState<SuperAdminLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | undefined>(undefined);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [exporting, setExporting] = useState<"csv" | "pdf" | "excel" | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const { current: page, pageSize } = pagination;

  useEffect(() => {
    const fetchLeads = async (page: number, pageSize: number) => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: pageSize.toString(),
        });
        
        if (companyId) {
          queryParams.append("companyId", companyId);
        }

        if (selectedPropertyId) {
          queryParams.append("propertyId", selectedPropertyId);
        }

        if (dateRange[0]) {
          queryParams.append("startDate", dateRange[0].format("YYYY-MM-DD"));
        }

        if (dateRange[1]) {
          queryParams.append("endDate", dateRange[1].format("YYYY-MM-DD"));
        }

        const result = await authGet<{
          data: SuperAdminLead[];
          pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            showing: number;
          };
        }>(`/api/super-admin/leads?${queryParams.toString()}`);

        if (result.error || !result.data) {
          logger.error("Failed to load leads:", result.error);
          setLeads([]);
          setPagination((prev) => ({ ...prev, total: 0 }));
          return;
        }

        setLeads(result.data.data || []);
        setPagination({
          current: result.data.pagination.page,
          pageSize: result.data.pagination.limit,
          total: result.data.pagination.total,
        });
      } catch (err) {
        logger.error("Error loading leads:", err);
        setLeads([]);
        setPagination((prev) => ({ ...prev, total: 0 }));
      } finally {
        setLoading(false);
      }
    };

    void fetchLeads(page, pageSize);
  }, [page, pageSize, companyId, selectedPropertyId, dateRange]);

  const handleClearFilters = () => {
    setSelectedPropertyId(undefined);
    setDateRange([null, null]);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const hasActiveFilters = selectedPropertyId !== undefined || dateRange[0] !== null || dateRange[1] !== null;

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

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current || 1,
      pageSize: newPagination.pageSize || 10,
    }));
  };

  const handleExport = async (format: "csv" | "pdf" | "excel") => {
    try {
      setExporting(format);
      
      const startDate = dateRange[0] ? dateRange[0].format("YYYY-MM-DD") : null;
      const endDate = dateRange[1] ? dateRange[1].format("YYYY-MM-DD") : null;
      
      await exportSuperAdminLeads(
        format,
        companyId || undefined,
        selectedPropertyId || undefined,
        startDate || undefined,
        endDate || undefined
      );
      
      message.success(`Leads exported successfully as ${format.toUpperCase()}`);
    } catch (error) {
      logger.error("[SuperAdminLeadsTable] Export error:", error);
      const errorMessage = error instanceof Error ? error.message : `Failed to export leads as ${format.toUpperCase()}`;
      message.error(errorMessage);
    } finally {
      setExporting(null);
    }
  };

  const exportMenuItems: MenuProps["items"] = [
    {
      key: "csv",
      label: "Export as CSV",
      icon: <FileText className="w-4 h-4" />,
      onClick: () => {
        void handleExport("csv");
      },
      disabled: exporting !== null || pagination.total === 0,
    },
    {
      key: "pdf",
      label: "Export as PDF",
      icon: <File className="w-4 h-4" />,
      onClick: () => {
        void handleExport("pdf");
      },
      disabled: exporting !== null || pagination.total === 0,
    },
    {
      key: "excel",
      label: "Export as Excel",
      icon: <FileSpreadsheet className="w-4 h-4" />,
      onClick: () => {
        void handleExport("excel");
      },
      disabled: exporting !== null || pagination.total === 0,
    },
  ];

  const statusColors: Record<string, string> = {
    NEW: "bg-blue-100 text-blue-700 border-blue-200",
    CONTACTED: "bg-amber-100 text-amber-700 border-amber-200",
    QUALIFIED: "bg-purple-100 text-purple-700 border-purple-200",
    CONVERTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
    LOST: "bg-rose-100 text-rose-700 border-rose-200",
  };

  const columns: ColumnsType<SuperAdminLead> = [
    {
      title: "Company",
      dataIndex: ["company", "name"],
      key: "company",
      render: (text: string, record: SuperAdminLead) => (
        <span className="text-slate-600 text-sm">
          {text || record.company?.name || "Unknown"}
        </span>
      ),
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Property",
      dataIndex: ["property", "name"],
      key: "property",
      render: (text: string, record: SuperAdminLead) => (
        <span className="text-slate-600 text-sm">
          {text || record.property?.name || "—"}
        </span>
      ),
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Name",
      dataIndex: "fullName",
      key: "fullName",
      render: (text: string) => (
        <span className="text-slate-900 font-medium">{text}</span>
      ),
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
      title: "User ID",
      dataIndex: "userId",
      key: "userId",
      render: (_text: string | null, record: SuperAdminLead) => {
        const displayValue = record.userId || record.email;
        if (!displayValue) {
          return <span className="text-slate-400">—</span>;
        }
        if (record.email && !record.userId) {
          return (
            <Link
              href={`mailto:${record.email}`}
              className="text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              {record.email}
            </Link>
          );
        }
        return <span className="font-mono text-slate-900">{displayValue}</span>;
      },
      responsive: ["sm", "md", "lg", "xl"],
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      render: (text: string | null) => {
        if (!text) {
          return <span className="text-slate-400">—</span>;
        }
        return (
          <Link
            href={`tel:${text}`}
            className="text-indigo-600 hover:text-indigo-800 hover:underline"
          >
            {text}
          </Link>
        );
      },
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <span
          className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${
            statusColors[status] || statusColors.NEW
          }`}
        >
          {status}
        </span>
      ),
      responsive: ["sm", "md", "lg", "xl"],
    },
    {
      title: "Source",
      dataIndex: "source",
      key: "source",
      render: (text: string) => (
        <span className="text-slate-600 text-xs">{text}</span>
      ),
      responsive: ["lg", "xl"],
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (text: string) => (
        <span className="text-xs text-slate-500">{formatLeadDate(text)}</span>
      ),
      responsive: ["lg", "xl"],
      sorter: (a, b) => {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      },
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Leads
          </h2>
          <Dropdown
            menu={{ items: exportMenuItems }}
            placement="bottomRight"
            trigger={["click"]}
          >
            <Button
              size="sm"
              variant="primary"
              disabled={exporting !== null || pagination.total === 0}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {exporting ? `Exporting ${exporting.toUpperCase()}...` : "Export Leads"}
            </Button>
          </Dropdown>
        </div>
        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {properties.length > 0 && (
            <Select
              placeholder="Filter by property"
              value={selectedPropertyId}
              onChange={setSelectedPropertyId}
              allowClear
              style={{ width: 200 }}
              options={properties.map((property) => ({
                label: property.name,
                value: property.id,
              }))}
            />
          )}
          <RangePicker
            value={dateRange[0] && dateRange[1] ? [dateRange[0], dateRange[1]] : null}
            onChange={(dates) => {
              if (dates?.[0] && dates?.[1]) {
                setDateRange([dates[0], dates[1]]);
              } else {
                setDateRange([null, null]);
              }
            }}
            format="YYYY-MM-DD"
            placeholder={["Start Date", "End Date"]}
            style={{ width: 250 }}
            allowClear
          />
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors border border-slate-200 rounded-md hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {leads.length === 0 && !loading ? (
        <div className="p-8">
          <EmptyState
            title="No leads found"
            message="No leads have been generated across all companies yet"
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table
            columns={columns}
            dataSource={leads}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} lead${total === 1 ? "" : "s"}`,
              responsive: true,
            }}
            onChange={handleTableChange}
            scroll={{ x: "max-content" }}
            className="ant-table-responsive"
          />
        </div>
      )}
    </div>
  );
}

export function SuperAdminLeadsTable({ companyId, properties = [] }: SuperAdminLeadsTableProps) {
  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 8,
          colorPrimary: "#6366f1",
        },
      }}
    >
      <App>
        <SuperAdminLeadsTableContent companyId={companyId} properties={properties} />
      </App>
    </ConfigProvider>
  );
}

