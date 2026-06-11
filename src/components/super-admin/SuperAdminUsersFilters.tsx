"use client";

import { SearchOutlined } from "@ant-design/icons";
import { Button, Input, Select, Space, Tag } from "antd";

import type {
  SuperAdminUsersOperationalFilter,
  SuperAdminUsersPlanFilter,
  SuperAdminUsersRoleFilter,
} from "./superAdminUsersListConfig";

type SuperAdminUsersFiltersProps = {
  searchQuery: string;
  roleFilter: SuperAdminUsersRoleFilter;
  operationalFilter: SuperAdminUsersOperationalFilter;
  planFilter: SuperAdminUsersPlanFilter;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: SuperAdminUsersRoleFilter) => void;
  onOperationalFilterChange: (value: SuperAdminUsersOperationalFilter) => void;
  onPlanFilterChange: (value: SuperAdminUsersPlanFilter) => void;
  onClearFilters: () => void;
};

const ROLE_OPTIONS: Array<{ value: SuperAdminUsersRoleFilter; label: string }> = [
  { value: "all", label: "All roles" },
  { value: "ADMIN", label: "Admin" },
  { value: "AGENT", label: "Agent" },
];

const OPERATIONAL_OPTIONS: Array<{ value: SuperAdminUsersOperationalFilter; label: string }> = [
  { value: "all", label: "All access" },
  { value: "active", label: "Active (can use app)" },
  { value: "inactive", label: "Inactive" },
];

const PLAN_OPTIONS: Array<{ value: SuperAdminUsersPlanFilter; label: string }> = [
  { value: "all", label: "All plans" },
  { value: "pro", label: "Pro company" },
  { value: "free", label: "Free / trial company" },
];

export function SuperAdminUsersFilters({
  searchQuery,
  roleFilter,
  operationalFilter,
  planFilter,
  onSearchChange,
  onRoleFilterChange,
  onOperationalFilterChange,
  onPlanFilterChange,
  onClearFilters,
}: SuperAdminUsersFiltersProps) {
  const hasNonSearchFilters =
    roleFilter !== "all" || operationalFilter !== "all" || planFilter !== "all";
  const hasActiveFilters = hasNonSearchFilters || searchQuery.trim().length > 0;

  const roleLabel = ROLE_OPTIONS.find((o) => o.value === roleFilter)?.label;
  const operationalLabel = OPERATIONAL_OPTIONS.find((o) => o.value === operationalFilter)?.label;
  const planLabel = PLAN_OPTIONS.find((o) => o.value === planFilter)?.label;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full min-w-0 xl:max-w-lg">
          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Search by name, email, or company…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <Space wrap size={12} className="justify-start xl:justify-end">
          <Select
            size="large"
            value={roleFilter}
            onChange={(v) => onRoleFilterChange(v)}
            options={ROLE_OPTIONS}
            className="min-w-[140px]"
            aria-label="Filter by role"
          />
          <Select
            size="large"
            value={operationalFilter}
            onChange={(v) => onOperationalFilterChange(v)}
            options={OPERATIONAL_OPTIONS}
            className="min-w-[200px]"
            aria-label="Filter by operational access"
          />
          <Select
            size="large"
            value={planFilter}
            onChange={(v) => onPlanFilterChange(v)}
            options={PLAN_OPTIONS}
            className="min-w-[200px]"
            aria-label="Filter by company plan"
          />
          {hasActiveFilters && (
            <Button size="large" onClick={onClearFilters}>
              Clear all
            </Button>
          )}
        </Space>
      </div>

      {hasNonSearchFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {roleFilter !== "all" && (
            <Tag
              closable
              onClose={() => onRoleFilterChange("all")}
              className="rounded-full px-3 py-1 text-xs"
            >
              Role: {roleLabel}
            </Tag>
          )}
          {operationalFilter !== "all" && (
            <Tag
              closable
              onClose={() => onOperationalFilterChange("all")}
              className="rounded-full px-3 py-1 text-xs"
            >
              Access: {operationalLabel}
            </Tag>
          )}
          {planFilter !== "all" && (
            <Tag
              closable
              onClose={() => onPlanFilterChange("all")}
              className="rounded-full px-3 py-1 text-xs"
            >
              Plan: {planLabel}
            </Tag>
          )}
        </div>
      )}
    </div>
  );
}
