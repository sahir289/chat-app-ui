import { useEffect, useState } from "react";
import { authGet } from "@/utils/authClient";
import { logger } from "@/utils/logger";

export type DashboardChatItem = {
  id: string;
  sessionId: string;
  visitorName?: string | null;
  visitorFullName?: string | null;
  status: string;
  createdAt: string;
  propertyId?: string;
  agentId?: string | null;
  effectiveAgentId?: string | null;
  assignmentSource?: "chat" | "property" | "none";
  agent?: { id: string; name: string | null; email: string } | null;
  effectiveAgent?: { id: string; name: string | null; email: string } | null;
  defaultAgent?: { id: string; name: string | null; email: string } | null;
  lead?: { id: string; fullName: string } | null;
  hasUnread?: boolean;
  unreadCount?: number;
  isOnline?: boolean;
  visitor?: { device?: string | null; browser?: string | null; country?: string | null; url?: string | null } | null;
  lastMessage: {
    id: string;
    text: string;
    senderType: "VISITOR" | "BOT" | "AGENT";
    createdAt: string;
  } | null;
};

export function useDashboardChats(propertyId: string | null, refreshTrigger?: number) {
  const [chats, setChats] = useState<DashboardChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertyId) {
      setChats([]);
      return;
    }

    let active = true;
    const loadChats = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<{ data?: DashboardChatItem[] } | DashboardChatItem[]>(
          `/api/chats/inbox?propertyId=${encodeURIComponent(propertyId)}`
        );

        // Ignore aborted requests and 304 Not Modified responses
        if (!active || result.error === "__ABORTED__" || result.error === "__NOT_MODIFIED__") {
          return;
        }

        if (result.error) {
          logger.error("[useDashboardChats] Error:", result.error);
          setError(result.error || "Failed to load chats");
          setChats([]);
          return;
        }
        if (!result.data) {
          logger.warn("[useDashboardChats] No data received for propertyId:", propertyId);
          setChats([]);
          return;
        }
        const chatsArray = Array.isArray(result.data) ? result.data : (result as any).data ?? [];
        logger.log(`[useDashboardChats] Loaded ${chatsArray.length} chats for property ${propertyId}`);
        // Ensure dates are strings (they should be after JSON serialization)
        const normalizedChats = chatsArray.map((chat: any) => ({
          ...chat,
          propertyId: chat.propertyId ?? undefined,
          agentId: chat.agentId ?? null,
          effectiveAgentId: chat.effectiveAgentId ?? chat.agentId ?? null,
          assignmentSource: chat.assignmentSource ?? "none",
          agent: chat.agent ?? null,
          effectiveAgent: chat.effectiveAgent ?? chat.agent ?? null,
          defaultAgent: chat.defaultAgent ?? null,
          visitorName: chat.visitorName ?? null,
          visitorFullName: chat.visitorFullName ?? chat.lead?.fullName ?? null,
          lead: chat.lead ?? null,
          hasUnread: !!chat.hasUnread,
          unreadCount: chat.unreadCount ?? 0,
          visitor: chat.visitor ?? null,
          createdAt: typeof chat.createdAt === 'string'
            ? chat.createdAt
            : chat.createdAt
              ? new Date(chat.createdAt).toISOString()
              : new Date().toISOString(),
          lastMessage: chat.lastMessage ? {
            ...chat.lastMessage,
            createdAt: typeof chat.lastMessage.createdAt === 'string'
              ? chat.lastMessage.createdAt
              : chat.lastMessage.createdAt
                ? new Date(chat.lastMessage.createdAt).toISOString()
                : new Date().toISOString(),
          } : null,
        }));
        if (active) {
          setChats(normalizedChats);
        }
      } catch (err) {
        if (!active) {
          return;
        }
        if ((err as any).name !== "AbortError") {
          // Error loading chats
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadChats();

    return () => {
      active = false;
    };
  }, [propertyId, refreshTrigger]);

  return {
    chats, loading, error, refresh: () => {
      // Trigger a refresh by updating refreshTrigger
      const controller = new AbortController();
      const loadChats = async () => {
        try {
          setLoading(true);
          setError(null);
          const result = await authGet<{ data?: DashboardChatItem[] } | DashboardChatItem[]>(
            `/api/chats/inbox?propertyId=${encodeURIComponent(propertyId!)}`,
            controller.signal
          );

          // Ignore aborted requests and 304 Not Modified responses
          if (result.error === "__ABORTED__" || result.error === "__NOT_MODIFIED__") {
            return;
          }

          if (result.error) {
            logger.error("[useDashboardChats] Error:", result.error);
            setError(result.error || "Failed to load chats");
            setChats([]);
            return;
          }
          if (!result.data) {
            logger.warn("[useDashboardChats] No data received for propertyId:", propertyId);
            setChats([]);
            return;
          }
          const chatsArray = Array.isArray(result.data) ? result.data : (result as any).data ?? [];
          const normalizedChats = chatsArray.map((chat: any) => ({
            ...chat,
            propertyId: chat.propertyId ?? undefined,
            agentId: chat.agentId ?? null,
            effectiveAgentId: chat.effectiveAgentId ?? chat.agentId ?? null,
            assignmentSource: chat.assignmentSource ?? "none",
            agent: chat.agent ?? null,
            effectiveAgent: chat.effectiveAgent ?? chat.agent ?? null,
            defaultAgent: chat.defaultAgent ?? null,
            visitorName: chat.visitorName ?? null,
            visitorFullName: chat.visitorFullName ?? chat.lead?.fullName ?? null,
            lead: chat.lead ?? null,
            hasUnread: !!chat.hasUnread,
            unreadCount: chat.unreadCount ?? 0,
            visitor: chat.visitor ?? null,
            createdAt: typeof chat.createdAt === 'string'
              ? chat.createdAt
              : chat.createdAt
                ? new Date(chat.createdAt).toISOString()
                : new Date().toISOString(),
            lastMessage: chat.lastMessage ? {
              ...chat.lastMessage,
              createdAt: typeof chat.lastMessage.createdAt === 'string'
                ? chat.lastMessage.createdAt
                : chat.lastMessage.createdAt
                  ? new Date(chat.lastMessage.createdAt).toISOString()
                  : new Date().toISOString(),
            } : null,
          }));
          setChats(normalizedChats);
        } catch (err) {
          if ((err as any).name !== "AbortError") {
            setError(err instanceof Error ? err.message : "Unknown error");
          }
        } finally {
          setLoading(false);
        }
      };
      void loadChats();
    }
  };
}

