import { useEffect, useState } from "react";
import { ChatMessage } from "../types";
import { getMessagesStorageKey } from "../constants";

import { logger } from "@/utils/logger";
interface StoredMessagesData {
    messages: ChatMessage[];
    timestamp: number; // creation time (epoch ms) - set once
}

const EXPIRATION_TIME_MS = 30 * 24 * 60 * 60 * 1000; // 30 days — then clear cached transcript from localStorage

function isExpired(timestamp: number): boolean {
    return Date.now() - timestamp >= EXPIRATION_TIME_MS;
}

function safeParse(raw: string): unknown | null {
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function useLocalStorage(widgetKey?: string) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [mounted, setMounted] = useState(false);
    const storageKey = getMessagesStorageKey(widgetKey);

    useEffect(() => setMounted(true), []);

    // ✅ Load + expire check happens on widget load (mount)
    useEffect(() => {
        if (!mounted || typeof window === "undefined") return;

        const raw = localStorage.getItem(storageKey);
        if (!raw) return;

        const parsed = safeParse(raw);

        // Old format: messages[]  -> migrate
        if (Array.isArray(parsed)) {
            const migrated: StoredMessagesData = {
                messages: parsed,
                timestamp: Date.now(), // first creation time for migrated session
            };
            localStorage.setItem(storageKey, JSON.stringify(migrated));
            setMessages(parsed);
            return;
        }

        // New format: { messages, timestamp }
        if (
            parsed &&
            typeof parsed === "object" &&
            Array.isArray((parsed as any).messages)
        ) {
            const storedMessages = (parsed as any).messages as ChatMessage[];
            const ts = (parsed as any).timestamp;

            // Missing/invalid timestamp => treat as new session creation time (migration)
            if (typeof ts !== "number") {
                const migrated: StoredMessagesData = {
                    messages: storedMessages,
                    timestamp: Date.now(),
                };
                localStorage.setItem(storageKey, JSON.stringify(migrated));
                setMessages(storedMessages);
                return;
            }

            // Expired => clear
            if (isExpired(ts)) {
                localStorage.removeItem(storageKey);
                setMessages([]);
                return;
            }

            // Valid => load
            setMessages(storedMessages);
            return;
        }

        // Corrupt/unknown shape => clear
        localStorage.removeItem(storageKey);
        setMessages([]);
    }, [mounted, storageKey]);

    // ✅ Save messages; preserve original timestamp; never reset on updates
    useEffect(() => {
        if (!mounted || typeof window === "undefined") return;

        try {
            if (messages.length === 0) {
                localStorage.removeItem(storageKey);
                return;
            }

            const existingRaw = localStorage.getItem(storageKey);
            const existingParsed = existingRaw ? safeParse(existingRaw) : null;

            let timestamp = Date.now(); // default for brand-new session

            if (
                existingParsed &&
                typeof existingParsed === "object" &&
                !Array.isArray(existingParsed) &&
                typeof (existingParsed as any).timestamp === "number"
            ) {
                const existingTs = (existingParsed as any).timestamp as number;

                // Preserve timestamp only if it's not expired (otherwise new session)
                timestamp = isExpired(existingTs) ? Date.now() : existingTs;
            }

            const data: StoredMessagesData = { messages, timestamp };
            localStorage.setItem(storageKey, JSON.stringify(data));
        } catch (err) {
            logger.error("Error saving messages to localStorage", err);
        }
    }, [messages, mounted, storageKey]);

    const clearMessages = () => {
        setMessages([]);
        if (typeof window !== "undefined") {
            try {
                localStorage.removeItem(storageKey);
            } catch (err) {
                logger.error("Error removing messages from localStorage", err);
            }
        }
    };

    return { messages, setMessages, clearMessages };
}