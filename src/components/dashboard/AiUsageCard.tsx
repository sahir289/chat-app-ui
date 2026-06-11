"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Ban, Bot, Coins, RefreshCw } from "lucide-react";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import type { AiUsageHistoryPublic, AiUsageSummaryPublic } from "@/components/super-admin/types";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

type CreditBalanceUiState = "ok" | "low" | "depleted";

function getCreditBalanceUiState(usage: AiUsageSummaryPublic | null): CreditBalanceUiState {
    if (!usage) {
        return "ok";
    }
    const rem = usage.creditsRemaining;
    if (usage.status === "limit_reached" || !Number.isFinite(rem) || rem <= 0) {
        return "depleted";
    }
    if (rem < 1) {
        return "low";
    }
    return "ok";
}

function getLowBalanceBarClass(remaining: number): string {
    if (remaining < 0.1) {
        return "bg-linear-to-r from-amber-500 to-red-500";
    }
    return "bg-amber-500";
}

function formatAiCreditsDisplay(value: number | undefined): string {
    if (value === undefined || !Number.isFinite(value)) {
        return "0";
    }
    const rounded = Math.round(value * 1000) / 1000;
    if (rounded === 0) {
        return "0";
    }
    return String(rounded);
}

function formatDayLabel(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatMonthLabel(value: string): string {
    const [yearRaw, monthRaw] = value.split("-");
    const year = Number(yearRaw);
    const monthIndex = Number(monthRaw) - 1;
    if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
        return "selected month";
    }

    return new Date(year, monthIndex, 1).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
    });
}

function getUsagePercent(usage: AiUsageSummaryPublic): number {
    if (usage.monthlyCreditsAssigned <= 0) {
        return usage.monthlyCreditsUsed > 0 ? 100 : 0;
    }

    return Math.min(Math.round((usage.monthlyCreditsUsed / usage.monthlyCreditsAssigned) * 100), 100);
}

function getTopupUsagePercent(usage: AiUsageSummaryPublic): number {
    if (usage.topupCreditsAssigned <= 0) {
        return 0;
    }

    const assigned = Math.max(usage.topupCreditsAssigned, 0);
    const remaining = Math.min(Math.max(usage.topupCreditsRemaining, 0), assigned);
    const used = Math.max(assigned - remaining, 0);
    const percentUsed = Math.min(Math.round((used / assigned) * 100), 100);

    if (remaining > 0 && percentUsed >= 100) {
        return 99;
    }

    return percentUsed;
}

function StatTile({
    label,
    children,
    icon,
    emphasize,
}: {
    label: string;
    children: ReactNode;
    icon?: ReactNode;
    emphasize?: "low" | "depleted";
}) {
    const shell =
        emphasize === "low"
            ? "border-amber-200/80 bg-amber-50/40"
            : emphasize === "depleted"
              ? "border-rose-200/80 bg-rose-50/40"
              : "border-slate-100 bg-slate-50/50";

    return (
        <div className={`rounded-xl border px-4 py-3.5 ${shell}`}>
            <div className="flex items-center gap-1.5 text-slate-500">
                {icon}
                <span className="text-xs font-medium">{label}</span>
            </div>
            <div
                className={`mt-1.5 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl ${
                    emphasize === "depleted" ? "text-rose-950" : "text-slate-900"
                }`}
            >
                {children}
            </div>
        </div>
    );
}

export function AiUsageCard({
    usage,
    loading,
    history,
    historyLoading,
    historyMonth,
    historyMinMonth,
    historyMaxMonth,
    error,
    isPro,
    onRefresh,
    onHistoryMonthChange,
    showAddonCredits,
    addonRequestPending,
    addonRequestsLoading,
    onRequestAddonCredits,
}: {
    usage: AiUsageSummaryPublic | null;
    loading: boolean;
    history: AiUsageHistoryPublic | null;
    historyLoading: boolean;
    historyMonth: string;
    historyMinMonth: string;
    historyMaxMonth: string;
    error: string | null;
    isPro: boolean;
    onRefresh: () => void;
    onHistoryMonthChange: (month: string) => void;
    showAddonCredits?: boolean;
    addonRequestPending?: boolean;
    addonRequestsLoading?: boolean;
    onRequestAddonCredits?: () => void;
}) {
    const usagePercent = usage ? getUsagePercent(usage) : 0;
    const topupUsagePercent = usage ? getTopupUsagePercent(usage) : 0;
    const balanceUiState = !loading && usage ? getCreditBalanceUiState(usage) : "ok";
    const showCreditsStressUi = !loading && usage != null && balanceUiState !== "ok";
    const hasTopupCredits = !loading && !!usage && usage.topupCreditsAssigned > 0;

    const statusBadgeClass =
        balanceUiState === "depleted"
            ? "bg-rose-100 text-rose-800"
            : balanceUiState === "low"
              ? "bg-amber-100 text-amber-900"
              : "bg-emerald-100 text-emerald-800";

    const statusBadgeLabel = loading
        ? "Checking…"
        : balanceUiState === "depleted"
          ? "Blocked"
          : balanceUiState === "low"
            ? "Low balance"
            : "Healthy";

    const progressFillClass =
        loading || !usage
            ? "bg-sky-500"
            : balanceUiState === "depleted"
              ? "bg-rose-500"
              : balanceUiState === "low"
                ? getLowBalanceBarClass(usage.creditsRemaining)
                : "bg-sky-500";

    const remainingEmphasis =
        balanceUiState === "low" ? "low" : balanceUiState === "depleted" ? "depleted" : undefined;
    const topupProgressFillClass =
        !usage || usage.topupCreditsAssigned <= 0
            ? "bg-slate-300"
            : usage.topupCreditsRemaining <= 0
              ? "bg-rose-500"
              : usage.topupCreditsRemaining < 1
                ? "bg-amber-500"
                : "bg-emerald-500";
    const totalHistoryItems = history?.pagination?.total ?? 0;
    const chartData = (history?.items ?? [])
        .slice()
        .sort((a, b) => new Date(a.usedAt).getTime() - new Date(b.usedAt).getTime())
        .map((row) => {
            const credits = Math.max(0, Number(row.creditsConsumed ?? 0));
            const topup = Math.max(0, Number(row.topupCreditsConsumed ?? 0));
            const monthly = Math.max(0, credits - topup);
            return {
                day: formatDayLabel(row.usedAt),
                total: credits,
                monthly,
                topup,
                usedAt: row.usedAt,
            };
        });

    return (
        <Card className="mt-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                        <Bot className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold tracking-tight text-slate-900">AI credits</h3>
                        <p className="mt-0.5 max-w-md text-sm leading-relaxed text-slate-500">
                            Company-wide pool for AI replies and automation.
                        </p>
                    </div>
                </div>
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onRefresh}
                    disabled={loading}
                    className="w-full shrink-0 sm:w-auto"
                >
                    <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            {error ? (
                <div className="mt-5 rounded-lg border border-rose-100 bg-rose-50/80 px-4 py-3 text-sm text-rose-800">
                    {error}
                </div>
            ) : null}

            {/* Alert: above metrics so it is seen first */}
            {showCreditsStressUi && usage ? (
                <div
                    className={`mt-5 overflow-hidden rounded-xl border ${
                        balanceUiState === "depleted"
                            ? "border-rose-200/90 bg-white"
                            : "border-amber-200/90 bg-white"
                    }`}
                >
                    <div className="flex min-w-0">
                        <div
                            className={`w-1 shrink-0 ${balanceUiState === "depleted" ? "bg-rose-500" : "bg-amber-500"}`}
                            aria-hidden
                        />
                        <div className="min-w-0 flex-1 px-4 py-4 sm:px-5 sm:py-5">
                            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                                <div className="min-w-0 flex gap-3 sm:gap-4">
                                    <div
                                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                            balanceUiState === "depleted"
                                                ? "bg-rose-100 text-rose-600"
                                                : "bg-amber-100 text-amber-700"
                                        }`}
                                    >
                                        {balanceUiState === "depleted" ? (
                                            <Ban className="h-4 w-4" strokeWidth={2} aria-hidden />
                                        ) : (
                                            <AlertTriangle className="h-4 w-4" strokeWidth={2} aria-hidden />
                                        )}
                                    </div>
                                    <div className="min-w-0 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-[15px] font-semibold leading-snug text-slate-900 sm:text-base">
                                                {balanceUiState === "depleted"
                                                    ? "No AI credits remaining"
                                                    : "You're running low on AI credits"}
                                            </p>
                                            <span
                                                className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                                                    balanceUiState === "depleted"
                                                        ? "bg-rose-100 text-rose-800"
                                                        : "bg-amber-100 text-amber-900"
                                                }`}
                                            >
                                                {balanceUiState === "depleted" ? "Action needed" : "Warning"}
                                            </span>
                                        </div>
                                        {balanceUiState === "low" ? (
                                            <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 sm:text-3xl">
                                                {formatAiCreditsDisplay(usage.creditsRemaining)}
                                                <span className="ml-1.5 text-base font-medium text-slate-500 sm:text-lg">
                                                    credits left
                                                </span>
                                            </p>
                                        ) : (
                                            <p className="text-sm text-slate-600">
                                                AI replies and automation are paused until you add credits.
                                            </p>
                                        )}
                                        {balanceUiState === "low" ? (
                                            <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                                                You may hit interruptions soon. Add credits to keep everything running
                                                without gaps.
                                            </p>
                                        ) : (
                                            <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                                                Request a top-up from your team or purchase credits to restore AI
                                                features.
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex shrink-0 flex-col gap-2 lg:items-end">
                                    {showAddonCredits && onRequestAddonCredits ? (
                                        addonRequestsLoading ? (
                                            <span className="text-sm text-slate-500">Checking requests…</span>
                                        ) : addonRequestPending ? (
                                            <span className="inline-flex rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-sm font-medium text-amber-950">
                                                Request pending review
                                            </span>
                                        ) : (
                                            <Button type="button" variant="primary" size="md" className="w-full lg:w-auto lg:min-w-42" onClick={onRequestAddonCredits}>
                                                Add credits
                                            </Button>
                                        )
                                    ) : (
                                        <p className="text-sm text-slate-500">Ask an admin to add credits.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}

            {/* Key metrics */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <StatTile label="Monthly included">{loading ? "…" : (usage?.monthlyCreditsAssigned ?? 0)}</StatTile>
                <StatTile label="Used this cycle">{loading ? "…" : formatAiCreditsDisplay(usage?.monthlyCreditsUsed)}</StatTile>
                <StatTile
                    label="Available now"
                    icon={<Coins className="h-3.5 w-3.5 opacity-70" />}
                    emphasize={remainingEmphasis}
                >
                    {loading ? "…" : formatAiCreditsDisplay(usage?.creditsRemaining)}
                </StatTile>

            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatTile label="Top-up left">{loading ? "…" : formatAiCreditsDisplay(usage?.topupCreditsRemaining)}</StatTile>
                <StatTile label="Top-up used">{loading ? "…" : formatAiCreditsDisplay(usage?.topupCreditsUsed)}</StatTile>
                <StatTile label="Total credits used">{loading ? "…" : formatAiCreditsDisplay(usage?.creditsUsed)}</StatTile>
                <StatTile label="Status">{loading ? "…" : statusBadgeLabel}</StatTile>
            </div>

            {/* Usage bar */}
            <div className="mt-6 border-t border-slate-100 pt-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold text-slate-900">Monthly cycle used</p>
                        <p className="mt-0.5 text-xs text-slate-500">This goes back to 0 automatically each billing cycle.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm tabular-nums text-slate-500">{loading ? "—" : `${usagePercent}%`}</span>
                        <span className={`rounded-md px-2 py-1 text-xs font-semibold ${statusBadgeClass}`}>
                            {statusBadgeLabel}
                        </span>
                    </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${progressFillClass}`}
                        style={{ width: `${loading ? 0 : usagePercent}%` }}
                    />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {isPro
                        ? "Other Pro features stay available if AI credits run out."
                        : "AI automation is a Pro feature; your inbox still works on Free."}
                </p>
            </div>

            {hasTopupCredits ? (
                <div className="mt-6 border-t border-slate-100 pt-6">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Top-up balance used</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Top-up credits start being consumed after your monthly included credits are used.
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm tabular-nums text-slate-500">
                                {loading ? "—" : `${topupUsagePercent}%`}
                            </span>
                            <span
                                className={`rounded-md px-2 py-1 text-xs font-semibold ${
                                    usage && usage.topupCreditsRemaining <= 0
                                        ? "bg-rose-100 text-rose-800"
                                        : usage && usage.topupCreditsRemaining < 1
                                          ? "bg-amber-100 text-amber-900"
                                          : "bg-emerald-100 text-emerald-800"
                                }`}
                            >
                                {loading
                                    ? "Checking"
                                    : usage && usage.topupCreditsRemaining <= 0
                                      ? "Exhausted"
                                      : usage && usage.topupCreditsUsed > 0
                                        ? "In use"
                                        : "Unused"}
                            </span>
                        </div>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200/80">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ease-out ${topupProgressFillClass}`}
                            style={{ width: `${loading ? 0 : topupUsagePercent}%` }}
                        />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        {loading
                            ? "…"
                            : `${formatAiCreditsDisplay(usage?.topupCreditsUsed)} of ${formatAiCreditsDisplay(usage?.topupCreditsAssigned)} top-up credits used, ${formatAiCreditsDisplay(usage?.topupCreditsRemaining)} left.`}
                    </p>
                </div>
            ) : null}

            <div className="mt-6 border-t border-slate-100 pt-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-slate-900">Past usage by month</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Review old month AI usage from {formatMonthLabel(historyMinMonth)} to {formatMonthLabel(historyMaxMonth)}.
                        </p>
                    </div>
                    <div className="min-w-[180px]">
                        <label className="mb-1.5 block text-sm font-medium text-slate-600">Month</label>
                        <input
                            type="month"
                            value={historyMonth}
                            min={historyMinMonth}
                            max={historyMaxMonth}
                            onChange={(e) => onHistoryMonthChange(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-all focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-100"
                        />
                    </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatTile label="Selected month">{formatMonthLabel(historyMonth)}</StatTile>
                    <StatTile label="Credits used">{historyLoading ? "..." : formatAiCreditsDisplay(history?.totals.creditsConsumed)}</StatTile>
                    <StatTile label="Active days">{historyLoading ? "..." : totalHistoryItems}</StatTile>
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold text-slate-900">Daily credits usage</p>
                                <p className="mt-0.5 text-xs text-slate-500">Monthly plan credits vs top-ups (stacked).</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total</p>
                                <p className="mt-1 text-sm font-semibold tabular-nums text-slate-900">
                                    {historyLoading ? "…" : formatAiCreditsDisplay(history?.totals.creditsConsumed)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[280px] px-2 py-4 sm:px-4">
                        {historyLoading ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading chart…</div>
                        ) : chartData.length ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748b" }} interval="preserveStartEnd" />
                                    <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0" }}
                                        formatter={(value: unknown, name: unknown) => {
                                            const numeric = Number(value);
                                            const label = name === "monthly" ? "Monthly credits" : name === "topup" ? "Top-up credits" : String(name);
                                            return [formatAiCreditsDisplay(numeric), label];
                                        }}
                                        labelFormatter={(label) => `Day: ${label}`}
                                    />
                                    <Bar dataKey="monthly" stackId="credits" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
                                    <Bar dataKey="topup" stackId="credits" fill="#10b981" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full items-center justify-center text-sm text-slate-500">
                                No usage found for {formatMonthLabel(historyMonth)}.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
}
