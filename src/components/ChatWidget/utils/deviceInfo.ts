import { DeviceInfo } from "../types";

/**
 * Detects device and browser information from user agent
 */
export function getDeviceInfo(): DeviceInfo {
    if (typeof window === "undefined") {
        return { device: null, browser: null };
    }

    const ua = navigator.userAgent;
    let device: string | null = null;
    let browser: string | null = null;

    // Detect device
    if (/Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
        if (/iPhone|iPad|iPod/i.test(ua)) {
            device = "iOS";
        } else if (/Android/i.test(ua)) {
            device = "Android";
        } else {
            device = "Mobile";
        }
    } else {
        device = "Desktop";
    }

    // Detect browser
    if (ua.includes("Edg")) {
        browser = "Edge";
    } else if (ua.includes("Chrome")) {
        browser = "Chrome";
    } else if (ua.includes("Firefox")) {
        browser = "Firefox";
    } else if (ua.includes("Safari")) {
        browser = "Safari";
    } else if (ua.includes("Opera") || ua.includes("OPR")) {
        browser = "Opera";
    } else {
        browser = "Unknown";
    }

    return { device, browser };
}

/**
 * Gets visitor information for API requests
 */
export function getVisitorInfo() {
    const { device, browser } = getDeviceInfo();
    return {
        url: typeof window !== "undefined" ? window.location.href : null,
        referrer: typeof document !== "undefined" ? document.referrer || null : null,
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : null,
        device,
        browser,
    };
}

