"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

import { isPublicMarketingPath } from "@/lib/routes/is-public-marketing-path";
import { sendPageView } from "@/lib/analytics/visitor-tracking";
import logger from "@/utils/logger";

function VisitorTrackerInner() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const lastTrackedPath = useRef<string | null>(null);

    useEffect(() => {
        if (!isPublicMarketingPath(pathname)) {
            return;
        }

        const query = searchParams.toString();
        const trackKey = query ? `${pathname}?${query}` : pathname;

        if (lastTrackedPath.current === trackKey) {
            return;
        }

        lastTrackedPath.current = trackKey;

        sendPageView(pathname, query || undefined).catch((error) => {
            logger.error("[VisitorTracker] Failed to track page view", error);
        });
    }, [pathname, searchParams]);

    return null;
}

export function VisitorTracker() {
    return (
        <Suspense fallback={null}>
            <VisitorTrackerInner />
        </Suspense>
    );
}
