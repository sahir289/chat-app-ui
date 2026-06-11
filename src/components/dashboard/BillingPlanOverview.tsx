"use client";

import Link from "next/link";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { Skeleton } from "@/components/shared/Skeleton";
import type { Subscription } from "@/hooks/useSubscriptions";
import {
  formatPlanLabel,
  formatBillingCycle,
  formatBillingCycleValidity,
  formatSubscriptionStatus,
  formatUtcBillingPeriod,
} from "@/utils/subscriptionDisplay";
import { CreditCard, Sparkles, CalendarRange, ShieldCheck, ArrowUpCircle, Check } from "lucide-react";

type BillingPlanOverviewProps = {
  subscription: Subscription | null;
  loading: boolean;
  error: string | null;
  /** Only used on the error state card (failed initial load). */
  onRetry?: () => void;
};

export function BillingPlanOverview({
  subscription,
  loading,
  error,
  onRetry,
}: BillingPlanOverviewProps) {
  if (loading && !subscription) {
    return (
      <Card className="overflow-hidden border-slate-200/90 shadow-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-[#292555]/[0.07] to-transparent px-5 py-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="space-y-4 p-5">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-12 w-full" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-rose-200/80 bg-rose-50/50 p-5">
        <p className="text-sm font-medium text-rose-800">{error}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => onRetry()}>
            Try again
          </Button>
        )}
      </Card>
    );
  }

  const isPro = subscription?.planTier === "PRO";
  const rawStatus = subscription?.status ?? "";
  const statusHuman = formatSubscriptionStatus(rawStatus);
  const statusIsActive = rawStatus === "ACTIVE";

  return (
    <Card className="overflow-hidden border-slate-200/90 shadow-sm">
      <div className="relative border-b border-slate-100 bg-gradient-to-br from-[#292555]/[0.08] via-white to-[#292555]/[0.04] px-5 py-5 sm:px-6">
        <div className="flex items-center gap-2 text-[#292555]">
          <CreditCard className="h-5 w-5 shrink-0 opacity-90" aria-hidden />
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
            Plan & billing
          </h2>
        </div>
        <p className="mt-1 max-w-xl text-sm text-slate-600">
          Current plan and billing window. To request Pro or update company details, use the Company page.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {!subscription ? (
          <p className="text-sm text-slate-600">No subscription information is available yet.</p>
        ) : (
          <div className={`space-y-6 ${loading ? "opacity-90 transition-opacity" : ""}`}>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-semibold ${
                  isPro
                    ? "border-purple-200 bg-purple-50 text-purple-800"
                    : "border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                {formatPlanLabel(subscription.planTier)}
              </span>
              {isPro && (
                <span className="inline-flex items-center rounded-full border border-purple-200/80 bg-white px-2.5 py-1 text-xs font-medium text-purple-900">
                  {formatBillingCycle(subscription.billingCycle)}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                  statusIsActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {statusHuman}
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div
                className={`flex h-full flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${
                  !isPro ? "border-[#292555]/25 ring-1 ring-[#292555]/10" : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Plan</p>
                    <h3 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-semibold tracking-tight text-slate-900">
                      Free
                    </h3>
                  </div>
                  {!isPro && (
                    <span className="inline-flex items-center rounded-full border border-[#292555]/15 bg-[#292555]/[0.06] px-2.5 py-1 text-xs font-semibold text-[#292555]">
                      Current
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-end gap-2">
                  <p className="text-3xl font-semibold tracking-tight text-slate-900">₹0</p>
                  <p className="pb-1 text-sm text-slate-500">/ month</p>
                </div>

                <ul className="mt-5 space-y-2 text-sm text-slate-600">
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    Basic widget and chat inbox
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    Standard analytics overview
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    Email support
                  </li>
                </ul>

                <div className="mt-auto">
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={!isPro}
                    title={!isPro ? "You are already on Free" : "Downgrades are not available from here"}
                  >
                    {!isPro ? "Current plan" : "Free plan"}
                  </Button>
                </div>
              </div>

              <div
                className={`relative flex h-full flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${
                  isPro ? "border-purple-200 ring-1 ring-purple-200/60" : "border-slate-200"
                }`}
              >
                {!isPro && (
                  <span className="absolute right-5 top-5 inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-800">
                    Recommended
                  </span>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Plan</p>
                    <h3 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-semibold tracking-tight text-slate-900">
                      Pro
                    </h3>
                  </div>
                  {isPro && (
                    <span className="inline-flex items-center rounded-full border border-purple-200/80 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-800">
                      Current
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-end gap-2">
                  <p className="text-3xl font-semibold tracking-tight text-slate-900">Custom</p>
                  <p className="pb-1 text-sm text-slate-500">pricing</p>
                </div>

                <ul className="mt-5 space-y-2 text-sm text-slate-600">
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    Advanced features & higher limits
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    AI replies and automation
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    Plan validity + period visibility
                  </li>
                  <li className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    Priority support
                  </li>
                </ul>

                <div className="mt-auto space-y-3">
                  {isPro ? (
                    <Button variant="primary" className="w-full" disabled title="You are already on Pro">
                      Current plan
                    </Button>
                  ) : (
                    <>
                      <Link href="/dashboard/company" className="block">
                        <Button variant="primary" className="w-full">
                          Request Pro
                        </Button>
                      </Link>
                      <Link
                        href="/dashboard/company"
                        className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#292555] hover:underline"
                      >
                        <ArrowUpCircle className="h-4 w-4" aria-hidden />
                        Manage upgrade requests
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            {isPro && subscription.billingCycle && (
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                  <div className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200/80">
                      <Sparkles className="h-5 w-5 text-[#292555]" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Billing</p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        {formatBillingCycle(subscription.billingCycle)} - {formatBillingCycleValidity(subscription.billingCycle)}
                      </p>
                    </div>
                  </div>
                  {subscription.currentPeriodStart && subscription.currentPeriodEnd && (
                    <div className="flex gap-3 sm:border-l sm:border-slate-200/80 sm:pl-6">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200/80 sm:ml-0">
                        <CalendarRange className="h-5 w-5 text-[#292555]" aria-hidden />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Current period (UTC)
                        </p>
                        <p className="mt-0.5 text-sm font-medium leading-snug text-slate-900">
                          {formatUtcBillingPeriod(subscription.currentPeriodStart, subscription.currentPeriodEnd)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!isPro && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-4 sm:p-5">
                <p className="text-sm text-slate-600">
                  The Free plan has no billing cycle or invoicing period. Upgrade to Pro for advanced features and
                  monthly plan details.
                </p>
                <Link
                  href="/dashboard/company"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#292555] hover:underline"
                >
                  <ArrowUpCircle className="h-4 w-4" aria-hidden />
                  Go to Company to request Pro
                </Link>
              </div>
            )}

            {subscription.cancelAtPeriodEnd && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Your subscription is set to end after the current period.
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
