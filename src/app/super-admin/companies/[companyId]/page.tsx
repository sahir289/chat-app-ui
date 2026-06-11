"use client";

import { useRouter, useParams } from "next/navigation";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { Skeleton } from "@/components/shared/Skeleton";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { ArrowLeft } from "lucide-react";
import { SuperAdminLeadsTable } from "@/components/super-admin/SuperAdminLeadsTable";
import { CompanyHeader } from "@/components/super-admin/CompanyHeader";
import { CompanyStatsCards } from "@/components/super-admin/CompanyStatsCards";
import { CompanyDetailsCard } from "@/components/super-admin/CompanyDetailsCard";
import { SubscriptionCard } from "@/components/super-admin/SubscriptionCard";
import { CompanyAiCreditsSection } from "@/components/super-admin/CompanyAiCreditsSection";
import { CompanyUsersTable } from "@/components/super-admin/CompanyUsersTable";
import { CompanyPropertiesTable } from "@/components/super-admin/CompanyPropertiesTable";
import { UpgradeRequestsSection } from "@/components/super-admin/UpgradeRequestsSection";
import { AiCreditsAddonRequestsSection } from "@/components/super-admin/AiCreditsAddonRequestsSection";
import { ModuleAccessSection } from "@/components/super-admin/ModuleAccessSection";
import { SuspendActivateModal } from "@/components/super-admin/SuspendActivateModal";
import { CompanyOpenAiModelsSection } from "@/components/super-admin/CompanyOpenAiModelsSection";
import { useCompanyDetails } from "@/hooks/useCompanyDetails";
import { useCompanyAiCredits } from "@/hooks/useAiCredits";
import { useCompanyModuleAccess } from "@/hooks/useCompanyModuleAccess";
import { useCompanyActions } from "@/hooks/useCompanyActions";

function toMonthInputValue(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

export default function SuperAdminCompanyDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const companyId = params?.companyId as string;

  // Data hooks
  const {
    company,
    subscription,
    upgradeRequests,
    aiCreditsAddonRequests,
    moduleAccess,
    loading,
    loadingRequests,
    loadingAiAddonRequests,
    loadingModules,
    loadCompany,
    loadSubscription,
    loadAiCreditsAddonRequests,
    loadModuleAccess,
  } = useCompanyDetails(companyId);
  const {
    usage: aiUsage,
    history: aiUsageHistory,
    historyMonth,
    loading: aiUsageLoading,
    historyLoading: aiUsageHistoryLoading,
    savingCredits,
    addingTopup,
    resettingTopup,
    fieldErrors: aiFieldErrors,
    refresh: refreshAiUsage,
    setHistoryMonth,
    updateCredits,
    addTopup,
    resetTopup,
  } = useCompanyAiCredits(companyId);

  // Module access hook
  const { togglingModule, toggleModule, enableAllModules, disableAllModules } =
    useCompanyModuleAccess(companyId, loadModuleAccess);

  // Company actions hook
  const {
    isTogglingPro,
    isActionModalOpen,
    actionType,
    suspensionReason,
    isSubmitting: isActionSubmitting,
    openSuspendModal,
    openActivateModal,
    closeActionModal,
    setSuspensionReason,
    handleSuspend,
    handleActivate,
    handleTogglePro,
    handleChangeBillingCycle,
  } = useCompanyActions();

  // Loading state
  if (loading) {
    return (
      <div className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: "Super Admin", href: "/platform-prime" },
            { label: "Companies", href: "/platform-prime/companies" },
            { label: "Details" },
          ]}
        />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
    );
  }

  // Not found state
  if (!company) {
    return (
      <div className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: "Super Admin", href: "/platform-prime" },
            { label: "Companies", href: "/platform-prime/companies" },
            { label: "Details" },
          ]}
        />
        <Card className="mt-6">
          <p className="text-sm text-slate-500">Company not found.</p>
        </Card>
      </div>
    );
  }

  // Handlers
  const onSuspendSuccess = () => {
    void loadCompany();
  };

  const onActivateSuccess = () => {
    void loadCompany();
  };

  const onToggleProSuccess = () => {
    void loadCompany();
    void loadSubscription();
  };

  const historyMinMonth = toMonthInputValue(company.createdAt);
  const historyMaxMonth = toMonthInputValue(new Date().toISOString());

  return (
    <div className="min-h-full bg-slate-50 py-6 text-slate-900">
      <Breadcrumb
        items={[
          { label: "Super Admin", href: "/platform-prime" },
          { label: "Companies", href: "/platform-prime/companies" },
          { label: company.name },
        ]}
      />

      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.push("/platform-prime/companies")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Companies
          </Button>
        </div>

        <CompanyHeader company={company} onSuspend={openSuspendModal} onActivate={openActivateModal} />

        <CompanyStatsCards company={company} subscription={subscription} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CompanyDetailsCard company={company} />

        <SubscriptionCard
          company={company}
          subscription={subscription}                                                          
          isTogglingPro={isTogglingPro}
          onTogglePro={(billingCycle) => handleTogglePro(companyId, company.isPro || false, billingCycle, onToggleProSuccess)}
          onBillingCycleChange={(billingCycle) => {
            if (subscription?.id) {
              void handleChangeBillingCycle(subscription.id, billingCycle, onToggleProSuccess);
            }
          }}
        />
      </div>

      <CompanyOpenAiModelsSection company={company} onSaved={() => void loadCompany()} />

      <CompanyAiCreditsSection
        usage={aiUsage}
        history={aiUsageHistory}
        historyLoading={aiUsageHistoryLoading}
        historyMonth={historyMonth}
        historyMinMonth={historyMinMonth}
        historyMaxMonth={historyMaxMonth}
        loading={aiUsageLoading}
        savingCredits={savingCredits}
        addingTopup={addingTopup}
        resettingTopup={resettingTopup}
        fieldErrors={aiFieldErrors}
        onRefresh={() => void refreshAiUsage()}
        onHistoryMonthChange={setHistoryMonth}
        onSaveCredits={updateCredits}
        onAddTopup={addTopup}
        onResetTopup={resetTopup}
      />

      <AiCreditsAddonRequestsSection
        requests={aiCreditsAddonRequests}
        loading={loadingAiAddonRequests}
        onRefresh={() => void loadAiCreditsAddonRequests()}
      />

      {company.users && company.users.length > 0 && (
        <CompanyUsersTable users={company.users} />
      )}

      {company.properties && company.properties.length > 0 && (
        <CompanyPropertiesTable properties={company.properties} />
      )}

      <UpgradeRequestsSection upgradeRequests={upgradeRequests} loading={loadingRequests} />

      <div className="mt-6">
        <SuperAdminLeadsTable companyId={companyId} properties={company?.properties || []} />
      </div>

      <ModuleAccessSection
        moduleAccess={moduleAccess}
        loading={loadingModules}
        togglingModule={togglingModule}
        onToggleModule={toggleModule}
        onEnableAll={enableAllModules}
        onDisableAll={disableAllModules}
        hasActiveUsers={company.users && company.users.some((user) => user.isActive)}
      />

      <SuspendActivateModal
        open={isActionModalOpen}
        actionType={actionType}
        suspensionReason={suspensionReason}
        isSubmitting={isActionSubmitting}
        onClose={closeActionModal}
        onConfirm={
          actionType === "suspend"
            ? () => handleSuspend(companyId, onSuspendSuccess)
            : () => handleActivate(companyId, onActivateSuccess)
        }
        onSuspensionReasonChange={setSuspensionReason}
      />
    </div>
  );
}
