import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { logger } from "@/utils/logger";
import {
  acquireDashboardSocket,
  releaseDashboardSocket,
  subscribeDashboardSocketAuth,
} from "./dashboardSocketManager";

interface UseDashboardSocketOptions {
  chatId?: string | null;
  propertyId?: string | null;
  onMessage?: (message: {
    id: string;
    chatId: string;
    senderType: "VISITOR" | "BOT" | "AGENT";
    text: string;
    createdAt: string;
    attachments?: Array<{
      id: string;
      fileName: string;
      fileType: string;
      fileSize: number;
      fileUrl: string;
      thumbnailUrl?: string | null;
    }>;
  }) => void;
  onTyping?: (data: { chatId: string; isTyping: boolean; socketId: string; senderType?: string }) => void;
  onChatUpdated?: (data: { chatId: string }) => void;
  onChatNew?: (data: { chatId: string }) => void;
  onChatClosed?: (data: { chatId: string }) => void;
  onChatReopened?: (data: { chatId: string }) => void;
  onVisitorStatus?: (data: { chatId: string; status: "online" | "offline" }) => void;
  onChatAssigned?: (data: { chatId: string; agentId: string | null }) => void;
  onAgentMessage?: (message: {
    id: string;
    chatId: string;
    senderType: "AGENT";
    text: string;
    createdAt: string;
    agentId?: string | null;
  }) => void;
  onVisitorMessage?: (message: {
    id: string;
    chatId: string;
    senderType: "VISITOR";
    text: string;
    createdAt: string;
    sessionId?: string;
  }) => void;
  onMessageEdited?: (data: { id: string; chatId: string; text: string; editedAt: string }) => void;
}

export function useDashboardSocket(options: UseDashboardSocketOptions) {
  const { chatId, propertyId, onMessage, onTyping, onChatUpdated, onChatNew, onChatClosed, onChatReopened, onVisitorStatus, onChatAssigned, onAgentMessage, onVisitorMessage, onMessageEdited } = options;
  const [socketAuthBlocked, setSocketAuthBlocked] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const typingHandlerRef = useRef<((data: { chatId: string; isTyping: boolean; socketId: string; senderType?: string }) => void) | null>(null);
  const callbacksRef = useRef({
    onMessage,
    onTyping,
    onChatUpdated,
    onChatNew,
    onChatClosed,
    onChatReopened,
    onVisitorStatus,
    onChatAssigned,
    onAgentMessage,
    onVisitorMessage,
    onMessageEdited,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const socket = acquireDashboardSocket();
    if (!socket) return;

    socketRef.current = socket;
    return () => {
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      releaseDashboardSocket();
    };
  }, []);

  useEffect(() => {
    return subscribeDashboardSocketAuth((p) => {
      setSocketAuthBlocked(p.authenticated === false);
    });
  }, []);

  // Update callbacks ref when they change (but don't trigger effect re-run)
  useEffect(() => {
    callbacksRef.current = {
      onMessage,
      onTyping,
      onChatUpdated,
      onChatNew,
      onChatClosed,
      onChatReopened,
      onVisitorStatus,
      onChatAssigned,
      onAgentMessage,
      onVisitorMessage,
      onMessageEdited,
    };
  }, [onMessage, onTyping, onChatUpdated, onChatNew, onChatClosed, onChatReopened, onVisitorStatus, onChatAssigned, onAgentMessage, onVisitorMessage, onMessageEdited]);

  // Track previous chatId to detect when we leave a chat
  const previousChatIdRef = useRef<string | null>(null);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    // Create stable wrapper functions that use the latest callbacks from ref
    const messageHandler = (msg: any) => {
      callbacksRef.current.onMessage?.(msg);
    };
    const visitorMessageHandler = (msg: any) => {
      callbacksRef.current.onVisitorMessage?.(msg);
    };
    const agentMessageHandler = (msg: any) => {
      callbacksRef.current.onAgentMessage?.(msg);
    };
    const typingHandler = (data: { chatId: string; isTyping: boolean; socketId: string; senderType?: string }) => {
      // Only show typing indicator if it's not from our own socket AND it's from a visitor
      if (data.socketId !== socket.id && data.senderType === "VISITOR") {
        callbacksRef.current.onTyping?.(data);
      }
    };
    const chatUpdatedHandler = (data: any) => {
      callbacksRef.current.onChatUpdated?.(data);
    };
    const chatNewHandler = (data: any) => {
      callbacksRef.current.onChatNew?.(data);
    };
    const chatClosedHandler = (data: any) => {
      callbacksRef.current.onChatClosed?.(data);
    };
    const chatReopenedHandler = (data: any) => {
      callbacksRef.current.onChatReopened?.(data);
    };
    const visitorStatusHandler = (data: any) => {
      callbacksRef.current.onVisitorStatus?.(data);
    };
    const chatAssignedHandler = (data: any) => {
      callbacksRef.current.onChatAssigned?.(data);
    };
    const messageEditedHandler = (data: any) => {
      callbacksRef.current.onMessageEdited?.(data);
    };

    // Store typing handler ref for cleanup
    typingHandlerRef.current = typingHandler;

    // Register event listeners
    socket.on("chat:message", messageHandler);
    socket.on("visitor_message", visitorMessageHandler);
    socket.on("agent_message", agentMessageHandler);
    socket.on("chat:typing", typingHandler);
    socket.on("chat:updated", chatUpdatedHandler);
    socket.on("chat:new", chatNewHandler);
    socket.on("chat:closed", chatClosedHandler);
    socket.on("chat:reopened", chatReopenedHandler);
    socket.on("visitor:status", visitorStatusHandler);
    socket.on("chat_assigned", chatAssignedHandler);
    socket.on("chat:assigned", chatAssignedHandler); // Backward compatibility
    socket.on("message:edited", messageEditedHandler);

    // Helper function to leave a chat room
    const leaveChat = (chatIdToLeave: string) => {
      if (!socket.connected || !chatIdToLeave) {
        return;
      }
      logger.log("[dashboard-socket] Leaving chat room:", chatIdToLeave);
      socket.emit("chat:leave", { chatId: String(chatIdToLeave) });
    };

    // Helper function to join rooms - ensures socket is connected first
    const joinRooms = () => {
      if (!socket.connected) {
        return;
      }

      // Leave previous chat room if chatId changed or became null
      const prevChatId = previousChatIdRef.current;
      if (prevChatId && prevChatId !== chatId) {
        leaveChat(prevChatId);
      }

      // Join property room for dashboard view (to receive all messages for the property)
      // This also resets room context when leaving a specific chat (chatId becomes null)
      if (propertyId) {
        logger.log("[dashboard-socket] Joining property room:", propertyId);
        socket.emit("chat:join", { role: "dashboard", propertyId: String(propertyId) });
      }

      // Also join specific chat room if viewing a specific chat
      if (chatId) {
        logger.log("[dashboard-socket] Joining chat room:", chatId);
        socket.emit("chat:join", { role: "agent", chatId: String(chatId) });
      }

      // Update previous chatId
      previousChatIdRef.current = chatId || null;
    };

    // Join rooms when socket connects (if not already connected)
    const onConnect = () => {
      joinRooms();
    };
    socket.on("connect", onConnect);

    // If already connected, join rooms immediately
    if (socket.connected) {
      joinRooms();
    }

    return () => {
      // Leave chat room when component unmounts or chatId changes
      const currentChatId = previousChatIdRef.current;
      if (currentChatId && socket.connected) {
        leaveChat(currentChatId);
      }

      // Unregister all event listeners using the stable handler references
      socket.off("chat:message", messageHandler);
      socket.off("visitor_message", visitorMessageHandler);
      socket.off("agent_message", agentMessageHandler);
      socket.off("chat:typing", typingHandler);
      socket.off("chat:updated", chatUpdatedHandler);
      socket.off("chat:new", chatNewHandler);
      socket.off("chat:closed", chatClosedHandler);
      socket.off("chat:reopened", chatReopenedHandler);
      socket.off("visitor:status", visitorStatusHandler);
      socket.off("chat_assigned", chatAssignedHandler);
      socket.off("chat:assigned", chatAssignedHandler);
      socket.off("message:edited", messageEditedHandler);
      socket.off("connect", onConnect);

      typingHandlerRef.current = null;
    };
  }, [chatId, propertyId]); // Only depend on chatId and propertyId, not callbacks

  const sendMessage = (text: string, chatId: string) => {
    if (socketAuthBlocked) {
      logger.warn("[dashboard-socket] sendMessage skipped: socket not authenticated");
      return false;
    }
    if (socketRef.current?.connected) {
      socketRef.current.emit("chat:message", {
        text,
        chatId,
        senderType: "AGENT",
      });
      return true;
    }
    return false;
  };

  const sendTyping = (chatId: string, isTyping: boolean) => {
    if (socketAuthBlocked) {
      return;
    }
    if (socketRef.current?.connected) {
      socketRef.current.emit("chat:typing", { chatId, isTyping });
    }
  };

  const closeChat = (chatId: string) => {
    if (socketAuthBlocked) {
      return;
    }
    if (socketRef.current?.connected) {
      socketRef.current.emit("chat:close", { chatId });
    }
  };

  const assignAgent = async (chatId: string, agentId: string | null): Promise<void> => {
    const socket = socketRef.current;
    if (socketAuthBlocked) {
      throw new Error("SOCKET_UNAUTHENTICATED");
    }
    if (!socket?.connected) {
      throw new Error("SOCKET_DISCONNECTED");
    }

    type Ack =
      | { ok: true }
      | { ok: false; error: string; code?: string };

    await new Promise<void>((resolve, reject) => {
      // Use timeout+ack so the UI can surface real errors instantly.
      (socket as any)
        .timeout(8000)
        .emit("agent:assign_chat", { chatId: String(chatId), agentId }, (err: any, resp: Ack) => {
          if (err) {
            reject(new Error("SOCKET_TIMEOUT"));
            return;
          }
          if (!resp || resp.ok !== true) {
            reject(new Error((resp as any)?.error || "Failed to assign chat"));
            return;
          }
          resolve();
        });
    });
  };

  return { sendMessage, sendTyping, closeChat, assignAgent };
}

