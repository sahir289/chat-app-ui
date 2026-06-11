"use client";

import { BarChart3 } from "lucide-react";

import { SuperAdminPageHeader } from "@/components/super-admin/SuperAdminPageHeader";
import { WebsiteAnalyticsOverviewCards } from "@/components/super-admin/website-analytics/WebsiteAnalyticsOverviewCards";
import { WebsiteAnalyticsSiteSelect } from "@/components/super-admin/website-analytics/WebsiteAnalyticsSiteSelect";
import { useWebsiteAnalyticsSite } from "@/components/super-admin/website-analytics/WebsiteAnalyticsSiteContext";
import { getWebsiteAnalyticsSiteDescription } from "@/components/super-admin/website-analytics/types";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { useWebsiteAnalyticsOverview } from "@/hooks/useWebsiteAnalyticsOverview";

function OverviewSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={`total-${index}`} className="h-[7.5rem] rounded-2xl" />
                ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={`recent-${index}`} className="h-[7.5rem] rounded-2xl" />
                ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
                <Skeleton className="h-56 rounded-2xl" />
                <Skeleton className="h-56 rounded-2xl" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={`nav-${index}`} className="h-16 rounded-2xl" />
                ))}
            </div>
        </div>
    );
}

export default function WebsiteAnalyticsOverviewPage() {
    const { site } = useWebsiteAnalyticsSite();
    const { data, loading, error } = useWebsiteAnalyticsOverview(site);

    return (
        <div className="min-h-full bg-slate-50 py-6 text-slate-900">
            <SuperAdminPageHeader
                icon={BarChart3}
                title="Website Analytics"
                description={getWebsiteAnalyticsSiteDescription(site)}
                actions={<WebsiteAnalyticsSiteSelect />}
            />

            {loading ? <OverviewSkeleton /> : null}

            {!loading && error ? (
                <Card className="border-red-200 bg-red-50 !p-4 text-sm text-red-800">{error}</Card>
            ) : null}

            {!loading && !error && data ? (
                <WebsiteAnalyticsOverviewCards data={data} />
            ) : null}
        </div>
    );
}
