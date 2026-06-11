"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import {
    parseWebsiteAnalyticsSite,
    WEBSITE_ANALYTICS_DEFAULT_SITE,
    WEBSITE_ANALYTICS_SITE_STORAGE_KEY,
    type WebsiteAnalyticsSiteId,
} from "./types";

type WebsiteAnalyticsSiteContextValue = {
    site: WebsiteAnalyticsSiteId;
    setSite: (site: WebsiteAnalyticsSiteId) => void;
};

const WebsiteAnalyticsSiteContext = createContext<WebsiteAnalyticsSiteContextValue | null>(null);

export function WebsiteAnalyticsSiteProvider({ children }: { children: ReactNode }) {
    const [site, setSiteState] = useState<WebsiteAnalyticsSiteId>(WEBSITE_ANALYTICS_DEFAULT_SITE);

    useEffect(() => {
        try {
            const stored = window.localStorage.getItem(WEBSITE_ANALYTICS_SITE_STORAGE_KEY);
            if (stored) {
                setSiteState(parseWebsiteAnalyticsSite(stored));
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    const setSite = useCallback((nextSite: WebsiteAnalyticsSiteId) => {
        setSiteState(nextSite);
        try {
            window.localStorage.setItem(WEBSITE_ANALYTICS_SITE_STORAGE_KEY, nextSite);
        } catch {
            // ignore storage errors
        }
    }, []);

    const value = useMemo(
        () => ({
            site,
            setSite,
        }),
        [site, setSite]
    );

    return (
        <WebsiteAnalyticsSiteContext.Provider value={value}>
            {children}
        </WebsiteAnalyticsSiteContext.Provider>
    );
}

export function useWebsiteAnalyticsSite() {
    const context = useContext(WebsiteAnalyticsSiteContext);
    if (!context) {
        throw new Error("useWebsiteAnalyticsSite must be used within WebsiteAnalyticsSiteProvider");
    }
    return context;
}
