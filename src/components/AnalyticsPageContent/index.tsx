"use client";

import { logger } from "@/utils/logger";
import { useEffect, useState } from "react";
import { useProperty } from "@/contexts/PropertyContext";
import { authGet } from "@/utils/authClient";
import { EmptyState } from "@/components/shared/EmptyState";
import type { AnalyticsData } from "./types";
import StarRating from "./StarRating";
import { KpiCard } from "./KpiCard";
import RatingDistributionBar from "./RatingDistributionBar";
import AgentPerformanceItem from "./AgentPerformanceItem";
import { Select } from "antd";

type DateRangeKey = "thisWeek" | "lastWeek" | "thisMonth";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function formatYmd(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function getRangeLabel(key: DateRangeKey) {
  if (key === "thisWeek") return "This week";
  if (key === "lastWeek") return "Last week";
  return "This month";
}

function getRange(key: DateRangeKey) {
  const now = new Date();
  const today = startOfDay(now);
  const day = today.getDay();
  const mondayOffset = (day + 6) % 7;
  const mondayThisWeek = new Date(today);
  mondayThisWeek.setDate(today.getDate() - mondayOffset);

  if (key === "thisWeek") {
    const start = mondayThisWeek;
    const end = new Date(today);
    end.setDate(today.getDate() + 1);
    return { start, end };
  }

  if (key === "lastWeek") {
    const start = new Date(mondayThisWeek);
    start.setDate(mondayThisWeek.getDate() - 7);
    const end = new Date(mondayThisWeek);
    return { start, end };
  }

  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today);
  end.setDate(today.getDate() + 1);
  return { start, end };
}

export default function AnalyticsPageContent() {
  const { selectedPropertyId } = useProperty();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rangeKey, setRangeKey] = useState<DateRangeKey>("thisWeek");

  useEffect(() => {
    if (!selectedPropertyId) {
      setAnalytics(null);
      return;
    }

    const loadAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);

        const currentRange = getRange(rangeKey);
        const currentQs = new URLSearchParams({
          propertyId: selectedPropertyId,
          startDate: currentRange.start.toISOString(),
          endDate: currentRange.end.toISOString(),
        });

        const currentRes = await authGet<AnalyticsData>(
          `/api/analytics/overview?${currentQs.toString()}`
        );

        if (currentRes.error) throw new Error(currentRes.error);

        setAnalytics(currentRes.data);
      } catch (err) {
        logger.error("[analytics] Failed to load analytics", err);
        setError(err instanceof Error ? err.message : "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    void loadAnalytics();
  }, [selectedPropertyId, rangeKey]);

  return (
    <main className="mb-8 h-full min-h-0 bg-linear-to-br from-slate-50 via-white to-indigo-50/40 px-4 py-2 pb-10 text-slate-900 sm:px-6 sm:pb-14">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mt-1 text-xs text-slate-500">
            {getRangeLabel(rangeKey)}:{" "}
            {(() => {
              const { start, end } = getRange(rangeKey);
              const endMinusOne = new Date(end);
              endMinusOne.setDate(endMinusOne.getDate() - 1);
              return `${formatYmd(start)} to ${formatYmd(endMinusOne)}`;
            })()}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Range</label>
          <Select
            value={rangeKey}
            onChange={(value) => setRangeKey(value as DateRangeKey)}
            options={[
              { value: "thisWeek", label: "This week" },
              { value: "lastWeek", label: "Last week" },
              { value: "thisMonth", label: "This month" },
            ]}
            className="w-40"
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3">
          <p className="text-sm font-medium text-rose-800">Error: {error}</p>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-[360px] animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-2" />
            <div className="h-[360px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        </div>
      ) : !analytics ? (
        <EmptyState title="No analytics data" message="Select a property to view analytics." />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              label="Chats started"
              value={analytics.totalChatsToday}
              helper="New conversations"
            />
            <KpiCard
              label="Active chats"
              value={analytics.activeChats}
              helper="Open or waiting"
            />
            <KpiCard
              label="Closed chats"
              value={analytics.closedChats}
              helper="Ended conversations"
            />
          </div>

          {(() => {
            const ratingDist = analytics.ratingDistribution;
            const ratingTotal =
              (ratingDist?.POOR ?? 0) +
              (ratingDist?.FAIR ?? 0) +
              (ratingDist?.GOOD ?? 0) +
              (ratingDist?.VERY_GOOD ?? 0) +
              (ratingDist?.EXCELLENT ?? 0);

            const ratingRows = ratingDist
              ? [
                  { key: "EXCELLENT" as const, label: "Excellent", count: ratingDist.EXCELLENT },
                  { key: "VERY_GOOD" as const, label: "Very good", count: ratingDist.VERY_GOOD },
                  { key: "GOOD" as const, label: "Good", count: ratingDist.GOOD },
                  { key: "FAIR" as const, label: "Fair", count: ratingDist.FAIR },
                  { key: "POOR" as const, label: "Poor", count: ratingDist.POOR },
                ]
              : [];

            return (
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">Response quality</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {analytics.totalRatings ? `${analytics.totalRatings} ratings` : "No ratings yet"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-900">
                        {analytics.averageRating ? analytics.averageRating.toFixed(1) : "-"}
                      </div>
                      {analytics.averageRating !== undefined && analytics.averageRating !== null ? (
                        <div className="mt-1 flex justify-end">
                          <StarRating rating={analytics.averageRating} />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {ratingDist && ratingTotal > 0 ? (
                    <div className="mt-4 rounded-2xl border border-slate-200/70 bg-white p-4 pb-6 shadow-sm">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-sm font-semibold text-slate-900">Rating distribution</div>
                        <div className="text-xs font-semibold text-slate-500">{ratingTotal} total</div>
                      </div>
                      <div className="mt-4 space-y-3">
                        {ratingRows.map((r) => (
                          <RatingDistributionBar
                            key={r.key}
                            rating={r.key}
                            count={r.count}
                            total={ratingTotal}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 text-xs text-slate-500">
                      Collect feedback to unlock rating charts.
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-slate-900">Summary</div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total chats</div>
                      <div className="mt-2 flex items-baseline justify-between">
                        <div className="text-2xl font-bold text-slate-900">{analytics.totalChats}</div>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">All conversations in this period</div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Avg response time</div>
                      <div className="mt-2 flex items-baseline justify-between">
                        <div className="text-2xl font-bold text-slate-900">
                          {analytics.avgResponseTime ? `${analytics.avgResponseTime}s` : "-"}
                        </div>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">Lower is better</div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Conversion</div>
                      <div className="mt-2 flex items-baseline justify-between">
                        <div className="text-2xl font-bold text-slate-900">{analytics.conversionRate}%</div>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">Based on {analytics.totalChats} conversations</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900">Agent Performance Leaderboard</div>
                <div className="mt-1 text-xs text-slate-500">
                  Ranked by chats handled in the selected period
                </div>
              </div>
            </div>

            {analytics.agentPerformance && analytics.agentPerformance.length > 0 ? (
              <div className="mt-4 grid gap-3 xl:grid-cols-2">
                {analytics.agentPerformance.map((agent) => (
                  <AgentPerformanceItem key={agent.agent.id} agent={agent} />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                No assigned-agent activity was recorded in this date range yet.
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
