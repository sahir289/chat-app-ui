import { BACKEND_URL } from "../../chat/constants";
import type { Socket } from "socket.io-client";
import { getVisitorInfo } from "../utils/deviceInfo";
import { MessagePayload, CloseIntent } from "../types";
import { ChatMessage, Section, type WidgetChatSummary } from "../../chat/types";
import { logger } from "@/utils/logger";

const SOCKET_ACK_TIMEOUT_MS = 30000;

export class ChatSendError extends Error {
  code?: string;
  retryAfter?: number;

  constructor(
    message: string,
    options?: { code?: string; retryAfter?: number }
  ) {
    super(message);
    this.name = "ChatSendError";
    this.code = options?.code;
    this.retryAfter = options?.retryAfter;
  }
}

export function isRateLimitedChatError(error: unknown): boolean {
  if (error instanceof ChatSendError) {
    return error.code === "RATE_LIMITED";
  }
  return (
    error instanceof Error &&
    error.message.toLowerCase().includes("too many messages")
  );
}

const isApiSuccess = (body: any): boolean => {
  return Boolean(body?.ok ?? body?.success);
};

/**
 * Starts a new chat session
 */
export async function startChat(
  widgetKey: string,
  sessionId: string
): Promise<{ chatId?: string; agentId?: string } | null> {
  try {
    const visitorInfo = getVisitorInfo();

    const res = await fetch(`${BACKEND_URL}/api/chat/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        widgetKey,
        sessionId,
        ...visitorInfo,
      }),
    });

    if (!res.ok) {
      return null;
    }

    const body = await res.json();
    if (isApiSuccess(body)) {
      return {
        chatId: body.data?.chatId,
        agentId: body.data?.agentId,
      };
    }
  } catch (err) {
    logger.error("[ChatWidget] Error starting chat", err);
  }
  return null;
}

/**
 * Parameters for sending a chat message.
 * Either provide chatId (for existing chats) or widgetKey + sessionId (for new chats).
 * The function will automatically handle null values by converting them to undefined.
 */
export type SendChatMessageParams = {
  messageText: string;
  section: Section;
  /** Chat ID for existing chats. If provided, widgetKey and sessionId are optional. */
  chatId?: string | null;
  /** Widget key for new chats. Required if chatId is not provided. */
  widgetKey?: string;
  /** Session ID for new chats. Required if chatId is not provided. */
  sessionId?: string | null;
  /** Metadata to store with the message (e.g., quick reply label) */
  metadata?: any;
  /** When true with visitor + files, backend replies after attachments upload. */
  deferAiReply?: boolean;
  clientMessageId?: string;
};

/**
 * Response from sending a chat message
 */
export type SendChatMessageResponse = {
  ok: boolean;
  data?: {
    chatId?: string;
    userMessage?: { id: string; clientMessageId?: string; createdAt?: string };
    botMessage?: any;
    needsLeadInfo?: boolean;
    hasClosingIntent?: boolean;
  };
};

function buildWidgetMessagePayload(
  params: SendChatMessageParams
): MessagePayload {
  const {
    messageText,
    section,
    chatId,
    widgetKey,
    sessionId,
    metadata,
    deferAiReply,
    clientMessageId,
  } = params;

  const normalizedChatId = chatId ?? undefined;
  const normalizedSessionId = sessionId ?? undefined;
  const normalizedWidgetKey = widgetKey ?? undefined;
  const visitorInfo = getVisitorInfo();
  const trimmed = (messageText ?? "").trim();

  const messagePayload: MessagePayload = {
    text: trimmed.length > 0 ? trimmed : " ",
    senderType: "VISITOR",
    section,
    ...(metadata && { metadata }),
    ...(deferAiReply === true ? { deferAiReply: true } : {}),
    ...(clientMessageId ? { clientMessageId } : {}),
  };

  if (normalizedWidgetKey && normalizedSessionId) {
    messagePayload.widgetKey = normalizedWidgetKey;
    messagePayload.sessionId = normalizedSessionId;
    messagePayload.url = visitorInfo.url ?? undefined;
    messagePayload.referrer = visitorInfo.referrer ?? undefined;
    messagePayload.userAgent = visitorInfo.userAgent ?? undefined;
    messagePayload.device = visitorInfo.device ?? undefined;
    messagePayload.browser = visitorInfo.browser ?? undefined;
  }

  if (normalizedChatId) {
    messagePayload.chatId = normalizedChatId;
    if (!normalizedWidgetKey || !normalizedSessionId) {
      throw new Error(
        "sendChatMessage requires widgetKey and sessionId when sending with chatId"
      );
    }
  } else if (!(normalizedWidgetKey && normalizedSessionId)) {
    throw new Error(
      "sendChatMessage requires either chatId or (widgetKey + sessionId)"
    );
  }

  return messagePayload;
}

export async function sendChatMessageViaSocket(
  params: SendChatMessageParams & { socket: Socket }
): Promise<SendChatMessageResponse> {
  const { socket } = params;

  if (!socket.connected) {
    throw new Error("Socket is not connected");
  }

  const messagePayload = buildWidgetMessagePayload(params);

  return await new Promise<SendChatMessageResponse>((resolve, reject) => {
    const timeoutId = globalThis.setTimeout(() => {
      reject(new Error("Socket message acknowledgment timed out"));
    }, SOCKET_ACK_TIMEOUT_MS);

    socket.emit(
      "chat:message",
      messagePayload,
      (response?: SendChatMessageResponse & {
        error?: string;
        code?: string;
        retryAfter?: number;
      }) => {
        globalThis.clearTimeout(timeoutId);

        if (!response) {
          reject(new Error("No response received from socket message send"));
          return;
        }

        if (!response.ok) {
          reject(
            new ChatSendError(response.error || "Socket message send failed", {
              code: response.code,
              retryAfter: response.retryAfter,
            })
          );
          return;
        }

        resolve(response);
      }
    );
  });
}

export async function editMessageViaSocket(
  params: { messageId: string; text: string; socket: Socket }
): Promise<{ ok: boolean; data?: any }> {
  const { messageId, text, socket } = params;

  if (!socket.connected) {
    throw new Error("Socket is not connected");
  }

  return await new Promise<{ ok: boolean; data?: any }>((resolve, reject) => {
    const timeoutId = globalThis.setTimeout(() => {
      reject(new Error("Socket message edit acknowledgment timed out"));
    }, SOCKET_ACK_TIMEOUT_MS);

    socket.emit(
      "message:edit",
      { messageId, text },
      (response?: { ok: boolean; data?: any; error?: string }) => {
        globalThis.clearTimeout(timeoutId);

        if (!response) {
          reject(new Error("No response received from socket message edit"));
          return;
        }

        if (!response.ok) {
          reject(new Error(response.error || "Socket message edit failed"));
          return;
        }

        resolve(response);
      }
    );
  });
}

/**
 * Sends a chat message.
 * 
 * @param params - Message parameters. Requires either:
 *   - `chatId` (for existing chats), or
 *   - `widgetKey` + `sessionId` (for new chats)
 * 
 * @example
 * // Existing chat
 * await sendChatMessage({ messageText: "Hello", section: "general", chatId: "123" });
 * 
 * @example
 * // New chat
 * await sendChatMessage({ 
 *   messageText: "Hello", 
 *   section: "general", 
 *   widgetKey: "abc", 
 *   sessionId: "xyz" 
 * });
 */
export async function sendChatMessage(
  params: SendChatMessageParams
): Promise<SendChatMessageResponse> {
  const normalizedChatId = params.chatId ?? undefined;
  const normalizedSessionId = params.sessionId ?? undefined;
  const normalizedWidgetKey = params.widgetKey ?? undefined;
  const messagePayload = buildWidgetMessagePayload(params);

  const sendRequest = async (payload: MessagePayload) => {
    const response = await fetch(`${BACKEND_URL}/api/chat/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const errorBody = response.ok ? null : await response.json().catch(() => null);
    const errorMessage =
      errorBody &&
      typeof errorBody === "object" &&
      errorBody !== null &&
      "message" in errorBody &&
      typeof (errorBody as { message: unknown }).message === "string"
        ? (errorBody as { message: string }).message
        : null;

    return {
      response,
      errorMessage,
    };
  };

  let { response: res, errorMessage: apiMessage } = await sendRequest(messagePayload);

  const shouldRetryWithoutChatId =
    !res.ok &&
    Boolean(normalizedChatId && normalizedWidgetKey && normalizedSessionId) &&
    Boolean(
      apiMessage &&
        (apiMessage.includes("Invalid reference") ||
          apiMessage.includes("Record not found") ||
          apiMessage.includes("sessionId is required"))
    );

  if (shouldRetryWithoutChatId) {
    const retryPayload: MessagePayload = { ...messagePayload };
    delete retryPayload.chatId;

    const retryResult = await sendRequest(retryPayload);
    res = retryResult.response;
    apiMessage = retryResult.errorMessage;
  }

  if (!res.ok) {
    const message = apiMessage
      ? `Failed to send chat message: ${apiMessage}`
      : `Failed to send chat message (${res.status})`;

    if (res.status === 429 || apiMessage?.toLowerCase().includes("too many messages")) {
      const retryAfterHeader = res.headers.get("Retry-After");
      const retryAfter = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : undefined;
      throw new ChatSendError(message, {
        code: "RATE_LIMITED",
        retryAfter: Number.isFinite(retryAfter) ? retryAfter : undefined,
      });
    }

    throw new Error(message);
  }

  const body = await res.json().catch(() => null);
  return {
    ok: isApiSuccess(body),
    data: body?.data,
  };
}

/**
 * Sends a close intent
 */
export async function sendCloseIntent(
  chatId: string,
  sessionId: string,
  intent: CloseIntent
): Promise<boolean> {
  try {
    const res = await fetch(
      `${BACKEND_URL}/api/widget/chats/${chatId}/close-intent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          sessionId,
          intent,
        }),
      }
    );

    return res.ok;
  } catch (err) {
    logger.error("[ChatWidget] Error sending close intent:", err);
    return false;
  }
}

/**
 * Checks if a rating exists for a chat
 */
export async function checkRatingExists(
  chatId: string,
  sessionId: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `${BACKEND_URL}/api/widget/chats/${chatId}/rating?sessionId=${encodeURIComponent(
        sessionId
      )}`,
      {
        credentials: "include",
      }
    );
    if (res.ok) {
      const body = await res.json();
      return !!(isApiSuccess(body) && body?.data);
    }
  } catch (err) {
    logger.error("[ChatWidget] Error checking rating:", err);
  }
  return false;
}

/**
 * Edits a message (widget route - no auth required)
 */
/**
 * Lists chats for this widget session (same browser session id).
 */
export async function fetchWidgetChatList(
  widgetKey: string,
  sessionId: string
): Promise<WidgetChatSummary[]> {
  try {
    const qs = new URLSearchParams({ widgetKey, sessionId });
    const res = await fetch(`${BACKEND_URL}/api/widget/chats?${qs.toString()}`, {
      credentials: "include",
    });
    if (!res.ok) return [];
    const body = await res.json();
    if (!isApiSuccess(body) || !Array.isArray(body?.data)) return [];
    return body.data as WidgetChatSummary[];
  } catch (err) {
    logger.error("[ChatWidget] Error fetching chat list", err);
    return [];
  }
}

/**
 * Loads full transcript for a past chat (read-only history view).
 */
export async function fetchWidgetChatMessages(
  widgetKey: string,
  sessionId: string,
  chatId: string
): Promise<ChatMessage[]> {
  try {
    const qs = new URLSearchParams({ widgetKey, sessionId });
    const res = await fetch(
      `${BACKEND_URL}/api/widget/chats/${encodeURIComponent(chatId)}/messages?${qs.toString()}`,
      { credentials: "include" }
    );
    if (!res.ok) return [];
    const body = await res.json();
    if (!isApiSuccess(body) || !Array.isArray(body?.data?.messages)) return [];
    return body.data.messages as ChatMessage[];
  } catch (err) {
    logger.error("[ChatWidget] Error fetching chat messages", err);
    return [];
  }
}

export async function editMessage(
  messageId: string,
  text: string,
  sessionId?: string | null
): Promise<{ ok: boolean; data?: any }> {
  try {
    if (!sessionId) {
      throw new Error("sessionId is required to edit messages");
    }

    const res = await fetch(`${BACKEND_URL}/api/widget/messages/${messageId}/edit`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ text, sessionId }),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: "Failed to edit message" }));
      throw new Error(error.message || "Failed to edit message");
    }

    const body = await res.json();
    return {
      ok: isApiSuccess(body),
      data: body?.data,
    };
  } catch (err) {
    logger.error("[ChatWidget] Error editing message:", err);
    throw err;
  }
}


