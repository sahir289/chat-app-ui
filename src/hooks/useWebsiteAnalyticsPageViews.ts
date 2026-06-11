"use client";

import { useCallback, useEffect, useState } from "react";

import type { WebsiteAnalyticsPageViewsResponse } from "@/components/super-admin/website-analytics/types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_API,
    WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    type WebsiteAnalyticsSiteId,
} from "@/components/super-admin/website-analytics/types";
import { authGet } from "@/utils/authClient";
import logger from "@/utils/logger";

const EMPTY: WebsiteAnalyticsPageViewsResponse = {
    pageViews: [],
    pagination: {
        page: 1,
        limit: WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
        total: 0,
        totalPages: 0,
    },
};

export type WebsiteAnalyticsPageViewsFilters = {
    visitorId?: string;
};

export function useWebsiteAnalyticsPageViews(
    site: WebsiteAnalyticsSiteId,
    page = 1,
    limit = WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    filters?: WebsiteAnalyticsPageViewsFilters
) {
    const [data, setData] = useState<WebsiteAnalyticsPageViewsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setData(null);
            const params = appendWebsiteAnalyticsSiteParam(
                new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                }),
                site
            );
            if (filters?.visitorId) {
                params.set("visitorId", filters.visitorId);
            }
            const result = await authGet<WebsiteAnalyticsPageViewsResponse>(
                `${WEBSITE_ANALYTICS_API.pageViews}?${params.toString()}`
            );
            if (result.error) {
                setError(result.error);
                setData(EMPTY);
                return;
            }
            setData(result.data || EMPTY);
        } catch (err) {
            logger.error("[website-analytics] Failed to load page views", err);
            setError(err instanceof Error ? err.message : "Failed to load page views");
            setData(EMPTY);
        } finally {
            setLoading(false);
        }
    }, [page, limit, filters?.visitorId, site]);

    useEffect(() => {
        void load();
    }, [load]);

    return {
        pageViews: data?.pageViews ?? [],
        pagination: data?.pagination ?? EMPTY.pagination,
        loading,
        error,
        reload: load,
    };
}
