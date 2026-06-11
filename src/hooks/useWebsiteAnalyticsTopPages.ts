"use client";

import { useCallback, useEffect, useState } from "react";

import type { WebsiteAnalyticsTopPagesResponse } from "@/components/super-admin/website-analytics/types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_API,
    WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    type WebsiteAnalyticsSiteId,
} from "@/components/super-admin/website-analytics/types";
import { authGet } from "@/utils/authClient";
import logger from "@/utils/logger";

const EMPTY: WebsiteAnalyticsTopPagesResponse = {
    pages: [],
    pagination: {
        page: 1,
        limit: WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
        total: 0,
        totalPages: 0,
    },
};

export function useWebsiteAnalyticsTopPages(
    site: WebsiteAnalyticsSiteId,
    page = 1,
    limit = WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE
) {
    const [data, setData] = useState<WebsiteAnalyticsTopPagesResponse | null>(null);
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
            const result = await authGet<WebsiteAnalyticsTopPagesResponse>(
                `${WEBSITE_ANALYTICS_API.topPages}?${params.toString()}`
            );
            if (result.error) {
                setError(result.error);
                setData(EMPTY);
                return;
            }
            setData(result.data || EMPTY);
        } catch (err) {
            logger.error("[website-analytics] Failed to load top pages", err);
            setError(err instanceof Error ? err.message : "Failed to load top pages");
            setData(EMPTY);
        } finally {
            setLoading(false);
        }
    }, [page, limit, site]);

    useEffect(() => {
        void load();
    }, [load]);

    return {
        pages: data?.pages ?? [],
        pagination: data?.pagination ?? EMPTY.pagination,
        loading,
        error,
        reload: load,
    };
}
