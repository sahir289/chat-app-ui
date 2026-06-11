export type WebsiteAnalyticsDeviceType =
    | "DESKTOP"
    | "MOBILE"
    | "TABLET"
    | "BOT"
    | "UNKNOWN";

export type WebsiteAnalyticsVisitorSortField =
    | "lastSeenAt"
    | "firstSeenAt"
    | "pageViewCount"
    | "visitCount"
    | "createdAt";

export interface WebsiteAnalyticsPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface WebsiteAnalyticsVisitor {
    id: string;
    visitorKey: string;
    country: string | null;
    region: string | null;
    city: string | null;
    timezone: string | null;
    deviceType: WebsiteAnalyticsDeviceType;
    browser: string | null;
    os: string | null;
    userAgent: string | null;
    firstPage: string | null;
    landingPage: string | null;
    referrer: string | null;
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
    utmTerm: string | null;
    utmContent: string | null;
    visitCount: number;
    pageViewCount: number;
    isBot: boolean;
    firstSeenAt: string;
    lastSeenAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface WebsiteAnalyticsSession {
    id: string;
    sessionKey: string;
    visitorId: string;
    startedAt: string;
    lastSeenAt: string;
    isBot: boolean;
    deviceType: WebsiteAnalyticsDeviceType;
    userAgent: string | null;
}

export interface WebsiteAnalyticsPageView {
    id: string;
    visitorId: string;
    sessionId: string;
    path: string;
    title: string | null;
    referrer: string | null;
    userAgent: string | null;
    viewedAt: string;
}

export interface WebsiteAnalyticsIpHistory {
    id: string;
    visitorId: string;
    maskedIp: string;
    userAgent: string | null;
    country: string | null;
    city: string | null;
    seenCount: number;
    firstSeenAt: string;
    lastSeenAt: string;
    hasEncryptedIp: boolean;
}

export interface WebsiteAnalyticsOverview {
    totals: {
        visitors: number;
        sessions: number;
        pageViews: number;
        botVisitors: number;
    };
    recent: {
        visitorsLast24h: number;
        visitorsLast7d: number;
        sessionsLast24h: number;
        pageViewsLast24h: number;
    };
    topCountries: Array<{ country: string; count: number }>;
    deviceBreakdown: Array<{ deviceType: string; count: number }>;
    excludeBots: boolean;
}

export interface WebsiteAnalyticsTopPage {
    path: string;
    views: number;
}

export interface WebsiteAnalyticsVisitorsResponse {
    visitors: WebsiteAnalyticsVisitor[];
    pagination: WebsiteAnalyticsPagination;
}

export interface WebsiteAnalyticsVisitorDetailResponse {
    visitor: WebsiteAnalyticsVisitor;
    ipHistory: WebsiteAnalyticsIpHistory[];
    recentSessions: WebsiteAnalyticsSession[];
    recentPageViews: WebsiteAnalyticsPageView[];
}

export interface WebsiteAnalyticsTopPagesResponse {
    pages: WebsiteAnalyticsTopPage[];
    pagination: WebsiteAnalyticsPagination;
}

export interface WebsiteAnalyticsPageViewsResponse {
    pageViews: WebsiteAnalyticsPageView[];
    pagination: WebsiteAnalyticsPagination;
}

export interface WebsiteAnalyticsDecryptIpResponse {
    ipHistoryId: string;
    visitorId: string;
    maskedIp: string;
    rawIp: string;
    decryptedAt: string;
}

export const WEBSITE_ANALYTICS_SITES = {
    // serviots: {
    //     id: "serviots",
    //     label: "Serviots Website",
    //     description: "Serviots marketing site traffic and engagement",
    // },
    QueriesResolve: {
        id: "queries-resolve",
        label: "QueriesResolve Website",
        description: "QueriesResolve marketing site traffic and engagement",
    },
} as const;

export type WebsiteAnalyticsSiteId =
    (typeof WEBSITE_ANALYTICS_SITES)[keyof typeof WEBSITE_ANALYTICS_SITES]["id"];

export const WEBSITE_ANALYTICS_SITE_OPTIONS = [
    WEBSITE_ANALYTICS_SITES.QueriesResolve,
] as const;

export const WEBSITE_ANALYTICS_DEFAULT_SITE: WebsiteAnalyticsSiteId =
    WEBSITE_ANALYTICS_SITES.QueriesResolve.id;

export const WEBSITE_ANALYTICS_SITE_STORAGE_KEY = "website_analytics_selected_site";

export function parseWebsiteAnalyticsSite(value: unknown): WebsiteAnalyticsSiteId {
    if (value === WEBSITE_ANALYTICS_SITES.QueriesResolve.id) {
        return WEBSITE_ANALYTICS_SITES.QueriesResolve.id;
    }
    return WEBSITE_ANALYTICS_DEFAULT_SITE;
}

export function getWebsiteAnalyticsSiteDescription(site: WebsiteAnalyticsSiteId): string {
    return (
        WEBSITE_ANALYTICS_SITE_OPTIONS.find((option) => option.id === site)?.description ??
        WEBSITE_ANALYTICS_SITES.QueriesResolve.description
    );
}

export function getWebsiteAnalyticsSiteLabel(site: WebsiteAnalyticsSiteId): string {
    return (
        WEBSITE_ANALYTICS_SITE_OPTIONS.find((option) => option.id === site)?.label ??
        WEBSITE_ANALYTICS_SITES.QueriesResolve.label
    );
}

export function appendWebsiteAnalyticsSiteParam(
    params: URLSearchParams,
    site: WebsiteAnalyticsSiteId
): URLSearchParams {
    params.set("site", site);
    return params;
}

export const WEBSITE_ANALYTICS_ROUTES = {
    overview: "/platform-prime/website-analytics",
    visitors: "/platform-prime/website-visitors",
    visitorDetail: (visitorId: string) => `/platform-prime/website-visitors/${visitorId}`,
    topPages: "/platform-prime/website-analytics/top-pages",
    pageViews: "/platform-prime/website-analytics/page-views",
} as const;

export const WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE = 10;

export const WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS = ["10", "20", "50", "100", "150"] as const;

export const WEBSITE_ANALYTICS_API = {
    overview: "/api/super-admin/website-analytics/overview",
    visitors: "/api/super-admin/website-analytics/visitors",
    visitorDetail: (visitorId: string) =>
        `/api/super-admin/website-analytics/visitors/${encodeURIComponent(visitorId)}`,
    topPages: "/api/super-admin/website-analytics/top-pages",
    pageViews: "/api/super-admin/website-analytics/page-views",
    decryptIp: (ipHistoryId: string, site: WebsiteAnalyticsSiteId) =>
        `/api/super-admin/website-analytics/decrypt-ip?ipHistoryId=${encodeURIComponent(ipHistoryId)}&site=${encodeURIComponent(site)}`,
} as const;
