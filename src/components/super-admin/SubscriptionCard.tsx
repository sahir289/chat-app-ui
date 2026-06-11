import { Card } from "@/components/shared/Card";
import {
  billingCycleOptions,
  formatBillingCycle,
  formatBillingCycleValidity,
  formatPlanLabel,
  formatSubscriptionStatus,
  formatUtcBillingPeriod,
  type BillingCycleValue,
} from "@/utils/subscriptionDisplay";
import { RefreshCw, CreditCard, AlertCircle } from "lucide-react";
import { Select } from "antd";
import { useEffect, useState } from "react";
import type { Company, Subscription } from "./types";

interface SubscriptionCardProps {
  company: Company;
  subscription: Subscription | null;
  isTogglingPro: boolean;
  onTogglePro: (billingCycle: BillingCycleValue) => void;
  onBillingCycleChange?: (billingCycle: BillingCycleValue) => void;
}

const statusColors: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700 border-emerald-200",
  SUSPENDED: "bg-red-100 text-red-700 border-red-200",
  PAST_DUE: "bg-amber-100 text-amber-700 border-amber-200",
  CANCELED: "bg-slate-100 text-slate-700 border-slate-200",
  EXPIRED: "bg-slate-100 text-slate-700 border-slate-200",
  TRIALING: "bg-blue-100 text-blue-700 border-blue-200",
};

const planTierColors: Record<string, string> = {
  FREE: "bg-slate-100 text-slate-700 border-slate-200",
  PRO: "bg-purple-100 text-purple-700 border-purple-200",
};

export function SubscriptionCard({
  company,
  subscription,
  isTogglingPro,
  onTogglePro,
  onBillingCycleChange,
}: SubscriptionCardProps) {
  const hasActiveUsers = company.users?.some((user) => user.isActive) ?? false;
  const isDisabled = !hasActiveUsers;
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<BillingCycleValue>(
    subscription?.billingCycle ?? "MONTHLY"
  );

  useEffect(() => {
    setSelectedBillingCycle(subscription?.billingCycle ?? "MONTHLY");
  }, [subscription?.billingCycle]);

  const cycleSelectOptions = billingCycleOptions.map((option) => ({
    value: option.value,
    label: `${option.label} - ${option.validity}`,
  }));

  const handleBillingCycleChange = (value: BillingCycleValue) => {
    setSelectedBillingCycle(value);
    if (company.isPro && subscription?.planTier === "PRO") {
      onBillingCycleChange?.(value);
    }
  };

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Subscription & Billing</h2>
        <p className="mt-1 text-xs text-slate-500">
          Turn Pro access on or off here; the subscription row stays in sync. Customer upgrade requests appear in the
          section below.
        </p>
      </div>

      {/* Pro/Free Toggle */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-[color-mix(in_srgb,var(--color-primary)_5%,white)] p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-1">Pro Access Status</p>
            <p className="text-xs text-slate-600">
              {company.isPro
                ? "Company has Pro features enabled"
                : "Company is on Free plan"}
            </p>
            {isDisabled && (
              <p className="text-xs text-amber-600 mt-1 font-medium">
                Cannot toggle: No active users
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-3 sm:flex-row sm:items-center">
            <Select
              value={selectedBillingCycle}
              onChange={handleBillingCycleChange}
              options={cycleSelectOptions}
              disabled={isTogglingPro || isDisabled}
              className="min-w-[190px]"
              popupMatchSelectWidth={false}
            />
            <label className={`relative inline-flex items-center ${isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                checked={company.isPro || false}
                onChange={() => onTogglePro(selectedBillingCycle)}
                disabled={isTogglingPro || isDisabled}
                className="sr-only peer"
                title={isDisabled ? "Cannot toggle PRO: No active users" : ""}
              />
              <div className={`w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 ${isDisabled ? "opacity-50" : ""}`}></div>
              <span className="ml-3 text-sm font-semibold text-slate-700">
                {company.isPro ? "Pro" : "Free"}
              </span>
            </label>
          </div>
        </div>
        {isTogglingPro && (
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-2">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Updating...
          </div>
        )}
      </div>

      {subscription === null ? (
        <div className="text-center py-8">
          <div
            className={`rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center ${
              company.isPro ? "bg-purple-100" : "bg-slate-100"
            }`}
          >
            <CreditCard
              className={`h-8 w-8 ${company.isPro ? "text-purple-600" : "text-slate-400"}`}
            />
          </div>
          {company.isPro ? (
            <>
              <p className="text-sm font-semibold text-slate-700 mb-1">
                Pro Access (No Subscription Record)
              </p>
              <p className="text-xs text-slate-500 mb-3">
                This company has Pro features enabled but no active subscription record.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 text-purple-700 border border-purple-200 px-3 py-1.5">
                <CreditCard className="h-4 w-4" />
                <span className="text-sm font-semibold">Pro Access Active</span>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-slate-700 mb-1">No subscription found</p>
              <p className="text-xs text-slate-500">
                This company does not have an active subscription
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
                planTierColors[subscription.planTier] || planTierColors.FREE
              }`}
            >
              {formatPlanLabel(subscription.planTier)}
            </span>
            {subscription.planTier === "PRO" && (
              <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-800">
                {formatBillingCycle(subscription.billingCycle)}
              </span>
            )}
            <span
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
                statusColors[subscription.status] || statusColors.CANCELED
              }`}
            >
              {formatSubscriptionStatus(subscription.status)}
            </span>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            {subscription.planTier === "PRO" && subscription.billingCycle && (
              <div className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-600">Billing</span>
                <span className="text-sm font-medium text-slate-900">
                  {formatBillingCycle(subscription.billingCycle)} - {formatBillingCycleValidity(subscription.billingCycle)}
                </span>
              </div>
            )}
            {subscription.planTier === "PRO" &&
              subscription.currentPeriodStart &&
              subscription.currentPeriodEnd && (
                <div className="flex flex-col gap-1 border-t border-slate-100 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <span className="shrink-0 text-sm text-slate-600">Current period (UTC)</span>
                  <span className="text-sm font-medium text-slate-900 text-right sm:max-w-[min(100%,20rem)]">
                    {formatUtcBillingPeriod(
                      subscription.currentPeriodStart,
                      subscription.currentPeriodEnd
                    )}
                  </span>
                </div>
              )}
            {subscription.cancelAtPeriodEnd && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 mt-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                  <p className="text-xs font-medium text-amber-800">
                    Subscription will cancel at period end
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
