export const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL;

export const STORAGE_KEY = "queriesresolve_chat_messages";

/**
 * Generates a scoped storage key for chat messages based on widgetKey
 * @param widgetKey - Optional widget key to scope the storage
 * @returns Scoped storage key string
 */
export function getMessagesStorageKey(widgetKey?: string): string {
    return widgetKey ? `queriesresolve_chat_messages_${widgetKey}` : "queriesresolve_chat_messages";
}

