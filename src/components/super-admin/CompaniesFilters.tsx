import { SearchOutlined } from "@ant-design/icons";
import { Button, Input, Select, Space, Tag } from "antd";

type StatusFilter = "all" | "active" | "suspended" | "inactive" | "archived";
type ProFilter = "all" | "pro" | "free";

interface CompaniesFiltersProps {
  searchQuery: string;
  statusFilter: StatusFilter;
  proFilter: ProFilter;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
  onProFilterChange: (filter: ProFilter) => void;
  onClearFilters: () => void;
}

export function CompaniesFilters({
  searchQuery,
  statusFilter,
  proFilter,
  onSearchChange,
  onStatusFilterChange,
  onProFilterChange,
  onClearFilters,
}: CompaniesFiltersProps) {
  const hasActiveFilters = statusFilter !== "all" || proFilter !== "all";
  const statusOptions: Array<{ value: StatusFilter; label: string }> = [
    { value: "all", label: "All status" },
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" },
    { value: "inactive", label: "Inactive" },
    { value: "archived", label: "Archived" },
  ];
  const planOptions: Array<{ value: ProFilter; label: string }> = [
    { value: "all", label: "All plans" },
    { value: "pro", label: "Pro" },
    { value: "free", label: "Free" },
  ];

  const selectedStatusLabel = statusOptions.find((opt) => opt.value === statusFilter)?.label;
  const selectedPlanLabel = planOptions.find((opt) => opt.value === proFilter)?.label;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-xl">
          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Search companies by name, email, or owner email..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <Space wrap size={12} className="justify-start lg:justify-end">
          <Select
            size="large"
            value={statusFilter}
            onChange={(value) => onStatusFilterChange(value)}
            options={statusOptions}
            className="min-w-[180px]"
          />
          <Select
            size="large"
            value={proFilter}
            onChange={(value) => onProFilterChange(value)}
            options={planOptions}
            className="min-w-[160px]"
          />
          {hasActiveFilters && (
            <Button onClick={onClearFilters} size="large">
              Clear
            </Button>
          )}
        </Space>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {statusFilter !== "all" && (
            <Tag
              closable
              onClose={() => onStatusFilterChange("all")}
              className="rounded-full px-3 py-1 text-xs"
            >
              Status: {selectedStatusLabel}
            </Tag>
          )}
          {proFilter !== "all" && (
            <Tag
              closable
              onClose={() => onProFilterChange("all")}
              className="rounded-full px-3 py-1 text-xs"
            >
              Plan: {selectedPlanLabel}
            </Tag>
          )}
        </div>
      )}
    </div>
  );
}
