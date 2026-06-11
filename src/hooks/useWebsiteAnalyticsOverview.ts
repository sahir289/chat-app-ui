"use client";

import { useCallback, useEffect, useState } from "react";

import type { WebsiteAnalyticsOverview } from "@/components/super-admin/website-analytics/types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_API,
    type WebsiteAnalyticsSiteId,
} from "@/components/super-admin/website-analytics/types";
import { authGet } from "@/utils/authClient";
import logger from "@/utils/logger";

export function useWebsiteAnalyticsOverview(site: WebsiteAnalyticsSiteId, excludeBots?: boolean) {
    const [data, setData] = useState<WebsiteAnalyticsOverview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setData(null);
            const params = appendWebsiteAnalyticsSiteParam(new URLSearchParams(), site);
            if (excludeBots) {
                params.set("excludeBots", "true");
            }
            const result = await authGet<WebsiteAnalyticsOverview>(
                `${WEBSITE_ANALYTICS_API.overview}?${params.toString()}`
            );
            if (result.error) {
                setError(result.error);
                setData(null);
                return;
            }
            setData(result.data);
        } catch (err) {
            logger.error("[website-analytics] Failed to load overview", err);
            setError(err instanceof Error ? err.message : "Failed to load overview");
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [excludeBots, site]);

    useEffect(() => {
        void load();
    }, [load]);

    return { data, loading, error, reload: load };
}
