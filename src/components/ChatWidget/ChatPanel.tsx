"use client";

import { useEffect, useRef, useState, useCallback, FormEvent } from "react";
import { Section } from "../chat/types";
import { ChatPanel } from "../chat/ChatPanel";
import { ChatLauncher } from "../chat/ChatLauncher";
import { DeleteConfirmModal } from "../chat/DeleteConfirmModal";
import { LoadingSkeleton } from "../chat/LoadingSkeleton";
import { useToast } from "@/contexts/ToastContext";
import { logger } from "@/utils/logger";

import { useChatState } from "./hooks/useChatState";
import { useSocketConnection } from "./hooks/useSocketConnection";
import { useInactivityTimer } from "./hooks/useInactivityTimer";
import { useTypingIndicator } from "./hooks/useTypingIndicator";

import { fetchWidgetSettings } from "./services/widgetService";
import {
  sendChatMessage,
  sendChatMessageViaSocket,
  type SendChatMessageResponse,
  isRateLimitedChatError,
  sendCloseIntent,
  checkRatingExists,
  editMessage,
  editMessageViaSocket,
  fetchWidgetChatList,
  fetchWidgetChatMessages,
} from "./services/chatService";
import { saveLead } from "./services/leadService";
import { uploadFiles, updateMessageWithAttachments } from "./services/fileService";

// Utils
import {
  createOptimisticMessage,
  isDuplicateMessage,
  deduplicateMessages,
  findOptimisticVisitorMessage,
  sortMessagesByCreatedAt,
} from "./utils/messageHelpers";
import { isLeadSubmitted, persistLeadSubmitted } from "./utils/storageHelpers";
import { playNotificationSound } from "./utils/audioHelpers";
import {
  suppressQuickReply,
  clearQuickReplySuppression,
} from "./utils/quickReplySuppression";

// Types
import type { ChatMessage, WidgetChatSummary } from "../chat/types";
import { ChatWidgetProps, CloseIntent, LeadFormData } from "./types";

// Constants
import { SPECIAL_MESSAGE_IDS } from "./constants";

export function ChatWidget({ widgetKey }: ChatWidgetProps) {
  const { error, warning } = useToast();
  const state = useChatState(widgetKey);
  const {
    messages,
    setMessages,
    clearMessages,
    messagesEndRef,
    prevMessagesLengthRef,
    input,
    setInput,
    section,
    selectedFiles,
    setSelectedFiles,
    isOpen,
    setIsOpen,
    showDeleteConfirm,
    setShowDeleteConfirm,
    isLoading,
    mounted,
    isInIframe,
    sessionId,
    chatId,
    setChatId,
    chatStatus,
    setChatStatus,
    setPropertyId,
    needsLeadInfo,
    setNeedsLeadInfo,
    leadSubmitted,
    setLeadSubmitted,
    isFirstMessage,
    setIsFirstMessage,
    setPendingFirstMessage,
    agentAssigned,
    setAgentAssigned,
    setAgentId,
    setAgentName,
    agentName,
    agentsAvailable,
    setAgentsAvailable,
    showRatingForm,
    setShowRatingForm,
    ratingSubmitted,
    setRatingSubmitted,
    showResolutionPrompt,
    setShowResolutionPrompt,
    isClosingChat,
    setIsClosingChat,
    widgetSettings,
    setWidgetSettings,
    isPro,
    setIsPro,
    isTyping,
    setIsTyping,
    typingSenderType,
    setTypingSenderType,
    startingChatRef,
  } = state;

  const [showWelcomeMessage, setShowWelcomeMessage] = useState(true);
  const welcomeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightMessageKeysRef = useRef<Set<string>>(new Set());

  const [historyPanelMode, setHistoryPanelMode] = useState<
    "none" | "list" | "transcript"
  >("none");
  const [historyChats, setHistoryChats] = useState<WidgetChatSummary[]>([]);
  const [historyMessages, setHistoryMessages] = useState<ChatMessage[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const historyListRequestRef = useRef(0);
  const historyTranscriptRequestRef = useRef(0);

  const openHistoryList = useCallback(async () => {
    if (!widgetKey || !sessionId) return;
    const requestId = ++historyListRequestRef.current;
    setHistoryPanelMode("list");
    setHistoryLoading(true);
    try {
      const list = await fetchWidgetChatList(widgetKey, sessionId);
      if (requestId === historyListRequestRef.current) {
        setHistoryChats(list);
      }
    } finally {
      if (requestId === historyListRequestRef.current) {
        setHistoryLoading(false);
      }
    }
  }, [widgetKey, sessionId]);

  const closeHistory = useCallback(() => {
    historyListRequestRef.current += 1;
    historyTranscriptRequestRef.current += 1;
    setHistoryPanelMode("none");
    setHistoryMessages([]);
    setHistoryChats([]);
  }, []);

  const backHistoryList = useCallback(() => {
    setHistoryPanelMode("list");
    setHistoryMessages([]);
  }, []);

  const selectHistoryChat = useCallback(
    async (id: string) => {
      if (!widgetKey || !sessionId) return;
      const requestId = ++historyTranscriptRequestRef.current;
      setHistoryPanelMode("transcript");
      setHistoryMessages([]);
      setHistoryLoading(true);
      try {
        const msgs = await fetchWidgetChatMessages(widgetKey, sessionId, id);
        if (requestId === historyTranscriptRequestRef.current) {
          setHistoryMessages(msgs);
        }
      } finally {
        if (requestId === historyTranscriptRequestRef.current) {
          setHistoryLoading(false);
        }
      }
    },
    [widgetKey, sessionId]
  );

  useEffect(() => {
    if (!isOpen) {
      setHistoryPanelMode("none");
      setHistoryMessages([]);
      setHistoryChats([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (messages.length > 0) {
      setIsFirstMessage(false);
    }
  }, [messages.length, setIsFirstMessage]);

  useEffect(() => () => {
    if (welcomeTimerRef.current) clearTimeout(welcomeTimerRef.current);
  }, []);

  // Socket connection
  const { socketRef } = useSocketConnection({
    isOpen,
    widgetKey,
    sessionId,
    chatId,
    propertyId: state.propertyId,
    setChatId,
    setPropertyId: state.setPropertyId,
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
  });

  // Typing indicator
  const { handleTyping, stopTyping } = useTypingIndicator({
    socketRef,
    chatId,
  });

  // Inactivity timer
  const { resetTimer } = useInactivityTimer({
    chatStatus,
    chatId,
    sessionId,
    messagesLength: messages.length,
    onInactivity: () => handleCloseIntent("inactivity"),
  });

  // Load widget settings
  useEffect(() => {
    if (!widgetKey) return;

    const loadSettings = async () => {
      const settings = await fetchWidgetSettings(widgetKey);
      if (settings) {
        setWidgetSettings(settings);
        setIsPro(settings.isPro ?? true);
      }
    };

    void loadSettings();
  }, [widgetKey, setWidgetSettings, setIsPro]);

  // Play notification sound for bot messages
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (messages.length > prevMessagesLengthRef.current) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "bot" && !isOpen) {
        playNotificationSound();
      }
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages, isOpen, prevMessagesLengthRef]);

  // Handle delete chat
  const handleDeleteChat = () => {
    setShowDeleteConfirm(true);
  };

  const resetLocalConversation = useCallback(() => {
    clearMessages();
    clearQuickReplySuppression(widgetKey);
    setChatId(null);
    setPropertyId(null);
    setChatStatus("ACTIVE");
    setShowRatingForm(false);
    setRatingSubmitted(false);
    setShowResolutionPrompt(false);
    setAgentAssigned(false);
    setAgentId(null);
    setAgentName(null);
    setIsFirstMessage(true);
    const submitted = sessionId ? isLeadSubmitted(widgetKey, sessionId) : false;
    setLeadSubmitted(submitted);
    setNeedsLeadInfo(!submitted);
    setPendingFirstMessage(null);
    setInput("");
    setSelectedFiles([]);
    setIsClosingChat(false);
    setIsTyping(false);
    setTypingSenderType(null);
    startingChatRef.current = false;
    setShowWelcomeMessage(false);
    if (welcomeTimerRef.current) clearTimeout(welcomeTimerRef.current);
    welcomeTimerRef.current = setTimeout(() => {
      setShowWelcomeMessage(true);
      welcomeTimerRef.current = null;
    }, 2000);
  }, [
    clearMessages,
    widgetKey,
    setChatId,
    setPropertyId,
    setChatStatus,
    setShowRatingForm,
    setRatingSubmitted,
    setShowResolutionPrompt,
    setAgentAssigned,
    setAgentId,
    setAgentName,
    setIsFirstMessage,
    setNeedsLeadInfo,
    setLeadSubmitted,
    setPendingFirstMessage,
    setInput,
    setSelectedFiles,
    setIsClosingChat,
    setIsTyping,
    setTypingSenderType,
    startingChatRef,
    sessionId,
    widgetKey,
  ]);

  const handleNewChat = useCallback(() => {
    closeHistory();
    resetLocalConversation();
    setIsOpen(true);
  }, [closeHistory, resetLocalConversation, setIsOpen]);

  const cancelDeleteChat = () => {
    setShowDeleteConfirm(false);
  };

  const sendMessageWithRealtimeFallback = useCallback(
    async (params: {
      messageText: string;
      metadata?: any;
      filesToUpload?: File[];
      clientMessageId?: string;
    }): Promise<{ body: SendChatMessageResponse; viaSocket: boolean }> => {
      const request = {
        messageText: params.messageText,
        section,
        chatId,
        widgetKey,
        sessionId,
        metadata: params.metadata,
        deferAiReply: (params.filesToUpload?.length || 0) > 0,
        clientMessageId: params.clientMessageId,
      };

      const socket = socketRef.current;
      if (socket?.connected) {
        try {
          const body = await sendChatMessageViaSocket({
            ...request,
            socket,
          });
          return { body, viaSocket: true };
        } catch (err) {
          if (isRateLimitedChatError(err)) {
            logger.warn("[ChatWidget] Socket rate limited, falling back to HTTP", err);
            const body = await sendChatMessage(request);
            return { body, viaSocket: false };
          }
          logger.warn("[ChatWidget] Socket send failed", err);
          throw err;
        }
      }

      const body = await sendChatMessage(request);
      return { body, viaSocket: false };
    },
    [chatId, section, sessionId, socketRef, widgetKey]
  );

  // Handle lead form submission
  const handleLeadSubmit = async (data: LeadFormData) => {
    const result = await saveLeadWithErrorHandling(chatId, data);
    if (result.chatId) {
      setChatId(result.chatId);
    }
    setLeadSubmitted(true);
    setNeedsLeadInfo(false);

    addConfirmationMessage(SPECIAL_MESSAGE_IDS.LEAD_THANKS, "Thanks for sharing your details! How can I assist you further?");
  };

  // Handle close intent
  const handleCloseIntent = async (intent: CloseIntent) => {
    if (!chatId || !sessionId || chatStatus === "CLOSED" || isClosingChat) {
      return;
    }

    setIsClosingChat(true);
    try {
      const success = await sendCloseIntent(chatId, sessionId, intent);
      if (success) {
        setChatStatus("WAITING");
        setShowResolutionPrompt(false);
        await handleClosingIntent(chatId);
      }
    } catch (err) {
      logger.error("[ChatWidget] Error sending close intent:", err);
    } finally {
      setIsClosingChat(false);
    }
  };

  const confirmEndChat = async () => {
    setShowDeleteConfirm(false);
    if (chatId && sessionId && chatStatus !== "CLOSED") {
      await handleCloseIntent("end_conversation");
      return;
    }
    resetLocalConversation();
  };

  // Handle closing intent (check rating and show form)
  const handleClosingIntent = async (effectiveChatId: string | null | undefined) => {
    if (!effectiveChatId || !sessionId) {
      setShowRatingForm(true);
      return;
    }

    try {
      const hasRating = await checkRatingExists(effectiveChatId, sessionId);
      if (hasRating) {
        setRatingSubmitted(true);
        setShowRatingForm(false);
      } else {
        setShowRatingForm(true);
      }
    } catch (err) {
      logger.error("[ChatWidget] Error checking rating:", err);
      setShowRatingForm(true);
    }
  };

  const handleResolved = () => {
    handleCloseIntent("resolved");
  };

  const handleNeedMoreHelp = () => {
    setShowResolutionPrompt(false);
    resetTimer();
  };

  // Handle edit message
  const handleEditMessage = async (messageId: string, text: string) => {
    try {
      const socket = socketRef.current;
      let result;
      if (socket?.connected) {
        result = await editMessageViaSocket({ messageId, text, socket });
      } else {
        if (!sessionId) {
          throw new Error("Session ID is required to edit messages");
        }
        result = await editMessage(messageId, text, sessionId);
      }

      if (result?.ok && result.data) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  message: result.data.text,
                  displayText: undefined,
                  editedAt: result.data.editedAt,
                }
              : m
          )
        );
      }
    } catch (err) {
      logger.error("[ChatWidget] Error editing message:", err);
      error("Failed to edit message. Please try again.");
      throw err;
    }
  };


  // Send message
  const sendMessage = async (
    messageText: string,
    filesToUpload: File[] = [],
    displayText?: string,
    metadata?: any
  ) => {
    if (isClosingChat) return;
    if (chatStatus === "CLOSED") return;
    if (needsLeadInfo && !leadSubmitted) return;

    if (chatStatus === "WAITING") {
      setChatStatus("ACTIVE");
      setShowRatingForm(false);
      setShowResolutionPrompt(false);
    }

    const clientMessageId = `user-${Date.now()}-${Math.random()}`;
    const inFlightKey = buildInFlightMessageKey(messageText, filesToUpload);
    if (inFlightMessageKeysRef.current.has(inFlightKey)) return;
    inFlightMessageKeysRef.current.add(inFlightKey);

    // Optimistically add visitor message
    const userMessage = createOptimisticMessage(
      messageText,
      filesToUpload,
      displayText,
      clientMessageId
    );
    setMessages((prev) => [...prev, userMessage]);

    setShowResolutionPrompt(false);
    resetTimer();

    if (isFirstMessage) {
      setIsFirstMessage(false);
    }

    try {
      const { body, viaSocket } = await sendMessageWithRealtimeFallback({
        messageText,
        filesToUpload,
        metadata,
        clientMessageId,
      });

      if (body?.ok && body.data?.chatId && body.data.chatId !== chatId) {
        setChatId(body.data.chatId);
      }

      // Bot replies arrive via `chat:message` when using socket; HTTP has no broadcast.
      if (!viaSocket && body?.ok && body.data?.botMessage) {
        addBotMessage(body.data.botMessage);
      }

      if (body?.ok && body.data?.needsLeadInfo && !leadSubmitted) {
        setNeedsLeadInfo(true);
        setMessages((prev) =>
          prev.filter(
            (m) => m.clientMessageId !== clientMessageId && m.id !== clientMessageId
          )
        );
        return;
      }

      // Update message ID and upload files
      const effectiveChatId = body.data?.chatId || chatId;
      if (body?.ok && body.data?.userMessage?.id && effectiveChatId) {
        const realMessageId = body.data.userMessage.id;
        updateMessageId(realMessageId, messageText, clientMessageId);

        if (filesToUpload.length > 0) {
          await uploadFilesWithErrorHandling(realMessageId, filesToUpload, effectiveChatId);
        }
      }
    } catch (err) {
      logger.error("[ChatWidget] Error sending message", err);
      if (isRateLimitedChatError(err)) {
        warning("You're sending messages too quickly. Please wait a moment and try again.");
      }
      markMessageStatus(clientMessageId, err instanceof Error && err.message.includes("timed out") ? "uncertain" : "failed");
    } finally {
      inFlightMessageKeysRef.current.delete(inFlightKey);
    }
  };

  // Handle form submit
  const handleSubmit = async (e: FormEvent, files?: File[]) => {
    e.preventDefault();
    if (!input.trim() && (!files || files.length === 0)) return;

    const messageText = input.trim();
    const filesToUpload = files || selectedFiles;

    stopTyping();
    setInput("");
    setSelectedFiles([]);

    await sendMessage(messageText, filesToUpload);
  };

  // Upload files with error handling
  const uploadFilesWithErrorHandling = async (
    messageId: string,
    files: File[],
    chatId: string
  ) => {
    const result = await uploadFiles(messageId, files, chatId, sessionId);

    if (result.ok && result.attachments) {
      setMessages((prev) =>
        updateMessageWithAttachments(prev, messageId, result.attachments!)
      );

      if (result.warnings && result.warnings.length > 0) {
        warning(`Some files couldn't be uploaded: ${result.warnings.join(", ")}`);
      }
      // Don't show success toast for visitor uploads
    } else {
      error(result.error || "Failed to upload files. Please try again.");
    }
  };

  // Save lead with error handling
  const saveLeadWithErrorHandling = async (
    currentChatId: string | null,
    data: LeadFormData
  ): Promise<{ chatId?: string }> => {
    if (!widgetKey || !sessionId) {
      throw new Error("Missing widget session");
    }
    const result = await saveLead(currentChatId, widgetKey, sessionId, data);
    if (result.ok) {
      persistLeadSubmitted(widgetKey, sessionId);
      return { chatId: result.chatId };
    }
    if (result.error?.includes("Lead already exists")) {
      persistLeadSubmitted(widgetKey, sessionId);
      return { chatId: result.chatId };
    }
    throw new Error(result.error || "Failed to save lead information");
  };

  // Helper functions
  const addBotMessage = (botMsg: any) => {
    const botMessage = {
      id: botMsg.id ?? `bot-${Date.now()}-${Math.random()}`,
      role: "bot" as const,
      message: botMsg.text || "",
      attachments:
        botMsg.attachments?.map((att: any) => ({
          id: att.id,
          fileName: att.fileName,
          fileType: att.fileType,
          fileSize: att.fileSize,
          fileUrl: att.fileUrl,
          thumbnailUrl: att.thumbnailUrl,
        })) || [],
      quickReplies: botMsg.quickReplies || undefined,
      clientMessageId: botMsg.clientMessageId || undefined,
      replyToClientMessageId: botMsg.replyToClientMessageId || undefined,
      createdAt: botMsg.createdAt || new Date().toISOString(),
      status: "sent" as const,
    };

    setMessages((prev) => {
      if (prev.some((m) => m.id === botMessage.id)) {
        return prev;
      }
      if (isDuplicateMessage(prev, botMessage)) {
        return prev;
      }
      return [...prev, botMessage];
    });
  };

  const addConfirmationMessage = (id: string, message: string) => {
    setMessages((prev) => {
      const already = prev.some((m) => m.id === id);
      if (already) return prev;
      return [
        ...prev,
        {
          id,
          role: "bot" as const,
          message,
          createdAt: new Date().toISOString(),
        },
      ];
    });
  };

  const updateMessageId = (realMessageId: string, messageText: string, clientMessageId?: string) => {
    setMessages((prev) => {
      const normalizedMessageText = messageText.trim();

      // Check if a message with the real ID already exists
      const existingByRealId = prev.find((m) => m.id === realMessageId);
      if (existingByRealId) {
        // For file-only messages, don't remove other optimistic rows by text
        if (!normalizedMessageText) {
          return deduplicateMessages(prev);
        }

        // Remove any duplicate optimistic messages that match this text
        return deduplicateMessages(
          prev.filter(
            (m) =>
              m.id === realMessageId ||
              !(
                m.role === "visitor" &&
                m.message === normalizedMessageText &&
                m.id.startsWith("user-")
              )
          )
        );
      }

      // Match by text when available; otherwise fall back to most recent optimistic visitor message
      const optimisticIndex = clientMessageId
        ? prev.findIndex((m) => m.clientMessageId === clientMessageId || m.id === clientMessageId)
        : findOptimisticVisitorMessage(
            prev,
            normalizedMessageText || undefined
          );

      if (optimisticIndex === -1) {
        return deduplicateMessages(prev);
      }

      const updated = prev.map((m, idx) =>
        idx === optimisticIndex ? { ...m, id: realMessageId, clientMessageId, status: "sent" as const } : m
      );

      // For file-only messages, avoid removing other optimistic rows by placeholder text
      if (!normalizedMessageText) {
        return deduplicateMessages(updated);
      }

      // Update only the first matching optimistic message and remove any others with the same text
      const updatedWithDuplicateCleanup = updated.filter(
        (m, idx) =>
          idx === optimisticIndex ||
          !(
            m.role === "visitor" &&
            m.message === normalizedMessageText &&
            m.id.startsWith("user-")
          )
      );

      return sortMessagesByCreatedAt(deduplicateMessages(updatedWithDuplicateCleanup));
    });
  };

  const markMessageStatus = (
    clientMessageId: string,
    status: "pending" | "sent" | "failed" | "uncertain"
  ) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.clientMessageId === clientMessageId || m.id === clientMessageId
          ? { ...m, status }
          : m
      )
    );
  };

  const buildInFlightMessageKey = (messageText: string, filesToUpload: File[]) => {
    const fileKey = filesToUpload
      .map((file) => `${file.name}:${file.size}:${file.lastModified}`)
      .join("|");
    return `${messageText.trim()}::${fileKey}`;
  };

  // Handle close button
  const handleClose = () => {
    if (isInIframe) {
      if (typeof window !== "undefined" && window.parent) {
        window.parent.postMessage({ type: "SERVIOTS_CLOSE_WIDGET" }, "*");
      }
    } else {
      setIsOpen(false);
    }
  };

  const handleMinimize = () => {
    setIsOpen(false);
  };

  // Show loading skeleton in iframe mode
  if (isLoading && isInIframe) {
    return <LoadingSkeleton />;
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <>
      {isOpen && (
        <ChatPanel
          messages={messages}
          input={input}
          section={section}
          isInIframe={isInIframe}
          messagesEndRef={messagesEndRef}
          onInputChange={setInput}
          onSectionChange={(s: Section) => state.setSection(s)}
          onSubmit={handleSubmit}
          onClose={handleClose}
          visitorMenu={{
            onHistory: openHistoryList,
            onNewChat: handleNewChat,
            onEndChat: handleDeleteChat,
            showEndChat:
              chatStatus === "ACTIVE" &&
              (messages.length > 0 || Boolean(chatId)),
          }}
          historyPanelMode={historyPanelMode}
          historyChats={historyChats}
          historyMessages={historyMessages}
          historyLoading={historyLoading}
          onHistoryClose={closeHistory}
          onHistoryBack={backHistoryList}
          onHistorySelectChat={selectHistoryChat}
          showWelcomeMessage={showWelcomeMessage}
          selectedFiles={selectedFiles}
          onFilesSelected={setSelectedFiles}
          onMinimize={handleMinimize}
          needsLeadInfo={needsLeadInfo && !leadSubmitted}
          chatId={chatId}
          onLeadSubmit={handleLeadSubmit}
          widgetSettings={widgetSettings}
          agentAssigned={agentAssigned}
          agentName={agentName}
          agentsAvailable={agentsAvailable}
          chatStatus={chatStatus}
          showRatingForm={showRatingForm}
          ratingSubmitted={ratingSubmitted}
          sessionId={sessionId}
          showResolutionPrompt={showResolutionPrompt && chatStatus === "ACTIVE"}
          onResolved={handleResolved}
          onNeedMoreHelp={handleNeedMoreHelp}
          onEndConversation={() => handleCloseIntent("end_conversation")}
          onRatingSubmitted={() => {
            setRatingSubmitted(true);
            setChatStatus("CLOSED");
            setShowResolutionPrompt(false);
          }}
          isPro={isPro}
          faqs={widgetSettings?.faqs || []}
          quickReplies={widgetSettings?.quickReplies || []}
          widgetKey={widgetKey}
          onQuickReplyClick={(message, messageId, buttonLabel, quickReplyId) => {
            if (quickReplyId) {
              suppressQuickReply(quickReplyId, widgetKey);
            }

            if (messageId && quickReplyId) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === messageId
                    ? (() => {
                        const remainingQuickReplies =
                          m.quickReplies?.filter((qr) => qr.id !== quickReplyId) || [];
                        return {
                          ...m,
                          quickReplies:
                            remainingQuickReplies.length > 0
                              ? remainingQuickReplies
                              : undefined,
                        };
                      })()
                    : m
                )
              );
            }

            // Check if AI is available
            const isAiAvailable = isPro && widgetSettings?.aiEnabled !== false;
            const selectedLabel = buttonLabel || message;

            // Store quick reply label in metadata for dashboard display
            const metadata = {
              quickReplyLabel: selectedLabel,
              quickReplyId: quickReplyId,
            };

            if (isAiAvailable) {
              // If AI is available, send message normally to get AI response
              // Use buttonLabel as displayText so visitor side shows the button label
              // but send the actual message text to backend
              void sendMessage(message, [], selectedLabel, metadata);
            } else {
              // Persist quick-reply selection so dashboard/agents receive the same flow.
              // Send the clicked label as visitor message; backend maps it to configured quick-reply answer.
              void sendMessage(selectedLabel, [], selectedLabel, metadata);
            }
          }}
          onTyping={handleTyping}
          isTyping={isTyping}
          typingSenderType={typingSenderType}
          onEditMessage={handleEditMessage}
          currentUserRole="visitor"
          onNewChat={handleNewChat}
        />
      )}

      {!isOpen && (
        <ChatLauncher
          isInIframe={isInIframe}
          onClick={() => setIsOpen(true)}
          launcherButtonColor={widgetSettings?.launcherButtonColor || undefined}
          position={widgetSettings?.position || "right"}
          closedConversation={chatStatus === "CLOSED"}
        />
      )}

      {showDeleteConfirm && (
        <DeleteConfirmModal
          variant="end"
          onConfirm={confirmEndChat}
          onCancel={cancelDeleteChat}
          primaryColor={widgetSettings?.primaryColor || "#292555"}
        />
      )}
    </>
  );
}
