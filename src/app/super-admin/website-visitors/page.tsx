"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Alert } from "antd";

import { SuperAdminPageHeader } from "@/components/super-admin/SuperAdminPageHeader";
import { useWebsiteAnalyticsSite } from "@/components/super-admin/website-analytics/WebsiteAnalyticsSiteContext";
import { WebsiteAnalyticsVisitorsTable } from "@/components/super-admin/website-analytics/WebsiteAnalyticsVisitorsTable";
import {
    getWebsiteAnalyticsSiteLabel,
    getWebsiteAnalyticsSiteDescription,
    WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    WEBSITE_ANALYTICS_ROUTES,
} from "@/components/super-admin/website-analytics/types";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { useWebsiteAnalyticsVisitors } from "@/hooks/useWebsiteAnalyticsVisitors";

function VisitorsSkeleton() {
    return (
        <Card className="!p-0 overflow-hidden">
            <div className="space-y-3 p-4">
                {Array.from({ length: 10 }).map((_, index) => (
                    <Skeleton key={index} className="h-10 w-full" />
                ))}
            </div>
        </Card>
    );
}

export default function WebsiteVisitorsPage() {
    const { site } = useWebsiteAnalyticsSite();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE);
    const { visitors, pagination, loading, error } = useWebsiteAnalyticsVisitors(site, page, limit);

    useEffect(() => {
        setPage(1);
    }, [site]);

    const handlePaginationChange = (nextPage: number, nextLimit: number) => {
        if (nextLimit !== limit) {
            setLimit(nextLimit);
            setPage(1);
            return;
        }
        setPage(nextPage);
    };

    const initialLoading = loading && visitors.length === 0;
    const isEmpty = !loading && !error && visitors.length === 0;
    const showTable = !error && !initialLoading && !isEmpty;

    return (
        <div className="min-h-full bg-slate-50 py-6 text-slate-900">
            <Breadcrumb
                items={[
                    { label: "Website Analytics", href: WEBSITE_ANALYTICS_ROUTES.overview },
                    { label: "Visitors" },
                ]}
            />

            <SuperAdminPageHeader
                icon={Users}
                title="Website Visitors"
                description={getWebsiteAnalyticsSiteDescription(site)}
                count={pagination.total}
                actions={
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                        Selected website: {getWebsiteAnalyticsSiteLabel(site)}
                    </span>
                }
            />

            {initialLoading ? <VisitorsSkeleton /> : null}

            {error ? (
                <Alert type="error" title={error} showIcon className="mb-4" />
            ) : null}

            {!error && !initialLoading && isEmpty ? (
                <Card className="py-12 text-center text-sm text-slate-500">
                    No website visitors recorded yet.
                </Card>
            ) : null}

            {showTable ? (
                <Card className="!p-0 overflow-hidden">
                    <WebsiteAnalyticsVisitorsTable
                        loading={loading}
                        visitors={visitors}
                        pagination={pagination}
                        site={site}
                        onPaginationChange={handlePaginationChange}
                    />
                </Card>
            ) : null}
        </div>
    );
}
