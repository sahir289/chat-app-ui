export const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL;

export const STORAGE_KEY = "mitravarta_chat_messages";

/**
 * Generates a scoped storage key for chat messages based on widgetKey
 * @param widgetKey - Optional widget key to scope the storage
 * @returns Scoped storage key string
 */
export function getMessagesStorageKey(widgetKey?: string): string {
    return widgetKey ? `mitravarta_chat_messages_${widgetKey}` : "mitravarta_chat_messages";
}

