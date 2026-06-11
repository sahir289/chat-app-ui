import { ChatMessage } from "../../chat/types";

/**
 * Merges attachments by ID, avoiding duplicates
 */
export function mergeAttachments(
    existing: any[],
    incoming: any[]
): any[] {
    if (!incoming || incoming.length === 0) return existing || [];
    if (!existing || existing.length === 0) return incoming;

    // Create a map of existing attachments by ID
    const existingMap = new Map(existing.map((att) => [att.id, att]));

    // Add incoming attachments, keeping existing ones if they have the same ID
    incoming.forEach((att) => {
        if (att.id && !existingMap.has(att.id)) {
            existingMap.set(att.id, att);
        }
    });

    return Array.from(existingMap.values());
}

/**
 * Checks if a message already exists in the messages array
 */
export function messageExists(messages: ChatMessage[], messageId: string): boolean {
    return messages.some((m) => m.id === messageId);
}

/**
 * Finds optimistic visitor message by text or returns the most recent one
 */
export function findOptimisticVisitorMessage(
    messages: ChatMessage[],
    messageText?: string
): number {
    // First try to match by message text if available
    if (messageText?.trim()) {
        const index = messages.findIndex(
            (m) =>
                m.role === "visitor" &&
                m.message === messageText &&
                m.id.startsWith("user-") // Optimistic messages have this prefix
        );
        if (index !== -1) return index;
    }

    // If no match by text, find the most recent optimistic visitor message
    for (let i = messages.length - 1; i >= 0; i--) {
        const message = messages.at(i);
        if (message?.role === "visitor" && message.id.startsWith("user-")) {
            return i;
        }
    }

    return -1;
}

/**
 * Creates an optimistic visitor message
 */
export function createOptimisticMessage(
    messageText: string,
    files?: File[],
    displayText?: string,
    clientMessageId?: string
): ChatMessage {
    // If only files are being sent (no text), show a placeholder
    const optimisticText =
        messageText || (files?.length ? "📎 File attachment" : "") || "";

    const normalizedDisplayText = displayText?.trim();

    // Always use displayText if provided and different from messageText
    // This ensures quick reply button labels are shown on visitor side
    return {
        id: clientMessageId || `user-${Date.now()}-${Math.random()}`,
        role: "visitor",
        message: optimisticText,
        clientMessageId,
        status: "pending",
        displayText:
            normalizedDisplayText && normalizedDisplayText !== optimisticText
                ? normalizedDisplayText
                : undefined,
        createdAt: new Date().toISOString(),
    };
}

/**
 * Checks if a bot/agent message is a duplicate of the last message
 */
export function isDuplicateMessage(
    messages: ChatMessage[],
    newMessage: ChatMessage
): boolean {
    if (newMessage.role !== "bot" && newMessage.role !== "agent") {
        return false;
    }

    const lastMessage = messages.at(-1);
    return (
        lastMessage?.role === newMessage.role &&
        lastMessage.message === newMessage.message
    );
}

/**
 * Removes duplicate messages by ID, keeping the first occurrence of each unique ID
 */
export function deduplicateMessages(messages: ChatMessage[]): ChatMessage[] {
    const seen = new Set<string>();
    const seenClientIds = new Set<string>();
    return messages.filter((m) => {
        if (m.clientMessageId) {
            const key = `${m.role}:${m.clientMessageId}`;
            if (seenClientIds.has(key)) {
                return false;
            }
            seenClientIds.add(key);
        }
        if (seen.has(m.id)) {
            return false;
        }
        seen.add(m.id);
        return true;
    });
}

function getMessageTime(message: ChatMessage): number | null {
    const time = message.createdAt ? Date.parse(message.createdAt) : Number.NaN;
    return Number.isNaN(time) ? null : time;
}

export function sortMessagesByCreatedAt(messages: ChatMessage[]): ChatMessage[] {
    const parentIndexByClientId = new Map<string, number>();
    messages.forEach((message, index) => {
        if (message.clientMessageId && message.role === "visitor") {
            parentIndexByClientId.set(message.clientMessageId, index);
        }
    });

    return messages
        .map((message, index) => ({ message, index }))
        .sort((a, b) => {
        const aParentIndex = a.message.replyToClientMessageId
            ? parentIndexByClientId.get(a.message.replyToClientMessageId)
            : undefined;
        const bParentIndex = b.message.replyToClientMessageId
            ? parentIndexByClientId.get(b.message.replyToClientMessageId)
            : undefined;

        if (aParentIndex !== undefined || bParentIndex !== undefined) {
            const aOrder = aParentIndex !== undefined ? aParentIndex + 0.5 : a.index;
            const bOrder = bParentIndex !== undefined ? bParentIndex + 0.5 : b.index;
            if (aOrder !== bOrder) return aOrder - bOrder;
        }

        const aTime = getMessageTime(a.message);
        const bTime = getMessageTime(b.message);

        if (aTime === null || bTime === null) {
            return a.index - b.index;
        }

        const diff = aTime - bTime;
        if (diff !== 0) return diff;
        return a.index - b.index;
    })
        .map(({ message }) => message);
}

export function mergeServerMessages(
    currentMessages: ChatMessage[],
    serverMessages: ChatMessage[]
): ChatMessage[] {
    const merged = [...currentMessages];

    for (const serverMessage of serverMessages) {
        const existingIndex = merged.findIndex((message) =>
            (serverMessage.clientMessageId && message.clientMessageId === serverMessage.clientMessageId) ||
            message.id === serverMessage.id
        );
        if (existingIndex !== -1) {
            merged[existingIndex] = {
                ...merged[existingIndex],
                ...serverMessage,
                attachments: serverMessage.attachments || merged[existingIndex].attachments,
                quickReplies: serverMessage.quickReplies || merged[existingIndex].quickReplies,
                status: "sent",
            };
            continue;
        }

        if (serverMessage.role === "visitor") {
            const optimisticIndex = findOptimisticVisitorMessage(merged, serverMessage.message);
            if (optimisticIndex !== -1) {
                merged[optimisticIndex] = {
                    ...merged[optimisticIndex],
                    ...serverMessage,
                    displayText: merged[optimisticIndex].displayText,
                    status: "sent",
                };
                continue;
            }
        }

        if (!isDuplicateMessage(merged, serverMessage)) {
            merged.push(serverMessage);
        }
    }

    return sortMessagesByCreatedAt(deduplicateMessages(merged));
}

