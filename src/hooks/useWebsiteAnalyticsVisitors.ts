"use client";

import { useCallback, useEffect, useState } from "react";

import type { WebsiteAnalyticsVisitorsResponse } from "@/components/super-admin/website-analytics/types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_API,
    WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    type WebsiteAnalyticsSiteId,
} from "@/components/super-admin/website-analytics/types";
import { authGet } from "@/utils/authClient";
import logger from "@/utils/logger";

const EMPTY_RESPONSE: WebsiteAnalyticsVisitorsResponse = {
    visitors: [],
    pagination: {
        page: 1,
        limit: WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
        total: 0,
        totalPages: 0,
    },
};

export function useWebsiteAnalyticsVisitors(
    site: WebsiteAnalyticsSiteId,
    page = 1,
    limit = WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE
) {
    const [data, setData] = useState<WebsiteAnalyticsVisitorsResponse | null>(null);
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
            const result = await authGet<WebsiteAnalyticsVisitorsResponse>(
                `${WEBSITE_ANALYTICS_API.visitors}?${params.toString()}`
            );
            if (result.error) {
                setError(result.error);
                setData(EMPTY_RESPONSE);
                return;
            }
            setData(result.data || EMPTY_RESPONSE);
        } catch (err) {
            logger.error("[website-analytics] Failed to load visitors", err);
            setError(err instanceof Error ? err.message : "Failed to load visitors");
            setData(EMPTY_RESPONSE);
        } finally {
            setLoading(false);
        }
    }, [page, limit, site]);

    useEffect(() => {
        void load();
    }, [load]);

    return {
        visitors: data?.visitors ?? [],
        pagination: data?.pagination ?? EMPTY_RESPONSE.pagination,
        loading,
        error,
        reload: load,
    };
}
