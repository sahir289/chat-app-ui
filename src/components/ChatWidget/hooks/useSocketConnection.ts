import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { BACKEND_URL } from "../../chat/constants";
import { ChatMessage } from "../../chat/types";
import { ChatStatus, SocketEventData } from "../types";
import {
  SOCKET_RECONNECTION_DELAY,
  SOCKET_RECONNECTION_ATTEMPTS,
  SOCKET_TIMEOUT,
} from "../constants";
import { getVisitorInfo } from "../utils/deviceInfo";
import {
  mergeAttachments,
  findOptimisticVisitorMessage,
  isDuplicateMessage,
  deduplicateMessages,
  mergeServerMessages,
  sortMessagesByCreatedAt,
} from "../utils/messageHelpers";
import { logger } from "@/utils/logger";

type UseSocketConnectionProps = {
  isOpen: boolean;
  widgetKey?: string;
  sessionId: string | null;
  chatId: string | null;
  propertyId: string | null;
  setChatId: (id: string | null) => void;
  setPropertyId: (id: string | null) => void;
  setAgentAssigned: (assigned: boolean) => void;
  setAgentId: (id: string | null) => void;
  setAgentName: (name: string | null) => void;
  setAgentsAvailable: (available: boolean) => void;
  setChatStatus: (status: ChatStatus) => void;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  setShowRatingForm: (show: boolean) => void;
  setRatingSubmitted: (submitted: boolean) => void;
  setShowResolutionPrompt: (show: boolean) => void;
  setIsTyping: (typing: boolean) => void;
  setTypingSenderType: (type: "AGENT" | "VISITOR" | "BOT" | null) => void;
  checkRatingExists: (chatId: string, sessionId: string) => Promise<boolean>;
};

const getSenderName = (msg: any): string | null => {
  return (
    msg?.senderName ||
    msg?.agentName ||
    msg?.username ||
    msg?.agent?.name ||
    msg?.agent?.email ||
    null
  );
};

const appendAssignmentNotice = (
  messages: ChatMessage[],
  chatId: string,
  agentId: string | null
): ChatMessage[] => {
  const messagesWithoutQuickReplies = messages.map((message) => ({
    ...message,
    quickReplies: undefined,
  }));

  return [
    ...messagesWithoutQuickReplies,
    {
      id: `conv-divider-assignment-${chatId}-${agentId ?? "ai"}-${Date.now()}-${Math.random()}`,
      role: "bot",
      message: agentId
        ? "Chat assigned to human agent."
        : "Chat switched back to AI assistant.",
      createdAt: new Date().toISOString(),
    },
  ];
};

export function useSocketConnection({
  isOpen,
  widgetKey,
  sessionId,
  chatId,
  setChatId,
  setPropertyId,
  setAgentAssigned,
  setAgentId,
  setAgentName,
  setAgentsAvailable,
  setChatStatus,
  setMessages,
  setShowRatingForm,
  setRatingSubmitted,
  setShowResolutionPrompt,
  setIsTyping,
  setTypingSenderType,
  checkRatingExists,
}: UseSocketConnectionProps) {
  const socketRef = useRef<Socket | null>(null);
  const typingHandlerRef = useRef<((data: SocketEventData) => void) | null>(null);
  const currentChatIdRef = useRef<string | null>(chatId);
  const lastAssignmentNoticeRef = useRef<{ key: string; at: number } | null>(null);

  useEffect(() => {
    currentChatIdRef.current = chatId;
  }, [chatId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isOpen || !widgetKey || !sessionId) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // Connect to socket when widget opens
    const socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: SOCKET_RECONNECTION_DELAY,
      reconnectionAttempts: SOCKET_RECONNECTION_ATTEMPTS,
      timeout: SOCKET_TIMEOUT,
      forceNew: false,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      logger.log("[ChatWidget] Socket connected");

      const visitorInfo = getVisitorInfo();
      const currentChatId = currentChatIdRef.current;

      // CRITICAL: Visitors join with role="visitor" which ensures:
      // 1. They NEVER join propertyRoom (backend enforces this)
      // 2. They only join their own chat room or session room
      // 3. They only receive events for their own chat
      socket.emit("chat:join", {
        ...(currentChatId ? { chatId: currentChatId } : {}),
        widgetKey,
        sessionId,
        role: "visitor",
        ...visitorInfo,
      });
    });

    socket.on(
      "chat:joined",
      async (data: {
        chatId?: string;
        propertyId?: string;
        sessionId?: string;
        status?: ChatStatus;
        agentId?: string | null;
        agentName?: string | null;
        available?: boolean;
        verified?: boolean;
        messages?: ChatMessage[];
      }) => {
        if (data.propertyId) {
          setPropertyId(data.propertyId);
        }
        if (typeof data.available === "boolean") {
          setAgentsAvailable(data.available);
        }
        if (data.chatId) {
          setChatId(data.chatId);
        }
        if (data.status) {
          setChatStatus(data.status);
        }
        if ("agentId" in data) {
          setAgentAssigned(!!data.agentId);
          setAgentId(data.agentId ?? null);
          setAgentName(data.agentId ? data.agentName ?? null : null);
        }
        const bootstrapMessages = Array.isArray(data.messages) ? data.messages : null;
        const currentChatId = currentChatIdRef.current;
        if (bootstrapMessages && (!currentChatId || data.chatId === currentChatId)) {
          setMessages((prev) => mergeServerMessages(prev, bootstrapMessages));
        }

        if (data.chatId && sessionId && data.status === "WAITING") {
          try {
            const hasRating = await checkRatingExists(data.chatId, sessionId);
            if (hasRating) {
              setRatingSubmitted(true);
              setShowRatingForm(false);
            } else {
              setRatingSubmitted(false);
              setShowRatingForm(true);
            }
          } catch (err) {
            logger.error("[ChatWidget] Error checking rating on join:", err);
          }
        } else if (data.status && data.status !== "WAITING") {
          setRatingSubmitted(false);
          setShowRatingForm(false);
        }
      }
    );

    socket.on("chat:error", (data: { message?: string; code?: string }) => {
      logger.warn("[ChatWidget] Socket chat error:", data?.code || "UNKNOWN", data?.message || "Unknown error");
    });

    socket.on("agent:availability", (data: { propertyId: string; available: boolean }) => {
      setAgentsAvailable(data.available);
    });

    socket.on("chat:message", (msg: any) => {
      // CRITICAL: Defense in depth - filter messages by chatId to ensure visitor isolation
      // Visitors should NEVER receive messages from other chats because:
      // 1. Backend ensures visitors only join their own chat room (not propertyRoom)
      // 2. This filter provides additional protection in case of bugs
      // Only process messages that belong to the current chat (or if chatId is not set yet)
      const currentChatId = currentChatIdRef.current;
      if (currentChatId && msg.chatId && msg.chatId !== currentChatId) {
        logger.warn("[ChatWidget] Ignoring message from different chat:", msg.chatId, "current:", currentChatId);
        return; // Ignore messages from other chats
      }

      const message: ChatMessage = {
        id:
          msg.id ??
          `${msg.senderType.toLowerCase()}-${Date.now()}-${Math.random()}`,
        role:
          msg.senderType === "VISITOR"
            ? "visitor"
            : msg.senderType === "AGENT"
              ? "agent"
              : "bot",
        message: msg.text,
        senderName: getSenderName(msg),
        createdAt: msg.createdAt || new Date().toISOString(),
        editedAt: (msg as any).editedAt,
        attachments:
          (msg as any).attachments?.map((att: any) => ({
            id: att.id,
            fileName: att.fileName,
            fileType: att.fileType,
            fileSize: att.fileSize,
            fileUrl: att.fileUrl,
            thumbnailUrl: att.thumbnailUrl,
          })) || [],
        quickReplies: (msg as any).quickReplies || undefined,
        clientMessageId: (msg as any).clientMessageId || undefined,
        replyToClientMessageId: (msg as any).replyToClientMessageId || undefined,
        status: "sent" as const,
      };

      if (message.role === "bot" || message.role === "agent") {
        setIsTyping(false);
        setTypingSenderType(null);
      }
      if (message.role === "agent" && message.senderName) {
        setAgentName(message.senderName);
      }

      setMessages((prev) => {
        // Check if message already exists by ID
        const existingIndex = prev.findIndex((m) =>
          (message.clientMessageId && m.clientMessageId === message.clientMessageId) ||
          m.id === message.id
        );
        if (existingIndex !== -1) {
          const existing = prev[existingIndex];
          const updated = [...prev];
          updated[existingIndex] = {
            ...existing,
            id: message.id,
            attachments: mergeAttachments(
              existing.attachments || [],
              message.attachments || []
            ),
            message: message.message || existing.message,
            senderName: message.senderName || existing.senderName,
            quickReplies: message.quickReplies || existing.quickReplies,
            clientMessageId: message.clientMessageId || existing.clientMessageId,
            replyToClientMessageId: message.replyToClientMessageId || existing.replyToClientMessageId,
            status: "sent" as const,
          };
          return updated;
        }

        // For visitor messages: check if there's an optimistic message to update
        if (message.role === "visitor") {
          const optimisticIndex = findOptimisticVisitorMessage(
            prev,
            message.message
          );

          if (optimisticIndex !== -1) {
            const existing = prev[optimisticIndex];
            const messageText =
              message.message && message.message.trim()
                ? message.message
                : existing.message || "";

            // Update the optimistic message and remove any other optimistic messages with the same text
            const updated = prev
              .map((m, idx) =>
                idx === optimisticIndex
                  ? {
                    ...existing,
                    id: message.id,
                    clientMessageId: message.clientMessageId || existing.clientMessageId,
                    status: "sent" as const,
                    message: messageText,
                    attachments: mergeAttachments(
                      existing.attachments || [],
                      message.attachments || []
                    ),
                  }
                  : m
              )
              .filter(
                (m, idx) =>
                  idx === optimisticIndex ||
                  !(
                    m.role === "visitor" &&
                    m.message === messageText &&
                    m.id.startsWith("user-")
                  )
              );
            return updated;
          }
        }

        // For bot/agent messages, check for duplicates
        if (isDuplicateMessage(prev, message)) {
          return prev;
        }

        // Final check: ensure no duplicate IDs before adding
        const hasDuplicateId = prev.some((m) => m.id === message.id);
        if (hasDuplicateId) {
          return deduplicateMessages(prev);
        }

        return sortMessagesByCreatedAt(deduplicateMessages([...prev, message]));
      });
    });

    socket.on("agent_message", (msg: any) => {
      // CRITICAL: Defense in depth - filter messages by chatId to ensure visitor isolation
      // Visitors should NEVER receive messages from other chats
      const currentChatId = currentChatIdRef.current;
      if (currentChatId && msg.chatId && msg.chatId !== currentChatId) {
        logger.warn("[ChatWidget] Ignoring agent message from different chat:", msg.chatId, "current:", currentChatId);
        return; // Ignore messages from other chats
      }

      const message: ChatMessage = {
        id: msg.id ?? `agent-${Date.now()}-${Math.random()}`,
        role: "agent",
        message: msg.text,
        senderName: getSenderName(msg),
        createdAt: msg.createdAt || new Date().toISOString(),
        editedAt: (msg as any).editedAt,
        attachments:
          (msg as any).attachments?.map((att: any) => ({
            id: att.id,
            fileName: att.fileName,
            fileType: att.fileType,
            fileSize: att.fileSize,
            fileUrl: att.fileUrl,
            thumbnailUrl: att.thumbnailUrl,
          })) || [],
        clientMessageId: (msg as any).clientMessageId || undefined,
        replyToClientMessageId: (msg as any).replyToClientMessageId || undefined,
        status: "sent" as const,
      };

      if (message.senderName) {
        setAgentName(message.senderName);
      }

      setMessages((prev) => {
        const existingIndex = prev.findIndex((m) =>
          (message.clientMessageId && m.clientMessageId === message.clientMessageId) ||
          m.id === message.id
        );
        if (existingIndex !== -1) {
          const existing = prev[existingIndex];
          const updated = [...prev];
          updated[existingIndex] = {
            ...existing,
            id: message.id,
            attachments: mergeAttachments(
              existing.attachments || [],
              message.attachments || []
            ),
            message: message.message || existing.message,
            senderName: message.senderName || existing.senderName,
            clientMessageId: message.clientMessageId || existing.clientMessageId,
            replyToClientMessageId: message.replyToClientMessageId || existing.replyToClientMessageId,
            status: "sent" as const,
          };
          return updated;
        }
        return sortMessagesByCreatedAt(deduplicateMessages([...prev, message]));
      });
    });

    socket.on("chat_assigned", (data: { chatId: string; agentId: string | null; agentName?: string | null }) => {
      const currentChatId = currentChatIdRef.current;
      if (data.chatId && !currentChatId) {
        setChatId(data.chatId);
      }
      if (data.chatId === currentChatId || (data.chatId && !currentChatId)) {
        setAgentAssigned(!!data.agentId);
        setAgentId(data.agentId);
        setAgentName(data.agentId ? data.agentName ?? null : null);
        const noticeKey = `${data.chatId}:${data.agentId ?? "ai"}`;
        const now = Date.now();
        const recentlyHandled =
          lastAssignmentNoticeRef.current?.key === noticeKey &&
          now - lastAssignmentNoticeRef.current.at < 1000;
        lastAssignmentNoticeRef.current = { key: noticeKey, at: now };
        if (recentlyHandled) return;

        setMessages((prev) =>
          appendAssignmentNotice(prev, data.chatId, data.agentId)
        );
      }
    });

    socket.on("chat:assigned", (data: { chatId: string; agentId: string | null; agentName?: string | null }) => {
      const currentChatId = currentChatIdRef.current;
      if (data.chatId && !currentChatId) {
        setChatId(data.chatId);
      }
      if (data.chatId === currentChatId || (data.chatId && !currentChatId)) {
        setAgentAssigned(!!data.agentId);
        setAgentId(data.agentId);
        setAgentName(data.agentId ? data.agentName ?? null : null);
        const noticeKey = `${data.chatId}:${data.agentId ?? "ai"}`;
        const now = Date.now();
        const recentlyHandled =
          lastAssignmentNoticeRef.current?.key === noticeKey &&
          now - lastAssignmentNoticeRef.current.at < 1000;
        lastAssignmentNoticeRef.current = { key: noticeKey, at: now };
        if (recentlyHandled) return;

        setMessages((prev) =>
          appendAssignmentNotice(prev, data.chatId, data.agentId)
        );
      }
    });

    const handleChatClosed = async (data: { chatId: string }) => {
      const currentChatId = currentChatIdRef.current;
      if (data.chatId === currentChatId || (data.chatId && !currentChatId)) {
        setChatStatus("CLOSED");
        setShowResolutionPrompt(false);

        if (data.chatId && sessionId) {
          try {
            const hasRating = await checkRatingExists(data.chatId, sessionId);
            if (hasRating) {
              setRatingSubmitted(true);
              setShowRatingForm(false);
            } else {
              setShowRatingForm(true);
            }
          } catch (err) {
            logger.error("[ChatWidget] Error checking existing rating:", err);
            setShowRatingForm(true);
          }
        } else {
          setShowRatingForm(true);
        }
      }
    };

    socket.on("chat:closed", handleChatClosed);
    socket.on("CHAT_CLOSED", handleChatClosed);

    socket.on("chat:reopened", (data: { chatId: string }) => {
      const currentChatId = currentChatIdRef.current;
      if (data.chatId === currentChatId || (data.chatId && !currentChatId)) {
        setChatStatus("ACTIVE");
      }
    });

    socket.on("connect_error", (err) => {
      const errorMessage = err.message || String(err);
      const isExpectedError =
        errorMessage.includes("xhr poll error") ||
        errorMessage.includes("websocket error") ||
        errorMessage.includes("ECONNREFUSED") ||
        errorMessage.includes("timeout");

      if (!isExpectedError) {
        logger.warn("[ChatWidget] Connection error:", errorMessage);
      }
      if (typeof (err as any).preventDefault === "function") {
        (err as any).preventDefault();
      }
    });

    socket.on("disconnect", (reason) => {
      logger.log("[ChatWidget] Socket disconnected:", reason);
      if (reason === "io server disconnect") {
        socket.connect();
      }
    });

    // Listen for typing events
    const typingHandler = (data: SocketEventData) => {
      if (data.chatId === currentChatIdRef.current && data.socketId !== socket.id) {
        setIsTyping(data.isTyping || false);
        if (data.isTyping && data.senderType) {
          // Handle BOT, AGENT, or VISITOR sender types
          if (data.senderType === "BOT" || data.senderType === "AGENT" || data.senderType === "VISITOR") {
            setTypingSenderType(data.senderType as "AGENT" | "VISITOR" | "BOT");
          } else {
            setTypingSenderType(null);
          }
        } else {
          setTypingSenderType(null);
        }
      }
    };
    typingHandlerRef.current = typingHandler;
    socket.on("chat:typing", typingHandler);

    // Handle message edited event
    socket.on("message:edited", (data: { id: string; chatId: string; text: string; editedAt?: string }) => {
      const currentChatId = currentChatIdRef.current;
      if (data.chatId === currentChatId || (data.chatId && !currentChatId)) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === data.id
              ? {
                ...m,
                message: data.text,
                displayText: undefined,
                editedAt: data.editedAt,
              }
              : m
          )
        );
      }
    });

    return () => {
      if (typingHandlerRef.current) {
        socket.off("chat:typing", typingHandlerRef.current);
        typingHandlerRef.current = null;
      }
      socket.off("chat:error");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [
    isOpen,
    widgetKey,
    sessionId,
    setChatId,
    setPropertyId,
    setAgentAssigned,
    setAgentId,
    setAgentName,
    setAgentsAvailable,
    setChatStatus,
    setMessages,
    setShowRatingForm,
    setRatingSubmitted,
    setShowResolutionPrompt,
    setIsTyping,
    setTypingSenderType,
    checkRatingExists,
  ]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket?.connected || !chatId || !widgetKey || !sessionId) return;

    socket.emit("chat:join", {
      chatId,
      widgetKey,
      sessionId,
      role: "visitor",
      ...getVisitorInfo(),
    });
  }, [chatId, widgetKey, sessionId]);

  return { socketRef: socketRef as React.MutableRefObject<Socket | null> };
}

