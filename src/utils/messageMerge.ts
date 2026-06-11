import type { DashboardMessage } from "../components/dashboard/ChatWindow";

/**
 * Safely merges new messages into existing messages array
 * - Prevents duplicates by message ID
 * - Sorts by createdAt timestamp
 * - Handles string/number chatId mismatches
 */
export function mergeMessages(
  existing: DashboardMessage[],
  newMessages: DashboardMessage[]
): DashboardMessage[] {
  // Create a map of existing messages by ID for fast lookup
  const existingMap = new Map<string, DashboardMessage>();
  existing.forEach((msg) => {
    existingMap.set(msg.id, msg);
  });

  // Merge new messages, updating existing ones if they already exist
  newMessages.forEach((newMsg) => {
    const existingMsg = existingMap.get(newMsg.id);
    if (existingMsg) {
      // Update existing message (especially for attachments)
      existingMap.set(newMsg.id, {
        ...existingMsg,
        // Merge attachments - use new ones if available and non-empty, otherwise keep existing
        attachments:
          newMsg.attachments && newMsg.attachments.length > 0
            ? newMsg.attachments
            : existingMsg.attachments || [],
        // Update other fields if they changed
        text: newMsg.text || existingMsg.text,
        time: newMsg.time || existingMsg.time,
        editedAt: newMsg.editedAt || existingMsg.editedAt,
      });
    } else {
      // Add new message
      existingMap.set(newMsg.id, newMsg);
    }
  });

  // Convert map back to array and sort by createdAt
  const merged = Array.from(existingMap.values());
  merged.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeA - timeB;
  });

  return merged;
}

/**
 * Normalizes chatId to string for consistent comparison
 */
export function normalizeChatId(chatId: string | number | null | undefined): string | null {
  if (chatId === null || chatId === undefined) return null;
  return String(chatId);
}

/**
 * Compares two chatIds safely, handling string/number mismatches
 */
export function chatIdsMatch(
  chatId1: string | number | null | undefined,
  chatId2: string | number | null | undefined
): boolean {
  const normalized1 = normalizeChatId(chatId1);
  const normalized2 = normalizeChatId(chatId2);
  if (normalized1 === null || normalized2 === null) return false;
  return normalized1 === normalized2;
}

