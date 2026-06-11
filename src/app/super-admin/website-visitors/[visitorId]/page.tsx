"use client";

import { useParams, useSearchParams } from "next/navigation";
import { User } from "lucide-react";
import { Alert } from "antd";

import { SuperAdminPageHeader } from "@/components/super-admin/SuperAdminPageHeader";
import { useWebsiteAnalyticsSite } from "@/components/super-admin/website-analytics/WebsiteAnalyticsSiteContext";
import { WebsiteAnalyticsVisitorDetailView } from "@/components/super-admin/website-analytics/WebsiteAnalyticsVisitorDetailView";
import {
    parseWebsiteAnalyticsSite,
    getWebsiteAnalyticsSiteLabel,
    getWebsiteAnalyticsSiteDescription,
    WEBSITE_ANALYTICS_ROUTES,
} from "@/components/super-admin/website-analytics/types";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { useWebsiteAnalyticsVisitorDetail } from "@/hooks/useWebsiteAnalyticsVisitorDetail";

function VisitorDetailSkeleton() {
    return (
        <div className="flex flex-col gap-5">
            <Card className="!p-0 overflow-hidden">
                <Skeleton className="h-12 w-full rounded-none" />
                <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 9 }).map((_, index) => (
                        <Skeleton key={index} className="h-20 rounded-xl" />
                    ))}
                </div>
            </Card>
            <Card className="!p-0 overflow-hidden">
                <Skeleton className="h-12 w-full rounded-none" />
                <div className="space-y-3 p-5">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <Skeleton key={index} className="h-10 w-full" />
                    ))}
                </div>
            </Card>
        </div>
    );
}

export default function WebsiteVisitorDetailPage() {
    const { site } = useWebsiteAnalyticsSite();
    const params = useParams();
    const searchParams = useSearchParams();
    const visitorId = typeof params.visitorId === "string" ? params.visitorId : "";
    const requestedSite = parseWebsiteAnalyticsSite(searchParams.get("site"));
    const resolvedSite = searchParams.has("site") ? requestedSite : site;
    const { data, loading, error } = useWebsiteAnalyticsVisitorDetail(resolvedSite, visitorId);

    return (
        <div className="min-h-full bg-slate-50 py-6 text-slate-900">
            <Breadcrumb
                items={[
                    { label: "Website Analytics", href: WEBSITE_ANALYTICS_ROUTES.overview },
                    { label: "Visitors", href: WEBSITE_ANALYTICS_ROUTES.visitors },
                    { label: visitorId ? `${visitorId.slice(0, 12)}…` : "Detail" },
                ]}
            />

            <SuperAdminPageHeader
                icon={User}
                title="Visitor detail"
                description={getWebsiteAnalyticsSiteDescription(resolvedSite)}
                actions={
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                        Selected website: {getWebsiteAnalyticsSiteLabel(resolvedSite)}
                    </span>
                }
            />

            {loading ? <VisitorDetailSkeleton /> : null}

            {!loading && error ? (
                <Alert type="error" title={error} showIcon />
            ) : null}

            {!loading && !error && data ? <WebsiteAnalyticsVisitorDetailView data={data} /> : null}
        </div>
    );
}
