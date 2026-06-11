"use client";

import { useCallback, useEffect, useState } from "react";

import type { WebsiteAnalyticsVisitorDetailResponse } from "@/components/super-admin/website-analytics/types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_API,
    type WebsiteAnalyticsSiteId,
} from "@/components/super-admin/website-analytics/types";
import { authGet } from "@/utils/authClient";
import logger from "@/utils/logger";

export function useWebsiteAnalyticsVisitorDetail(
    site: WebsiteAnalyticsSiteId,
    visitorId: string
) {
    const [data, setData] = useState<WebsiteAnalyticsVisitorDetailResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setData(null);
            const params = appendWebsiteAnalyticsSiteParam(new URLSearchParams(), site);
            const result = await authGet<WebsiteAnalyticsVisitorDetailResponse>(
                `${WEBSITE_ANALYTICS_API.visitorDetail(visitorId)}?${params.toString()}`
            );
            if (result.error) {
                setError(result.error);
                setData(null);
                return;
            }
            setData(result.data);
        } catch (err) {
            logger.error("[website-analytics] Failed to load visitor detail", err);
            setError(err instanceof Error ? err.message : "Failed to load visitor detail");
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [site, visitorId]);

    useEffect(() => {
        void load();
    }, [load]);

    return { data, loading, error, reload: load };
}
