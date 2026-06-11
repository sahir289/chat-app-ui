import { useEffect, useState, useCallback, useRef } from "react";
import { authGet } from "@/utils/authClient";
import type { DashboardMessage } from "../components/dashboard/ChatWindow";
import { mergeMessages } from "@/utils/messageMerge";
import {
  mapApiMessageToDashboardMessage,
  type CursorMessagesResponse,
} from "@/utils/mapDashboardMessage";
import { logger } from "@/utils/logger";

const DEFAULT_LIMIT = 50;

function mapMessagesResponse(messages: Record<string, unknown>[]): DashboardMessage[] {
  return messages
    .map((message) => mapApiMessageToDashboardMessage(message))
    .filter((message): message is DashboardMessage => message !== null);
}

export function useChatMessages(chatId: string | null) {
  const [messages, setMessages] = useState<DashboardMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    setMessages([]);
    setError(null);
    setNextCursor(null);
    setHasMore(false);
    setLimit(DEFAULT_LIMIT);
    loadingMoreRef.current = false;

    if (!chatId) {
      return;
    }

    let active = true;
    const loadMessages = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await authGet<CursorMessagesResponse>(
          `/api/chats/${chatId}/messages?limit=${DEFAULT_LIMIT}`
        );

        if (!active || result.error === "__ABORTED__" || result.error === "__NOT_MODIFIED__") {
          return;
        }

        if (result.error) {
          logger.log(`[useChatMessages] Error loading messages: ${result.error}`);
          if (
            result.error.includes("Session expired") ||
            result.error.includes("Invalid or expired token")
          ) {
            return;
          }
          if (active) {
            setError(result.error);
            setMessages([]);
          }
          return;
        }

        if (!result.data) {
          if (active) {
            setMessages([]);
          }
          return;
        }

        const mapped = mapMessagesResponse(result.data.messages ?? []);
        if (!active) return;

        setMessages((prev) => (prev.length === 0 ? mapped : mergeMessages(prev, mapped)));
        setNextCursor(result.data.nextCursor);
        setHasMore(result.data.hasMore);
        setLimit(result.data.limit ?? DEFAULT_LIMIT);
      } catch (err) {
        if (!active || (err as { name?: string }).name === "AbortError") {
          return;
        }
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadMessages();

    return () => {
      active = false;
    };
  }, [chatId]);

  const loadMoreMessages = useCallback(async () => {
    if (!chatId || loadingMoreRef.current || !hasMore || !nextCursor) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const result = await authGet<CursorMessagesResponse>(
        `/api/chats/${chatId}/messages?limit=${limit}&cursor=${encodeURIComponent(nextCursor)}`
      );

      if (result.error || !result.data) {
        logger.log(`[useChatMessages] Error loading older messages: ${result.error}`);
        return;
      }

      const olderMessages = mapMessagesResponse(result.data.messages ?? []);
      setMessages((prev) => mergeMessages(olderMessages, prev));
      setNextCursor(result.data.nextCursor);
      setHasMore(result.data.hasMore);
      setLimit(result.data.limit ?? limit);
    } catch (err) {
      logger.log("[useChatMessages] Failed to load older messages:", err);
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [chatId, hasMore, nextCursor, limit]);

  const addMessage = useCallback((message: DashboardMessage) => {
    setMessages((prev) => mergeMessages(prev, [message]));
  }, []);

  const updateMessage = useCallback((messageId: string, updates: Partial<DashboardMessage>) => {
    setMessages((prev) =>
      prev.map((message) => (message.id === messageId ? { ...message, ...updates } : message))
    );
  }, []);

  return {
    messages,
    loading,
    loadingMore,
    error,
    hasMore,
    nextCursor,
    loadMoreMessages,
    addMessage,
    updateMessage,
    setMessages,
  };
}
