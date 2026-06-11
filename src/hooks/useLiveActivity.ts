import { useState, useCallback } from "react";

export type LiveEvent = {
  id: string;
  type: "message" | "status" | "chat";
  text: string;
  time: string;
};

type SocketMessage = {
  id: string;
  chatId: string;
  senderType: "VISITOR" | "BOT" | "AGENT";
  text: string;
  createdAt: string;
};

export function useLiveActivity() {
  const [events, setEvents] = useState<LiveEvent[]>([]);

  const addMessageEvent = useCallback((msg: SocketMessage) => {
    const now = new Date(msg.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setEvents((prev) => {
      const next = [
        {
          id: `${msg.id}`,
          type: "message" as const,
          text:
            msg.senderType === "VISITOR"
              ? `Visitor said: ${msg.text}`
              : `Agent/Bot replied: ${msg.text}`,
          time: now,
        },
        ...prev,
      ].slice(0, 20);
      return next;
    });
  }, []);

  const addVisitorStatusEvent = useCallback((data: { chatId: string; status: string }) => {
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setEvents((prev) => {
      const next = [
        {
          id: `visitor-${data.chatId}-${data.status}-${Date.now()}`,
          type: "status" as const,
          text: `Visitor ${data.chatId} is now ${data.status}`,
          time: now,
        },
        ...prev,
      ].slice(0, 20);
      return next;
    });
  }, []);

  const addChatUpdatedEvent = useCallback((data: { chatId: string }) => {
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setEvents((prev) => {
      const next = [
        {
          id: `chat-update-${data.chatId}-${Date.now()}`,
          type: "chat" as const,
          text: `Chat updated: ${data.chatId}`,
          time: now,
        },
        ...prev,
      ].slice(0, 20);
      return next;
    });
  }, []);

  const addChatClosedEvent = useCallback((data: { chatId: string }) => {
    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setEvents((prev) => {
      const next = [
        {
          id: `chat-closed-${data.chatId}-${Date.now()}`,
          type: "chat" as const,
          text: `Chat closed: ${data.chatId}`,
          time: now,
        },
        ...prev,
      ].slice(0, 20);
      return next;
    });
  }, []);

  return {
    events,
    addMessageEvent,
    addVisitorStatusEvent,
    addChatUpdatedEvent,
    addChatClosedEvent,
  };
}

