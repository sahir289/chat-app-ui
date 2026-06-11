import { normalizeAnalyticsPath } from "./normalize-path";

export const VISITOR_STORAGE_KEY = "__mv_vid";
export const SESSION_STORAGE_KEY = "__mv_sid";
export const UTM_STORAGE_KEY = "__mv_utm";
export const REFERRER_STORAGE_KEY = "__mv_ref";

const DEFAULT_SITE_ID = "mitra-varta";

export type StoredUtmParams = {
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
};

function createKey(): string {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
        const random = (Math.random() * 16) | 0;
        const value = char === "x" ? random : (random & 0x3) | 0x8;
        return value.toString(16);
    });
}

export function getOrCreateVisitorKey(): string {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) {
        return existing;
    }

    const visitorKey = createKey();
    localStorage.setItem(VISITOR_STORAGE_KEY, visitorKey);
    return visitorKey;
}

export function getOrCreateSessionKey(): string {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) {
        return existing;
    }

    const sessionKey = createKey();
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionKey);
    return sessionKey;
}

export function rotateSessionKey(): string {
    const sessionKey = createKey();
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionKey);
    return sessionKey;
}

export function rotateVisitorAndSessionKeys(): { visitorKey: string; sessionKey: string } {
    const visitorKey = createKey();
    const sessionKey = createKey();
    localStorage.setItem(VISITOR_STORAGE_KEY, visitorKey);
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionKey);
    return { visitorKey, sessionKey };
}

function trimParam(value: string | null): string | undefined {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
}

export function parseUtmFromSearch(search: string): StoredUtmParams {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);

    const utm: StoredUtmParams = {
        utmSource: trimParam(params.get("utm_source")),
        utmMedium: trimParam(params.get("utm_medium")),
        utmCampaign: trimParam(params.get("utm_campaign")),
        utmTerm: trimParam(params.get("utm_term")),
        utmContent: trimParam(params.get("utm_content")),
    };

    return Object.fromEntries(
        Object.entries(utm).filter(([, value]) => value !== undefined)
    ) as StoredUtmParams;
}

function hasUtmParams(utm: StoredUtmParams): boolean {
    return Object.keys(utm).length > 0;
}

function loadStoredUtm(): StoredUtmParams {
    try {
        const raw = localStorage.getItem(UTM_STORAGE_KEY);
        if (!raw) {
            return {};
        }

        const parsed = JSON.parse(raw) as StoredUtmParams;
        return typeof parsed === "object" && parsed !== null ? parsed : {};
    } catch {
        return {};
    }
}

function persistUtm(utm: StoredUtmParams): StoredUtmParams {
    if (!hasUtmParams(utm)) {
        return loadStoredUtm();
    }

    localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
    return utm;
}

function resolveUtmParams(search?: string): StoredUtmParams {
    const fromUrl = search ? parseUtmFromSearch(search) : {};
    if (hasUtmParams(fromUrl)) {
        return persistUtm(fromUrl);
    }

    return loadStoredUtm();
}

function getOrPersistReferrer(): string {
    const current = document.referrer.trim();
    if (current) {
        localStorage.setItem(REFERRER_STORAGE_KEY, current);
        return current;
    }

    return localStorage.getItem(REFERRER_STORAGE_KEY)?.trim() ?? "";
}

export function resolveWebsiteAnalyticsSiteId(): string {
    const fromEnv = process.env.NEXT_PUBLIC_WEBSITE_ANALYTICS_SITE_ID?.trim();
    return fromEnv || DEFAULT_SITE_ID;
}

export type PageViewPayload = {
    siteId: string;
    visitorKey: string;
    sessionKey: string;
    path: string;
    title: string;
    referrer: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
};

export function buildPageViewPayload(pathname: string, search?: string): PageViewPayload {
    const utm = resolveUtmParams(search);

    return {
        siteId: resolveWebsiteAnalyticsSiteId(),
        visitorKey: getOrCreateVisitorKey(),
        sessionKey: getOrCreateSessionKey(),
        path: normalizeAnalyticsPath(pathname),
        title: document.title,
        referrer: getOrPersistReferrer(),
        ...utm,
    };
}

export function resolveTrackEndpoint(): string | null {
    const backendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
    if (backendUrl) {
        return `${backendUrl}/api/analytics/track`;
    }

    if (process.env.NODE_ENV === "production") {
        return null;
    }

    return "/api/analytics/track";
}

async function postTrackPayload(payload: PageViewPayload): Promise<Response> {
    const endpoint = resolveTrackEndpoint();
    if (!endpoint) {
        throw new Error(
            "NEXT_PUBLIC_BACKEND_URL is required for website analytics in production"
        );
    }

    return fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        keepalive: true,
    });
}

export async function sendPageView(pathname: string, search?: string): Promise<void> {
    let payload = buildPageViewPayload(pathname, search);
    let response = await postTrackPayload(payload);

    if (response.status === 409) {
        rotateSessionKey();
        payload = buildPageViewPayload(pathname, search);
        response = await postTrackPayload(payload);
    }
    console.log(response, "++")

    // if (!response.ok) {
    //     const body = await response.text().catch(() => "");
    //     throw new Error(
    //         `Analytics track failed (${response.status})${body ? `: ${body.slice(0, 200)}` : ""}`
    //     );
    // }
}
