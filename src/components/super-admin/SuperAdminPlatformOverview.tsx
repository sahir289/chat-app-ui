"use client";

import { logger } from "@/utils/logger";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { authGet } from "@/utils/authClient";
import type { Dayjs } from "dayjs";
import {
  Building2,
  Clock,
  Users,
  UserCheck,
  UserCog,
  User,
} from "lucide-react";
import type { PlatformStats } from "./types";
import { PlatformStatCard } from "./PlatformStatCard";
import { PlatformOverviewHeader } from "./PlatformOverviewHeader";
import { PlatformOverviewSkeleton } from "./PlatformOverviewSkeleton";

const EMPTY_STATS: PlatformStats = {
  totalCompanies: 0,
  totalUsers: 0,
  activeUsers: 0,
  proUsers: 0,
  freeTrialUsers: 0,
  totalLeads: 0,
};

export function SuperAdminPlatformOverview() {
  const router = useRouter();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (dateRange[0]) {
          params.append("startDate", dateRange[0].format("YYYY-MM-DD"));
        }
        if (dateRange[1]) {
          params.append("endDate", dateRange[1].format("YYYY-MM-DD"));
        }
        const endpoint = params.toString()
          ? `/api/super-admin/stats?${params.toString()}`
          : "/api/super-admin/stats";
        const result = await authGet<PlatformStats>(endpoint);
        if (result.error) {
          logger.error("Failed to load platform stats:", result.error);
          setStats(EMPTY_STATS);
          return;
        }
        setStats(result.data ?? EMPTY_STATS);
      } catch (err) {
        logger.error("Unexpected error loading platform stats:", err);
        setStats(EMPTY_STATS);
      } finally {
        setLoading(false);
      }
    };

    void loadStats();
  }, [dateRange]);

  const statCards = useMemo(
    () => [
      {
        title: "Total Companies",
        value: stats?.totalCompanies ?? 0,
        icon: <Building2 className="h-6 w-6" />,
        onClick: () => router.push("/platform-prime/companies"),
      },
      {
        title: "Total Users",
        value: stats?.totalUsers ?? 0,
        icon: <Users className="h-6 w-6" />,
      },
      {
        title: "Active Users",
        value: stats?.activeUsers ?? 0,
        icon: <UserCheck className="h-6 w-6" />,
      },
      {
        title: "Pro Users",
        value: stats?.proUsers ?? 0,
        icon: <UserCog className="h-6 w-6" />,
        onClick: () => router.push("/platform-prime/users?isPro=true&role=ADMIN"),
      },
      {
        title: "Free/Trial Users",
        value: stats?.freeTrialUsers ?? 0,
        icon: <Clock className="h-6 w-6" />,
        onClick: () => router.push("/platform-prime/users?isPro=false&role=ADMIN"),
      },
      {
        title: "Total Leads",
        value: stats?.totalLeads ?? 0,
        icon: <User className="h-6 w-6" />,
      },
    ],
    [stats, router],
  );

  if (loading) {
    return <PlatformOverviewSkeleton />;
  }

  return (
    <div className="min-h-full bg-slate-50 py-8">
      <PlatformOverviewHeader
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onClearDateFilter={() => setDateRange([null, null])}
      />

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {statCards.map((card, index) => (
          <PlatformStatCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
            onClick={card.onClick}
            delay={index * 0.1}
          />
        ))}
      </div>
    </div>
  );
}
