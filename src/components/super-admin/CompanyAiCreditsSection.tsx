"use client";

import { useEffect, useState } from "react";
import { Bot, Coins, History, RefreshCw } from "lucide-react";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { FormInput } from "@/components/shared/FormInput";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import type { AiUsageHistory, AiUsageSummary } from "./types";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

/** Credits derived from tokens may be fractional (e.g. 4.224). */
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

function formatTokenCount(value: number | undefined): string {
    return new Intl.NumberFormat().format(Math.max(0, Math.floor(value ?? 0)));
}

function formatCompactNumber(value: number): string {
    if (!Number.isFinite(value)) return "0";
    const abs = Math.abs(value);
    if (abs >= 1_000_000_000) return `${Math.round((value / 1_000_000_000) * 10) / 10}B`;
    if (abs >= 1_000_000) return `${Math.round((value / 1_000_000) * 10) / 10}M`;
    if (abs >= 1_000) return `${Math.round((value / 1_000) * 10) / 10}K`;
    return String(Math.round(value));
}

function formatDayLabel(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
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

function toMonthDayjs(value: string): Dayjs | null {
    const parsed = dayjs(value, "YYYY-MM", true);
    return parsed.isValid() ? parsed.startOf("month") : null;
}

type TopupFormState = {
    creditsAdded: string;
    amount: string;
};

type CreditSettingsFormState = {
    monthlyCredits: string;
    tokensPerCredit: string;
};

export function CompanyAiCreditsSection({
    usage,
    history,
    historyLoading,
    historyMonth,
    historyMinMonth,
    historyMaxMonth,
    loading,
    savingCredits,
    addingTopup,
    resettingTopup,
    fieldErrors,
    onRefresh,
    onHistoryMonthChange,
    onSaveCredits,
    onAddTopup,
    onResetTopup,
}: {
    usage: AiUsageSummary | null;
    history: AiUsageHistory | null;
    historyLoading: boolean;
    historyMonth: string;
    historyMinMonth: string;
    historyMaxMonth: string;
    loading: boolean;
    savingCredits: boolean;
    addingTopup: boolean;
    resettingTopup: boolean;
    fieldErrors?: Record<string, string>;
    onRefresh: () => void;
    onHistoryMonthChange: (month: string) => void;
    onSaveCredits: (input: { monthlyCredits?: number; tokensPerCredit?: number }) => Promise<boolean>;
    onAddTopup: (input: { creditsAdded: number; amount: number }) => Promise<boolean>;
    onResetTopup: () => Promise<boolean>;
}) {
    const { confirm } = useConfirmation();
    const [creditSettingsForm, setCreditSettingsForm] = useState<CreditSettingsFormState>({
        monthlyCredits: "",
        tokensPerCredit: "",
    });
    const [topupForm, setTopupForm] = useState<TopupFormState>({
        creditsAdded: "",
        amount: "",
    });
    const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        setCreditSettingsForm({
            monthlyCredits: usage ? String(usage.monthlyCreditsAssigned) : "",
            tokensPerCredit: usage ? String(usage.tokensPerCredit) : "",
        });
    }, [usage]);

    const getFieldError = (field: string) => localErrors[field] || fieldErrors?.[field];
    const promptTokensUsed = history?.totals.promptTokensUsed ?? 0;
    const completionTokensUsed = history?.totals.completionTokensUsed ?? 0;
    const totalTokensUsed = history?.totals.totalTokensUsed ?? 0;
    const creditsConsumed = history?.totals.creditsConsumed ?? 0;
    const selectedHistoryMonth = toMonthDayjs(historyMonth);
    const minHistoryMonth = toMonthDayjs(historyMinMonth);
    const maxHistoryMonth = toMonthDayjs(historyMaxMonth);

    const tokenBreakdownData = [
        { name: "Prompt", value: Math.max(0, promptTokensUsed), fill: "#0ea5e9" },
        { name: "Completion", value: Math.max(0, completionTokensUsed), fill: "#6366f1" },
    ].filter((item) => item.value > 0);

    const topupCreditsConsumed = history?.items.reduce((sum, item) => sum + (item.topupCreditsConsumed ?? 0), 0) ?? 0;
    const monthlyCreditsConsumed = Math.max(0, creditsConsumed - topupCreditsConsumed);
    const creditBreakdownData = [
        { name: "Monthly credits", value: monthlyCreditsConsumed, fill: "#10b981" },
        { name: "Top-ups", value: Math.max(0, topupCreditsConsumed), fill: "#f59e0b" },
    ].filter((item) => item.value > 0);

    const trendData = (history?.items ?? [])
        .slice()
        .sort((a, b) => new Date(a.usedAt).getTime() - new Date(b.usedAt).getTime())
        .map((item) => ({
            day: formatDayLabel(item.usedAt),
            promptTokens: Math.max(0, item.promptTokens ?? 0),
            completionTokens: Math.max(0, item.completionTokens ?? 0),
            totalTokens: Math.max(0, item.totalTokens ?? 0),
            credits: Math.max(0, item.creditsConsumed ?? 0),
            topups: Math.max(0, item.topupCreditsConsumed ?? 0),
        }));

    const handleTopupChange = (field: keyof TopupFormState, value: string) => {
        setTopupForm((prev) => ({ ...prev, [field]: value }));
        setLocalErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const handleCreditSettingsChange = (field: keyof CreditSettingsFormState, value: string) => {
        setCreditSettingsForm((prev) => ({ ...prev, [field]: value }));
        setLocalErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const validateCreditSettingsForm = (): boolean => {
        const nextErrors: Record<string, string> = {};
        const monthlyCredits = Number(creditSettingsForm.monthlyCredits);
        const tokensPerCredit = Number(creditSettingsForm.tokensPerCredit);

        if (!Number.isInteger(monthlyCredits) || monthlyCredits <= 0) {
            nextErrors.monthlyCredits = "Monthly credits must be a whole number greater than 0";
        }

        if (!Number.isInteger(tokensPerCredit) || tokensPerCredit <= 0) {
            nextErrors.tokensPerCredit = "Tokens per credit must be a whole number greater than 0";
        }

        setLocalErrors((prev) => {
            const next = { ...prev };
            delete next.monthlyCredits;
            delete next.tokensPerCredit;
            return { ...next, ...nextErrors };
        });
        return Object.keys(nextErrors).length === 0;
    };

    const handleSaveCredits = async () => {
        if (!validateCreditSettingsForm()) {
            return;
        }

        const payload: { monthlyCredits?: number; tokensPerCredit?: number } = {};
        const nextMonthlyCredits = Number(creditSettingsForm.monthlyCredits);
        const nextTokensPerCredit = Number(creditSettingsForm.tokensPerCredit);

        if (!usage || nextMonthlyCredits !== usage.monthlyCreditsAssigned) {
            payload.monthlyCredits = nextMonthlyCredits;
        }

        if (!usage || nextTokensPerCredit !== usage.tokensPerCredit) {
            payload.tokensPerCredit = nextTokensPerCredit;
        }

        if (Object.keys(payload).length === 0) {
            return;
        }

        const saved = await onSaveCredits(payload);
        if (saved) {
            setLocalErrors({});
        }
    };

    const validateTopupForm = (): boolean => {
        const nextErrors: Record<string, string> = {};
        const creditsAdded = Number(topupForm.creditsAdded);
        const amount = Number(topupForm.amount);

        if (!Number.isInteger(creditsAdded) || creditsAdded <= 0) {
            nextErrors.creditsAdded = "Credits added must be a whole number greater than 0";
        }

        if (Number.isNaN(amount) || amount < 0) {
            nextErrors.amount = "Amount must be 0 or greater";
        }

        setLocalErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleAddTopup = async () => {
        if (!validateTopupForm()) {
            return;
        }

        const saved = await onAddTopup({
            creditsAdded: Number(topupForm.creditsAdded),
            amount: Number(topupForm.amount),
        });

        if (saved) {
            setTopupForm({ creditsAdded: "", amount: "" });
            setLocalErrors({});
        }
    };

    const handleResetTopup = async () => {
        const confirmed = await confirm({
            title: "Reset top-up balance to 0?",
            message:
                "This will set all remaining top-up credits for this company to 0. Monthly plan credits will not be changed, and this action cannot be undone from this screen.",
            confirmText: "Reset top-up",
            cancelText: "Cancel",
            variant: "danger",
        });

        if (!confirmed) {
            return;
        }

        await onResetTopup();
    };

    return (
        <Card className="mt-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="rounded-full bg-sky-100 p-2 text-sky-700">
                            <Bot className="h-4 w-4" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">AI Credits Management</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Pro companies get default AI credits automatically, and super admin can manually override the credit settings here.
                            </p>
                        </div>
                    </div>
                </div>

                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onRefresh}
                    disabled={loading}
                    className="w-full lg:w-auto"
                >
                    <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Monthly Included</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : usage?.monthlyCreditsAssigned ?? 0}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Used This Cycle</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatAiCreditsDisplay(usage?.monthlyCreditsUsed)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Available Now</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatAiCreditsDisplay(usage?.creditsRemaining)}</p>
                </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Top-up Left</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatAiCreditsDisplay(usage?.topupCreditsRemaining)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Prompt Tokens</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatTokenCount(usage?.promptTokensUsed)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Completion Tokens</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatTokenCount(usage?.completionTokensUsed)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Total Tokens This Cycle</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatTokenCount(usage?.totalTokensUsed)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Total Token Limit</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{loading ? "..." : formatTokenCount(usage?.tokenLimit)}</p>
                    <p className="mt-1 text-xs text-slate-500">Based on monthly plus top-up credits</p>
                </div>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-4 flex items-center gap-2">
                        <Bot className="h-4 w-4 text-sky-600" />
                        <h3 className="text-sm font-semibold text-slate-900">Plan Credits</h3>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <FormInput
                            label="Monthly credits"
                            type="number"
                            min="1"
                            step="1"
                            value={creditSettingsForm.monthlyCredits}
                            onChange={(e) => handleCreditSettingsChange("monthlyCredits", e.target.value)}
                            error={getFieldError("monthlyCredits")}
                        />
                        <FormInput
                            label="Tokens per credit"
                            type="number"
                            min="1"
                            step="1"
                            value={creditSettingsForm.tokensPerCredit}
                            onChange={(e) => handleCreditSettingsChange("tokensPerCredit", e.target.value)}
                            error={getFieldError("tokensPerCredit")}
                        />
                    </div>

                    <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50 px-3 py-3 text-xs leading-5 text-sky-900">
                        Pro companies default to 150 monthly credits and 1000 tokens per credit. Super admin can override those values here, while the billing cycle date still follows the subscription automatically.
                    </div>

                    <div className="mt-4 flex justify-end">
                        <Button
                            type="button"
                            onClick={() => void handleSaveCredits()}
                            isLoading={savingCredits}
                            disabled={savingCredits || loading}
                            className="w-full md:w-auto"
                        >
                            Save credit settings
                        </Button>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-4 flex items-center gap-2">
                        <Coins className="h-4 w-4 text-emerald-600" />
                        <h3 className="text-sm font-semibold text-slate-900">Top-up Balance</h3>
                    </div>

                    <div className="space-y-4">
                        <FormInput
                            label="Credits added"
                            type="number"
                            min="1"
                            step="1"
                            value={topupForm.creditsAdded}
                            onChange={(e) => handleTopupChange("creditsAdded", e.target.value)}
                            error={getFieldError("creditsAdded")}
                        />
                        <FormInput
                            label="Amount"
                            type="number"
                            min="0"
                            step="0.01"
                            value={topupForm.amount}
                            onChange={(e) => handleTopupChange("amount", e.target.value)}
                            error={getFieldError("amount")}
                        />
                    </div>

                    <div className="mt-4 flex justify-end">
                        <Button
                            type="button"
                            variant="success"
                            onClick={() => void handleAddTopup()}
                            isLoading={addingTopup}
                            disabled={addingTopup || resettingTopup}
                            className="w-full"
                        >
                            Add top-up credits
                        </Button>
                    </div>

                    <div className="mt-3 flex justify-end">
                        <Button
                            type="button"
                            variant="danger"
                            onClick={() => void handleResetTopup()}
                            isLoading={resettingTopup}
                            disabled={resettingTopup || addingTopup || (usage?.topupCreditsRemaining ?? 0) <= 0}
                            className="w-full"
                        >
                            Reset top-up to 0
                        </Button>
                    </div>

                </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-center gap-2">
                        <div className="rounded-full bg-slate-100 p-2 text-slate-700">
                            <History className="h-4 w-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">Monthly Usage History</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Filter old usage month-wise so you can verify how many credits and tokens were consumed.
                            </p>
                        </div>
                    </div>

                    <div className="min-w-[180px]">
                        <label className="mb-1.5 block text-sm font-medium text-[#292555]/85">Month</label>
                        <DatePicker
                            picker="month"
                            value={selectedHistoryMonth}
                            onChange={(value) => {
                                if (!value) return;
                                onHistoryMonthChange(value.format("YYYY-MM"));
                            }}
                            allowClear={false}
                            inputReadOnly
                            format="MMMM YYYY"
                            className="w-full cursor-pointer [&_.ant-picker-input>input]:cursor-pointer"
                            placement="bottomRight"
                            getPopupContainer={(trigger) => trigger.parentElement ?? document.body}
                            style={{ cursor: "pointer" }}
                            disabledDate={(current) => {
                                if (!current) return false;
                                if (minHistoryMonth && current.isBefore(minHistoryMonth, "month")) return true;
                                if (maxHistoryMonth && current.isAfter(maxHistoryMonth, "month")) return true;
                                return false;
                            }}
                        />
                        <p className="mt-1 text-xs text-slate-500">
                            Select from {formatMonthLabel(historyMinMonth)} to {formatMonthLabel(historyMaxMonth)} only.
                        </p>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-2 xl:items-stretch">
                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold text-slate-900">Token breakdown</p>
                                <p className="mt-1 text-xs text-slate-500">Prompt vs completion tokens</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Total</p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {historyLoading ? "..." : formatTokenCount(totalTokensUsed)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 h-[220px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Tooltip
                                        formatter={(value: unknown) => formatTokenCount(Number(value))}
                                        contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0" }}
                                    />
                                    <Legend />
                                    <Pie
                                        data={tokenBreakdownData.length ? tokenBreakdownData : [{ name: "No usage", value: 1, fill: "#e2e8f0" }]}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={3}
                                        stroke="#ffffff"
                                        strokeWidth={2}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold text-slate-900">Credit breakdown</p>
                                <p className="mt-1 text-xs text-slate-500">Monthly plan vs top-ups</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Total</p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {historyLoading ? "..." : formatAiCreditsDisplay(creditsConsumed)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 h-[220px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Tooltip
                                        formatter={(value: unknown) => formatAiCreditsDisplay(Number(value))}
                                        contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0" }}
                                    />
                                    <Legend />
                                    <Pie
                                        data={creditBreakdownData.length ? creditBreakdownData : [{ name: "No usage", value: 1, fill: "#e2e8f0" }]}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={3}
                                        stroke="#ffffff"
                                        strokeWidth={2}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 md:col-span-2 xl:col-span-2">
                        <p className="text-sm font-semibold text-slate-900">Daily totals</p>
                        <p className="mt-1 text-xs text-slate-500">How usage changes day-by-day in the selected month</p>

                        <div className="mt-4 h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trendData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="day" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                                    <YAxis
                                        yAxisId="tokens"
                                        tick={{ fontSize: 12 }}
                                        tickFormatter={(v) => formatCompactNumber(Number(v))}
                                    />
                                    <YAxis
                                        yAxisId="credits"
                                        orientation="right"
                                        tick={{ fontSize: 12 }}
                                        tickFormatter={(v) => formatCompactNumber(Number(v))}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0" }}
                                        formatter={(value: unknown, name: unknown) => {
                                            const numeric = Number(value);
                                            if (name === "credits") return [formatAiCreditsDisplay(numeric), "Credits"];
                                            return [formatTokenCount(numeric), String(name)];
                                        }}
                                    />
                                    <Legend />
                                    <Line
                                        yAxisId="tokens"
                                        type="monotone"
                                        dataKey="totalTokens"
                                        name="Total tokens"
                                        stroke="#0ea5e9"
                                        strokeWidth={2}
                                        dot={false}
                                    />
                                    <Line
                                        yAxisId="credits"
                                        type="monotone"
                                        dataKey="credits"
                                        name="Credits"
                                        stroke="#10b981"
                                        strokeWidth={2}
                                        dot={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="mt-4 h-[220px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={trendData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="day" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                                    <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => formatCompactNumber(Number(v))} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0" }}
                                        formatter={(value: unknown, name: unknown) => {
                                            const numeric = Number(value);
                                            if (name === "topups") return [formatAiCreditsDisplay(numeric), "Top-ups"];
                                            if (name === "credits") return [formatAiCreditsDisplay(numeric), "Credits"];
                                            return [formatTokenCount(numeric), String(name)];
                                        }}
                                    />
                                    <Legend />
                                    <Bar dataKey="promptTokens" name="Prompt tokens" stackId="tokens" fill="#0ea5e9" />
                                    <Bar dataKey="completionTokens" name="Completion tokens" stackId="tokens" fill="#6366f1" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
