"use client";

import { useState } from "react";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { Skeleton } from "@/components/shared/Skeleton";
import { Building2 } from "lucide-react";
import { CompaniesTable } from "@/components/super-admin/CompaniesTable";
import { CompaniesFilters } from "@/components/super-admin/CompaniesFilters";
import { ToggleProModal } from "@/components/super-admin/ToggleProModal";
import { SuspendActivateModal } from "@/components/super-admin/SuspendActivateModal";
import { useCompanies } from "@/hooks/useCompanies";
import { useCompanyActions } from "@/hooks/useCompanyActions";
import { useCompanyTogglePro } from "@/hooks/useCompanyTogglePro";
import type { Company } from "@/components/super-admin/types";

export default function SuperAdminCompaniesPage() {
  const {
    data,
    filteredCompanies,
    loading,
    searchQuery,
    currentPage,
    pageSize,
    setSearchQuery,
    setCurrentPage,
    setPageSize,
    statusFilter,
    proFilter,
    setStatusFilter,
    setProFilter,
    clearFilters,
    refresh,
  } = useCompanies();

  const {
    isModalOpen,
    selectedCompany,
    isToggling,
    openModal,
    closeModal,
    handleTogglePro,
  } = useCompanyTogglePro();
  const {
    isActionModalOpen,
    actionType,
    suspensionReason,
    isSubmitting,
    openActivateModal,
    closeActionModal,
    setSuspensionReason,
    handleActivate,
  } = useCompanyActions();
  const [recoverCompany, setRecoverCompany] = useState<Company | null>(null);

  const handlePageChange = (page: number, size?: number) => {
    setCurrentPage(page);
    if (size && size !== pageSize) {
      setPageSize(size);
      setCurrentPage(1);
    }
  };

  const handleToggleProSuccess = () => {
    void refresh();
  };

  const openRecoverModal = (company: Company) => {
    setRecoverCompany(company);
    openActivateModal();
  };

  const closeRecoverModal = () => {
    setRecoverCompany(null);
    closeActionModal();
  };

  const handleRecoverConfirm = () => {
    if (!recoverCompany) {
      return;
    }

    void handleActivate(recoverCompany.id, () => {
      setRecoverCompany(null);
      void refresh();
    });
  };

  const hasActiveFilters = statusFilter !== "all" || proFilter !== "all";
  const isEmpty = !loading && filteredCompanies.length === 0;

  if (loading && !data) {
    return (
      <div className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 py-6 text-slate-900">
      {/* Header Section */}
      <div className="mb-8">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-md sm:h-12 sm:w-12">
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Companies
                </h1>
                <p className="text-sm text-slate-600">Manage all companies on the platform</p>
              </div>
            </div>
            {data && (
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                <Building2 className="h-4 w-4 text-[var(--color-primary-light)]" />
                <span className="text-sm font-semibold text-slate-900">{data.pagination.total}</span>
                <span className="text-sm text-slate-500">total</span>
              </div>
            )}
          </div>
        </div>

        <CompaniesFilters
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          proFilter={proFilter}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={setStatusFilter}
          onProFilterChange={setProFilter}
          onClearFilters={clearFilters}
        />
      </div>

      {/* Companies Table */}
      {isEmpty ? (
        <Card>
          <div className="py-16 text-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-primary)_8%,white)]">
              <Building2 className="h-8 w-8 text-[var(--color-primary)]" />
            </div>
            <p className="text-base font-semibold text-slate-900 mb-2">
              {searchQuery || hasActiveFilters
                ? "No companies match your filters"
                : "No companies found"}
            </p>
            <p className="text-sm text-slate-500 mb-4">
              {searchQuery
                ? "Try adjusting your search query or filters"
                : "No companies have been created yet"}
            </p>
            {(searchQuery || hasActiveFilters) && (
              <Button variant="secondary" size="md" onClick={clearFilters}>
                Clear all filters
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden border-slate-200 p-0 shadow-lg">
          <div className="border-b border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Company List</h2>
                <p className="text-xs text-slate-500 mt-1">
                  {hasActiveFilters ? (
                    <>
                      Showing {filteredCompanies.length} of {data?.pagination.total || 0} filtered{" "}
                      {data?.pagination.total === 1 ? "company" : "companies"}
                    </>
                  ) : (
                    <>
                      Showing {filteredCompanies.length} of {data?.pagination.total || 0} companies
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
          <CompaniesTable
            companies={filteredCompanies}
            loading={loading}
            currentPage={currentPage}
            pageSize={pageSize}
            total={data?.pagination.total || 0}
            onPageChange={handlePageChange}
            onTogglePro={openModal}
            onActivate={openRecoverModal}
          />
        </Card>
      )}

      <ToggleProModal
        open={isModalOpen}
        company={selectedCompany}
        isToggling={isToggling}
        onClose={closeModal}
        onConfirm={() => handleTogglePro(handleToggleProSuccess)}
      />
      <SuspendActivateModal
        open={isActionModalOpen && Boolean(recoverCompany)}
        actionType={actionType}
        suspensionReason={suspensionReason}
        isSubmitting={isSubmitting}
        onClose={closeRecoverModal}
        onConfirm={handleRecoverConfirm}
        onSuspensionReasonChange={setSuspensionReason}
      />
    </div>
  );
}
