import { STORAGE_KEYS } from "../constants";
import { logger } from "@/utils/logger";

function createWidgetSessionId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return `sess_${crypto.randomUUID()}`;
    }
    const bytes = new Uint8Array(16);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        crypto.getRandomValues(bytes);
    } else {
        for (let i = 0; i < bytes.length; i += 1) {
            bytes[i] = Math.floor(Math.random() * 256);
        }
    }
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `sess_${hex}`;
}

/**
 * Gets session ID from localStorage or creates a new one
 */
export function getOrCreateSessionId(widgetKey?: string): string | null {
    if (typeof window === "undefined") return null;

    const key = STORAGE_KEYS.SESSION(widgetKey);
    try {
        const existing = window.localStorage.getItem(key);
        if (existing) {
            return existing;
        }

        const id = createWidgetSessionId();
        window.localStorage.setItem(key, id);
        return id;
    } catch (err) {
        logger.error("[ChatWidget] Error accessing localStorage:", err);
        return null;
    }
}

/** Replaces the stored session id so the next conversation is a new chat row on the dashboard. */
export function regenerateSessionId(widgetKey?: string): string | null {
    if (typeof window === "undefined") return null;
    const key = STORAGE_KEYS.SESSION(widgetKey);
    try {
        const id = createWidgetSessionId();
        window.localStorage.setItem(key, id);
        return id;
    } catch (err) {
        logger.error("[ChatWidget] Error regenerating session id:", err);
        return null;
    }
}

/**
 * Checks if lead has been submitted for this session
 */
export function isLeadSubmitted(widgetKey?: string, sessionId?: string | null): boolean {
    if (typeof window === "undefined" || !sessionId) return false;

    try {
        const key = STORAGE_KEYS.SESSION(widgetKey);
        const leadSubmittedKey = STORAGE_KEYS.LEAD_SUBMITTED(key);
        const submitted = window.localStorage.getItem(leadSubmittedKey);
        return submitted === "true";
    } catch (err) {
        logger.error("[ChatWidget] Error checking lead submission:", err);
        return false;
    }
}

/**
 * Persists lead submission status in localStorage
 */
export function persistLeadSubmitted(widgetKey?: string, sessionId?: string | null): void {
    if (typeof window === "undefined" || !sessionId) return;

    try {
        const key = STORAGE_KEYS.SESSION(widgetKey);
        const leadSubmittedKey = STORAGE_KEYS.LEAD_SUBMITTED(key);
        window.localStorage.setItem(leadSubmittedKey, "true");
    } catch (err) {
        logger.error("[ChatWidget] Error persisting lead submission:", err);
    }
}

