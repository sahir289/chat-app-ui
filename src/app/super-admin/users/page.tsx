"use client";

import { Suspense } from "react";
import { User } from "lucide-react";

import { SuperAdminEmptyCard } from "@/components/super-admin/SuperAdminEmptyCard";
import { SuperAdminPageHeader } from "@/components/super-admin/SuperAdminPageHeader";
import { SuperAdminUsersFilters } from "@/components/super-admin/SuperAdminUsersFilters";
import { SuperAdminUsersTable } from "@/components/super-admin/SuperAdminUsersTable";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { useSuperAdminUsers } from "@/hooks/useSuperAdminUsers";

function SuperAdminUsersPageContent() {
  const {
    data,
    initialLoading,
    loading,
    pageSize,
    searchQuery,
    setPageSize,
    setSearchQuery,
    users,
    roleFilter,
    operationalFilter,
    planFilter,
    setRoleFilter,
    setOperationalFilter,
    setPlanFilter,
    clearAllFilters,
    hasActiveFilters,
    listDescription,
  } = useSuperAdminUsers();

  if (initialLoading) {
    return (
      <div className="min-h-full bg-slate-50 py-6">
        <SuperAdminPageHeader
          icon={User}
          title="Users"
          description="Manage all users across all companies"
        />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const isEmpty = !loading && users.length === 0;

  return (
    <div className="min-h-full bg-slate-50 py-6 text-slate-900">
      <SuperAdminPageHeader
        icon={User}
        title="Users"
        description={listDescription}
        count={data?.pagination.total ?? 0}
      />

      <SuperAdminUsersFilters
        searchQuery={searchQuery}
        roleFilter={roleFilter}
        operationalFilter={operationalFilter}
        planFilter={planFilter}
        onSearchChange={setSearchQuery}
        onRoleFilterChange={setRoleFilter}
        onOperationalFilterChange={setOperationalFilter}
        onPlanFilterChange={setPlanFilter}
        onClearFilters={clearAllFilters}
      />

      {isEmpty ? (
        <SuperAdminEmptyCard
          icon={User}
          title="No users found"
          message={
            hasActiveFilters
              ? "Try broadening search or clearing filters."
              : "No users have been created yet."
          }
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <SuperAdminUsersTable
            loading={loading}
            pageSize={pageSize}
            users={users}
            onPageSizeChange={setPageSize}
          />
        </Card>
      )}
    </div>
  );
}

export default function SuperAdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-full bg-slate-50 py-6">
          <SuperAdminPageHeader
            icon={User}
            title="Users"
            description="Manage all users across all companies"
          />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <SuperAdminUsersPageContent />
    </Suspense>
  );
}
