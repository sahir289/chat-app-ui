import { useRouter } from "next/navigation";
import { Table, Tag, Space, ConfigProvider } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  Mail,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
  ToggleLeft,
  ToggleRight,
  Shield,
  ShieldOff,
  Archive,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/shared/Button";
import type { Company } from "./types";

interface CompaniesTableProps {
  companies: Company[];
  loading: boolean;
  currentPage: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number, size?: number) => void;
  onTogglePro: (company: Company) => void;
  onActivate: (company: Company) => void;
}

export function CompaniesTable({
  companies,
  loading,
  currentPage,
  pageSize,
  total,
  onPageChange,
  onTogglePro,
  onActivate,
}: CompaniesTableProps) {
  const router = useRouter();

  const columns: ColumnsType<Company> = [
    {
      title: "SR",
      key: "sr",
      width: 70,
      align: "center",
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
      title: "Company",
      key: "company",
      dataIndex: "name",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)] text-base font-bold text-white shadow-md shadow-slate-900/10">
            {record.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-900 truncate">{record.name}</div>
            {record.slug && (
              <div className="text-xs text-slate-500 mt-0.5 truncate">/{record.slug}</div>
            )}
            {record.email && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <Mail className="h-3 w-3 shrink-0" />
                <span className="truncate">{record.email}</span>
              </div>
            )}
          </div>
        </div>
      ),
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
      title: "Owner",
      key: "ownerEmail",
      dataIndex: "ownerEmail",
      render: (email, record) => (
        <div className="flex flex-col gap-1">
          {email ? (
            <>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate max-w-[200px]">{email}</span>
              </div>
              {record.ownerName && (
                <div className="text-xs text-slate-500 truncate max-w-[200px]">
                  {record.ownerName}
                </div>
              )}
            </>
          ) : (
            <span className="text-xs text-slate-400">No owner assigned</span>
          )}
        </div>
      ),
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Plan",
      key: "isPro",
      dataIndex: "isPro",
      render: (isPro) => (
        <Tag
          icon={isPro ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
          className={
            isPro
              ? "font-semibold !border-[color-mix(in_srgb,var(--color-primary-light)_40%,white)] !bg-[color-mix(in_srgb,var(--color-primary-light)_16%,white)] !text-[var(--color-primary)]"
              : "font-semibold !border-slate-200 !bg-slate-50 !text-slate-700"
          }
        >
          {isPro ? "PRO" : "FREE"}
        </Tag>
      ),
      responsive: ["sm", "md", "lg", "xl"],
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => {
        if (record.isSuspended) {
          return (
            <Tag color="red" icon={<ShieldOff className="h-3 w-3" />} className="font-semibold">
              Suspended
            </Tag>
          );
        } else if (record.deletedAt) {
          return (
            <Tag color="default" icon={<Archive className="h-3 w-3" />} className="font-semibold">
              Archived
            </Tag>
          );
        } else if (record.isActive) {
          return (
            <Tag color="green" icon={<Shield className="h-3 w-3" />} className="font-semibold">
              Active
            </Tag>
          );
        } else {
          return (
            <Tag icon={<AlertCircle className="h-3 w-3" />} className="font-semibold">
              Inactive
            </Tag>
          );
        }
      },
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
      title: "Created",
      key: "createdAt",
      dataIndex: "createdAt",
      render: (date) => (
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>{new Date(date).toLocaleDateString()}</span>
        </div>
      ),
      responsive: ["lg", "xl"],
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="small" className="flex-wrap">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => router.push(`/platform-prime/companies/${record.id}`)}
            className="border-[color-mix(in_srgb,var(--color-primary)_22%,white)] bg-[color-mix(in_srgb,var(--color-primary)_8%,white)] text-[var(--color-primary)] hover:border-[color-mix(in_srgb,var(--color-primary)_30%,white)] hover:bg-[color-mix(in_srgb,var(--color-primary)_12%,white)]"
          >
            <Eye className="h-3.5 w-3.5 mr-1.5" />
            View
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onTogglePro(record)}
            disabled={Boolean(record.deletedAt)}
            title={record.deletedAt ? "Recover the company before changing plan access" : undefined}
            className={
              record.isPro
                ? "border-[color-mix(in_srgb,var(--color-primary-light)_45%,white)] bg-[color-mix(in_srgb,var(--color-primary-light)_14%,white)] text-[var(--color-primary)] hover:border-[color-mix(in_srgb,var(--color-primary-light)_55%,white)] hover:bg-[color-mix(in_srgb,var(--color-primary-light)_20%,white)]"
                : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
            }
          >
            {record.isPro ? (
              <>
                <ToggleRight className="h-3.5 w-3.5 mr-1.5" />
                Disable PRO
              </>
            ) : (
              <>
                <ToggleLeft className="h-3.5 w-3.5 mr-1.5" />
                Enable PRO
              </>
            )}
          </Button>
          {record.deletedAt && (
            <Button
              size="sm"
              variant="success"
              onClick={() => onActivate(record)}
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
              Recover
            </Button>
          )}
        </Space>
      ),
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 12,
          colorPrimary: "#292555",
          fontSize: 14,
        },
      }}
    >
      <div className="overflow-x-auto">
        <Table
          columns={columns}
          dataSource={companies}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} ${total === 1 ? "company" : "companies"}`,
            onChange: (page, size) => {
              onPageChange(page, size);
            },
            onShowSizeChange: (current, size) => {
              onPageChange(1, size);
            },
            responsive: true,
            className: "ant-pagination-custom",
          }}
          scroll={{ x: "max-content" }}
          className="ant-table-responsive"
          rowClassName="hover:bg-slate-50 transition-colors"
        />
      </div>
    </ConfigProvider>
  );
}

