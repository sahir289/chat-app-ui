"use client";

import { useState } from "react";
import { ArrowUpCircle } from "lucide-react";

import { SuperAdminPageHeader } from "@/components/super-admin/SuperAdminPageHeader";
import { UpgradeRequestActionModal } from "@/components/super-admin/UpgradeRequestActionModal";
import { UpgradeRequestCard } from "@/components/super-admin/UpgradeRequestCard";
import type { UpgradeRequestAdmin } from "@/components/super-admin/types";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/shared/Skeleton";
import { useSuperAdminUpgradeRequests } from "@/hooks/useSuperAdminUpgradeRequests";

type UpgradeRequestActionType = "approve" | "reject" | "update-status";

export default function SuperAdminUpgradeRequestsPage() {
  const {
    filteredRequests,
    filterButtons,
    handleAction,
    isSubmitting,
    loading,
    requests,
    setStatusFilter,
    statusFilter,
  } = useSuperAdminUpgradeRequests();
  const [selectedRequest, setSelectedRequest] = useState<UpgradeRequestAdmin | null>(null);
  const [actionType, setActionType] = useState<UpgradeRequestActionType>("approve");

  const isActionModalOpen = Boolean(selectedRequest);

  const handleOpenAction = (
    request: UpgradeRequestAdmin,
    nextActionType: UpgradeRequestActionType
  ) => {
    setSelectedRequest(request);
    setActionType(nextActionType);
  };

  const handleCloseAction = () => {
    setSelectedRequest(null);
    setActionType("approve");
  };

  if (loading) {
    return (
      <div className="min-h-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <SuperAdminPageHeader
          icon={ArrowUpCircle}
          title="Pro Access Requests"
          description="Review and manage Pro access upgrade requests from companies."
        />
        <div className="mb-6">
          <Skeleton className="h-10 w-full max-w-2xl" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 py-8">
      <SuperAdminPageHeader
        icon={ArrowUpCircle}
        title="Pro Access Requests"
        description="Review and manage Pro access upgrade requests from companies."
        count={requests.length}
      />

      <div className="mb-8 flex flex-wrap gap-3">
        {filterButtons.map((filter) => {
          const isActive = statusFilter === filter.value;

          return (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-[var(--color-primary)] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="flex items-center gap-2">
                {filter.label}
                {filter.count > 0 ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {filter.count}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {filteredRequests.length === 0 ? (
        <EmptyState
          title="No upgrade requests found"
          message={
            statusFilter !== "all"
              ? `No ${statusFilter.toLowerCase()} requests at this time.`
              : "No upgrade requests have been submitted yet."
          }
        />
      ) : (
        <div className="space-y-6">
          {filteredRequests.map((request) => (
            <UpgradeRequestCard
              key={request.id}
              request={request}
              onAction={handleOpenAction}
            />
          ))}
        </div>
      )}

      <UpgradeRequestActionModal
        actionType={actionType}
        isSubmitting={isSubmitting}
        open={isActionModalOpen}
        request={selectedRequest}
        onClose={handleCloseAction}
        onSubmit={async ({ notes, status }) => {
          if (!selectedRequest) {
            return;
          }

          await handleAction({
            actionType,
            notes,
            requestId: selectedRequest.id,
            status,
          });
          handleCloseAction();
        }}
      />
    </div>
  );
}
