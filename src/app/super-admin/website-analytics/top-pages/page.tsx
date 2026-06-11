"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { Alert } from "antd";

import { SuperAdminPageHeader } from "@/components/super-admin/SuperAdminPageHeader";
import { useWebsiteAnalyticsSite } from "@/components/super-admin/website-analytics/WebsiteAnalyticsSiteContext";
import { WebsiteAnalyticsTopPagesTable } from "@/components/super-admin/website-analytics/WebsiteAnalyticsTopPagesTable";
import {
    getWebsiteAnalyticsSiteLabel,
    getWebsiteAnalyticsSiteDescription,
    WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    WEBSITE_ANALYTICS_ROUTES,
} from "@/components/super-admin/website-analytics/types";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { useWebsiteAnalyticsTopPages } from "@/hooks/useWebsiteAnalyticsTopPages";

function TopPagesSkeleton() {
    return (
        <Card className="!p-0 overflow-hidden">
            <div className="space-y-0 border-b border-slate-100 px-4 py-3">
                <Skeleton className="h-4 w-24" />
            </div>
            <div className="space-y-3 p-4">
                {Array.from({ length: 10 }).map((_, index) => (
                    <Skeleton key={index} className="h-10 w-full" />
                ))}
            </div>
        </Card>
    );
}

export default function WebsiteAnalyticsTopPagesPage() {
    const { site } = useWebsiteAnalyticsSite();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE);
    const { pages, pagination, loading, error } = useWebsiteAnalyticsTopPages(site, page, limit);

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

    const initialLoading = loading && pages.length === 0;
    const isEmpty = !loading && !error && pages.length === 0;

    return (
        <div className="min-h-full bg-slate-50 py-6 text-slate-900">
            <Breadcrumb
                items={[
                    { label: "Website Analytics", href: WEBSITE_ANALYTICS_ROUTES.overview },
                    { label: "Top pages" },
                ]}
            />

            <SuperAdminPageHeader
                icon={FileText}
                title="Top pages"
                description={getWebsiteAnalyticsSiteDescription(site)}
                count={pagination.total}
                actions={
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                        Selected website: {getWebsiteAnalyticsSiteLabel(site)}
                    </span>
                }
            />

            {initialLoading ? <TopPagesSkeleton /> : null}

            {error ? (
                <Alert type="error" title={error} showIcon className="mb-4" />
            ) : null}

            {!error && !initialLoading && isEmpty ? (
                <Card className="py-12 text-center text-sm text-slate-500">
                    No page view data yet.
                </Card>
            ) : null}

            {!error && !isEmpty && !initialLoading ? (
                <Card className="!p-0 overflow-hidden">
                    <WebsiteAnalyticsTopPagesTable
                        loading={loading}
                        pages={pages}
                        pagination={pagination}
                        onPaginationChange={handlePaginationChange}
                    />
                </Card>
            ) : null}
        </div>
    );
}
