import type { DashboardChatItem } from "../hooks/useDashboardChats";

type FilterStatus = "all" | "active" | "closed";

/**
 * Same notion of “active” as the inbox filter: open in DB or visitor currently connected
 * (status may still be CLOSED until reopen is persisted — e.g. after rating, visitor came back).
 */
export function isEffectivelyActiveChat(chat: {
  status: string;
  isOnline?: boolean | null;
}): boolean {
  const normalizedStatus = chat.status.toLowerCase();
  return normalizedStatus === "active" || normalizedStatus === "waiting" || chat.isOnline === true;
}

export function filterChats(
  chats: DashboardChatItem[],
  statusFilter: FilterStatus,
  dateFilter: string,
  searchQuery: string
): DashboardChatItem[] {
  let filtered = [...chats];

  // Status filter
  // A chat is considered "active" if:
  // 1. Status is "ACTIVE", OR
  // 2. Visitor is currently online (even if status is CLOSED - they may have given feedback but came back)
  if (statusFilter !== "all") {
    filtered = filtered.filter((chat) => {
      const isEffectivelyActive = isEffectivelyActiveChat(chat);
      return statusFilter === "active"
        ? isEffectivelyActive
        : !isEffectivelyActive; // For "closed" filter, show chats that are not effectively active
    });
  }

  // Date filter
  if (dateFilter) {
    const filterDate = new Date(dateFilter);
    filterDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(filterDate);
    nextDay.setDate(nextDay.getDate() + 1);

    filtered = filtered.filter((chat) => {
      const chatDate = new Date(chat.createdAt);
      return chatDate >= filterDate && chatDate < nextDay;
    });
  }

  // Search filter
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (chat) =>
        chat.sessionId.toLowerCase().includes(query) ||
        chat.visitorName?.toLowerCase().includes(query) ||
        chat.lastMessage?.text.toLowerCase().includes(query)
    );
  }

  // Sort by last message time or creation time (newest first)
  return filtered.sort((a, b) => {
    const timeA = new Date(a.lastMessage?.createdAt ?? a.createdAt).getTime();
    const timeB = new Date(b.lastMessage?.createdAt ?? b.createdAt).getTime();
    return timeB - timeA;
  });
}

