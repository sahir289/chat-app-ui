"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ChatWindow,
  type DashboardMessage,
} from "../../../../components/dashboard/ChatWindow";
import { VisitorInfoModal } from "../../../../components/dashboard/VisitorInfoModal";
import { useDashboardSocket } from "../../../../components/dashboard/hooks/useDashboardSocket";
import { useAttachments } from "@/hooks/useAttachments";
import { authGet, authJson, getCurrentUser } from "@/utils/authClient";
import { mergeMessages, chatIdsMatch } from "@/utils/messageMerge";
import { isEffectivelyActiveChat } from "@/utils/filterChats";
import { logger } from "@/utils/logger";
import { useProperty } from "../../../../contexts/PropertyContext";
import { useModuleAccess } from "@/hooks/useModuleAccess";

export default function ChatDetailPage() {
  const params = useParams<{ chatId: string }>();
  const router = useRouter();
  const chatId = params.chatId;
  const { selectedPropertyId, selectedProperty } = useProperty();
  const selectedPropertyIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedPropertyIdRef.current = selectedPropertyId ?? null;
  }, [selectedPropertyId]);

  const [propertyId, setPropertyId] = useState<string | null>(null);

  const [messages, setMessages] = useState<DashboardMessage[]>([]);
  const [visitorName, setVisitorName] = useState<string>("Visitor");
  const [visitorDisplayName, setVisitorDisplayName] = useState<string | null>(null);
  const [visitorFullName, setVisitorFullName] = useState<string | null>(null);
  const [propertyName, setPropertyName] = useState<string | undefined>();
  const [status, setStatus] = useState<"online" | "offline">("offline");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    nextCursor: null as string | null,
    hasMore: false,
    loadingMore: false,
    limit: 50,
  });
  const [visitorInfo, setVisitorInfo] = useState<{
    url: string | null;
    referrer: string | null;
    userAgent: string | null;
    device: string | null;
    browser: string | null;
    country: string | null;
    ipAddress: string | null;
  } | null>(null);
  const [isDeviceInfoOpen, setIsDeviceInfoOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [rating, setRating] = useState<{
    rating: string;
    comment?: string | null;
    createdAt: string;
  } | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<"agent" | "visitor">("agent");
  const [chatEnded, setChatEnded] = useState(false);
  const { access, loading: moduleAccessLoading, isPro } = useModuleAccess();
  const isUploadBlockedForFreePlan = !moduleAccessLoading && Boolean(access) && !isPro();

  const { deleteAttachment } = useAttachments(chatId ?? null);
  
  const {
    sendMessage: socketSendMessage,
    sendTyping: socketSendTyping,
    closeChat: socketCloseChat,
  } = useDashboardSocket({
    chatId: chatId ?? null,
    propertyId: propertyId ?? null,
  
    onMessage: (msg) => {
      if (!chatIdsMatch(msg.chatId, chatId)) return;
  
      const newMessage: DashboardMessage = {
        id: msg.id,
        role:
          msg.senderType === "VISITOR"
            ? "visitor"
            : msg.senderType === "BOT"
            ? "bot"
            : "agent",
        text: msg.text || "",
        time: msg.createdAt
          ? new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
        createdAt: msg.createdAt,
        editedAt: (msg as any).editedAt,
        metadata: (msg as any).metadata,
        buttons: (msg as any).buttons,
        attachments:
          (msg as any).attachments &&
          Array.isArray((msg as any).attachments) &&
          (msg as any).attachments.length > 0
            ? (msg as any).attachments.map((att: any) => ({
                id: att.id,
                fileName: att.fileName,
                fileType: att.fileType,
                fileSize: att.fileSize,
                fileUrl: att.fileUrl,
                thumbnailUrl: att.thumbnailUrl,
              }))
            : [],
      };
  
      setMessages((prev) => mergeMessages(prev, [newMessage]));
    },
  
    onVisitorMessage: (msg) => {
      if (!chatIdsMatch(msg.chatId, chatId)) return;
  
      const newMessage: DashboardMessage = {
        id: msg.id,
        role: "visitor",
        text: msg.text || "",
        time: msg.createdAt
          ? new Date(msg.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
        createdAt: msg.createdAt,
        editedAt: (msg as any).editedAt,
        metadata: (msg as any).metadata,
        buttons: (msg as any).buttons,
        attachments:
          (msg as any).attachments &&
          Array.isArray((msg as any).attachments) &&
          (msg as any).attachments.length > 0
            ? (msg as any).attachments.map((att: any) => ({
                id: att.id,
                fileName: att.fileName,
                fileType: att.fileType,
                fileSize: att.fileSize,
                fileUrl: att.fileUrl,
                thumbnailUrl: att.thumbnailUrl,
              }))
            : [],
      };
  
      setMessages((prev) => mergeMessages(prev, [newMessage]));
    },
  
    onTyping: (data) => {
      if (chatIdsMatch(data.chatId, chatId) && data.senderType === "VISITOR") {
        setIsTyping(data.isTyping);
      } else if (chatIdsMatch(data.chatId, chatId) && data.senderType !== "VISITOR") {
        setIsTyping(false);
      }
    },
  
    onVisitorStatus: (data) => {
      if (chatIdsMatch(data.chatId, chatId)) {
        // Always update status from socket events - these are real-time and take precedence
        logger.log("[dashboard] Visitor status update:", { chatId: data.chatId, status: data.status });
        setStatus(data.status);
      }
    },
  
    onChatClosed: (data) => {
      if (chatIdsMatch(data.chatId, chatId)) {
        setStatus("offline");
        setChatEnded(true);
      }
    },

    onChatReopened: (data) => {
      if (chatIdsMatch(data.chatId, chatId)) {
        setChatEnded(false);
      }
    },
  
    onMessageEdited: (data) => {
      if (!chatIdsMatch(data.chatId, chatId)) return;
  
      setMessages((prev) =>
        prev.map((m) =>
          m.id === data.id
            ? {
                ...m,
                text: data.text || m.text,
                editedAt: data.editedAt
                  ? typeof data.editedAt === "string"
                    ? data.editedAt
                    : new Date(data.editedAt).toISOString()
                  : m.editedAt,
              }
            : m
        )
      );
    },
  });

  useEffect(() => {
    const loadUserRole = async () => {
      try {
        const result = await getCurrentUser();
        if (result.data) {
          const role = result.data.role?.toUpperCase() || "";
          setCurrentUserRole(role === "VISITOR" ? "visitor" : "agent");
        }
      } catch (err) {
        logger.error("[dashboard] Failed to load user role", err);
        setCurrentUserRole("agent");
      }
    };
    void loadUserRole();
  }, []);

  // Clear all chat state immediately when property changes
  // This ensures messages don't persist when switching properties
  useEffect(() => {
    if (!selectedPropertyId || !chatId) return;
    
    // If we have a propertyId that doesn't match the selected property, clear everything and redirect
    if (propertyId && propertyId !== selectedPropertyId) {
      logger.log("[dashboard] Property changed - clearing chat state and redirecting", {
        oldPropertyId: propertyId,
        newPropertyId: selectedPropertyId,
        chatId: chatId,
      });
      // Clear all state immediately
      setMessages([]);
      setVisitorName("Visitor");
      setVisitorDisplayName(null);
      setVisitorFullName(null);
      setPropertyName(undefined);
      setStatus("offline");
      setVisitorInfo(null);
      setIsTyping(false);
      setRating(null);
      setChatEnded(false);
      setPropertyId(null);
      setError(null);
      setPagination({
        nextCursor: null,
        hasMore: false,
        loadingMore: false,
        limit: 50,
      });
      // Redirect to chats list - the list page will show "No chats yet" if needed
      router.push("/dashboard/chats");
      return;
    }
    
    // Even if propertyId isn't set yet, if selectedPropertyId changes and we're on a detail page,
    // we should clear messages immediately to prevent stale data from showing.
    // This handles the case where user switches to a property with no chats.
    // We'll let the loadChat effect handle the actual redirect after it tries to load.
    if (propertyId === null) {
      logger.log("[dashboard] Property changed - clearing messages immediately to prevent stale data", {
        newPropertyId: selectedPropertyId,
        chatId: chatId,
      });
      // Clear all state immediately - this prevents old messages from showing
      setMessages([]);
      setVisitorName("Visitor");
      setVisitorDisplayName(null);
      setVisitorFullName(null);
      setPropertyName(undefined);
      setStatus("offline");
      setVisitorInfo(null);
      setIsTyping(false);
      setRating(null);
      setChatEnded(false);
      setError(null);
      setPagination({
        nextCursor: null,
        hasMore: false,
        loadingMore: false,
        limit: 50,
      });
    }
  }, [selectedPropertyId, chatId, propertyId, router]);

  useEffect(() => {
    if (!chatId) return;
  
    const loadChat = async () => {
      const startProperty = selectedPropertyIdRef.current;
  
      try {
        setLoading(true);
        setError(null);
        setMessages([]);
  
        const result = await authGet<{
          chat: any;
          visitor: any;
          messages: any[];
          messagesPagination?: {
            nextCursor: string | null;
            hasMore: boolean;
            limit: number;
          };
          rating?: { rating: string; comment?: string | null; createdAt: string } | null;
        }>(`/api/chats/${chatId}`);

        // property changed while request was in-flight
        if (selectedPropertyIdRef.current !== startProperty) {
          router.replace("/dashboard/chats");
          return;
        }

        if (result.error || !result.data) {
          // Redirect to chats page instead of showing error UI
          router.replace("/dashboard/chats");
          return;
        }

        const chat = result.data.chat;

        const st = chat?.status?.toLowerCase() ?? "";
        setChatEnded(
          (st === "closed" || st === "archived") &&
            chat &&
            !isEffectivelyActiveChat(chat)
        );

        // chat does not belong to selected property
        if (startProperty && chat?.propertyId && chat.propertyId !== startProperty) {
          router.replace("/dashboard/chats");
          return;
        }

        // safe to set now (won't re-trigger effect since propertyId removed from deps)
        if (chat?.propertyId) setPropertyId(chat.propertyId);

        // Set initial status based on API response
        // IMPORTANT: Default to offline - only show online when socket events confirm it
        // This prevents showing stale "online" status when visitor is actually offline
        if (chat?.isOnline === true) {
          // Only set to online if explicitly true from API
          // Socket events will update this in real-time
          setStatus("online");
        } else {
          // Default to offline for safety - socket events will update if visitor is actually online
          setStatus("offline");
        }

        // Set visitor name
        if (chat?.sessionId) {
          setVisitorName(chat.sessionId);
        }
        setVisitorDisplayName(chat?.visitorName ?? null);
        setVisitorFullName(chat?.visitorFullName ?? chat?.lead?.fullName ?? null);

        // Set property name from context
        if (selectedProperty?.name) {
          setPropertyName(selectedProperty.name);
        }

        // Set visitor info
        if (result.data.visitor) {
          setVisitorInfo({
            url: result.data.visitor.url || null,
            referrer: result.data.visitor.referrer || null,
            userAgent: result.data.visitor.userAgent || null,
            device: result.data.visitor.device || null,
            browser: result.data.visitor.browser || null,
            country: result.data.visitor.country || null,
            ipAddress: result.data.visitor.ipAddress || null,
          });
        }

        // Set rating if available
        if (result.data.rating) {
          setRating(result.data.rating);
        }
  
        // map messages...
        const msgs = result.data.messages ?? [];
        const mapped: DashboardMessage[] = msgs
          .filter((m: any) => m?.id)
          .map((m: any): DashboardMessage => ({
            id: m.id,
            role: m.senderType === "VISITOR" ? "visitor" : m.senderType === "BOT" ? "bot" : "agent",
            text: m.text || "",
            time: m.createdAt
              ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            createdAt: m.createdAt,
            editedAt: m.editedAt,
            metadata: m.metadata,
            buttons: m.buttons,
            attachments: Array.isArray(m.attachments)
              ? m.attachments.map((att: any) => ({
                  id: att.id,
                  fileName: att.fileName,
                  fileType: att.fileType,
                  fileSize: att.fileSize,
                  fileUrl: att.fileUrl,
                  thumbnailUrl: att.thumbnailUrl,
                }))
              : [],
          }));
  
        // final stale guard
        if (selectedPropertyIdRef.current !== startProperty) {
          router.replace("/dashboard/chats");
          return;
        }
  
        setMessages(mapped);
        setPagination({
          nextCursor: result.data.messagesPagination?.nextCursor ?? null,
          hasMore: result.data.messagesPagination?.hasMore ?? false,
          loadingMore: false,
          limit: result.data.messagesPagination?.limit ?? 50,
        });
        setError(null);
      } catch {
        // Redirect to chats page instead of showing error UI
        router.replace("/dashboard/chats");
      } finally {
        setLoading(false);
      }
    };
  
    void loadChat();
  }, [chatId, selectedPropertyId, router, selectedProperty?.name]);
  
  const loadMoreMessages = async () => {
    if (!chatId || pagination.loadingMore || !pagination.hasMore || !pagination.nextCursor) {
      return;
    }

    try {
      setPagination((prev) => ({ ...prev, loadingMore: true }));

      const result = await authGet<{
        messages: any[];
        nextCursor: string | null;
        hasMore: boolean;
        limit: number;
      }>(
        `/api/chats/${chatId}/messages?limit=${pagination.limit}&cursor=${encodeURIComponent(pagination.nextCursor)}`
      );

      if (result.error || !result.data) {
        logger.error("[dashboard] Failed to load more messages:", result.error);
        setPagination((prev) => ({ ...prev, loadingMore: false }));
        return;
      }

      const mapped: DashboardMessage[] = (result.data.messages || [])
        .filter((m: any) => m?.id)
        .map((m: any) => ({
          id: m.id,
          role:
            m.senderType === "VISITOR"
              ? "visitor"
              : m.senderType === "BOT"
              ? "bot"
              : "agent",
          text: m.text || "",
          time: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }) : new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          createdAt: m.createdAt,
          editedAt: m.editedAt,
          metadata: m.metadata,
          buttons: m.buttons,
          attachments: (m.attachments && Array.isArray(m.attachments) && m.attachments.length > 0)
            ? m.attachments.map((att: any) => ({
                id: att.id,
                fileName: att.fileName,
                fileType: att.fileType,
                fileSize: att.fileSize,
                fileUrl: att.fileUrl,
                thumbnailUrl: att.thumbnailUrl,
              }))
            : [],
        }));

      setMessages((prev) => mergeMessages(mapped, prev));

      setPagination({
        nextCursor: result.data.nextCursor,
        hasMore: result.data.hasMore,
        loadingMore: false,
        limit: result.data.limit ?? pagination.limit,
      });
    } catch (err) {
      logger.error("[dashboard] Failed to load more messages:", err);
      setPagination((prev) => ({ ...prev, loadingMore: false }));
    }
  };

  const handleSend = async (text: string, files?: File[]): Promise<string | null> => {
    if (!chatId || chatEnded) return null;

    const hasFiles = Array.isArray(files) && files.length > 0;

    if (!hasFiles) {
      const sent = socketSendMessage(text, chatId);
      if (sent) {
        return null;
      }
    }

    const tempMessage: DashboardMessage = {
      id: `temp-${Date.now()}`,
      role: "agent",
      text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, tempMessage]);

    try {
      const result = await authJson<{
        id: string;
        text: string;
        createdAt: string;
        attachments?: any[];
      }>("/api/messages", "POST", {
        chatId,
        text,
        senderType: "AGENT",
      });

      if (result.data) {
        const messageId = result.data.id;
        const confirmedMessage: DashboardMessage = {
          id: result.data.id,
          role: "agent",
          text: result.data.text,
          time: new Date(result.data.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          attachments: result.data.attachments || [],
        };

        setMessages((prev) => {
          const withoutTemp = prev.filter((m) => m.id !== tempMessage.id);
          return mergeMessages(withoutTemp, [confirmedMessage]);
        });
        return messageId;
      }

      setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
      if (result.error) {
        logger.error("[dashboard] Failed to send message:", result.error);
      }
    } catch (err) {
      logger.error("[dashboard] Failed to send message", err);
      setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
    }

    return null;
  };

  const handleEditMessage = async (messageId: string, text: string) => {
    try {
      const result = await authJson<{ text: string; editedAt?: string | Date }>(
        `/api/messages/${messageId}/edit`,
        "PATCH",
        { text }
      );

      if (result.error) {
        logger.error("[dashboard] Failed to edit message:", result.error);
        throw new Error(result.error);
      }

      if (result.data) {
        logger.log("[dashboard] Edit message response:", result.data);
        
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  text: result.data!.text || m.text,
                  editedAt: result.data!.editedAt 
                    ? (typeof result.data!.editedAt === 'string' 
                        ? result.data!.editedAt 
                        : new Date(result.data!.editedAt).toISOString())
                    : m.editedAt,
                }
              : m
          )
        );
      } else {
        logger.error("[dashboard] No data in edit response:", result);
        throw new Error("No data received from server");
      }
    } catch (err) {
      logger.error("[dashboard] Failed to edit message", err);
      throw err;
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    const success = await deleteAttachment(attachmentId);
    if (success) {
      const result = await authGet<{
        chat: any;
        visitor: any;
        messages: any[];
        total?: number;
        page?: number;
        limit?: number;
      }>(`/api/chats/${chatId}`);
      
      if (result.data) {
        const msgs = result.data.messages || [];
        const mapped: DashboardMessage[] = msgs.map((m: any) => ({
          id: m.id,
          role:
            m.senderType === "VISITOR"
              ? "visitor"
              : m.senderType === "BOT"
              ? "bot"
              : "agent",
          text: m.text,
          time: new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          metadata: m.metadata,
          buttons: m.buttons,
          attachments: m.attachments?.map((att: any) => ({
            id: att.id,
            fileName: att.fileName,
            fileType: att.fileType,
            fileSize: att.fileSize,
            fileUrl: att.fileUrl,
            thumbnailUrl: att.thumbnailUrl,
          })) || [],
        }));
        setMessages(mapped);
      }
    }
  };

  const handleBack = () => {
    router.push("/dashboard/chats");
  };

  // Redirect to chats page if chatId is not available
  useEffect(() => {
    if (!chatId) {
      router.replace("/dashboard/chats");
    }
  }, [chatId, router]);

  // Redirect to chats page if there's an error
  useEffect(() => {
    if (error) {
      router.replace("/dashboard/chats");
    }
  }, [error, router]);

  // Don't render anything while redirecting
  if (!chatId || error) {
    return null;
  }

  return (
    <main className="flex h-full min-h-0 flex-col overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      {loading && (
        <div className="hidden shrink-0 justify-end px-4 pb-2 pt-4 sm:flex sm:px-6 sm:pb-3 sm:pt-4">
          <span className="text-xs sm:text-sm text-slate-500">Loading conversation…</span>
        </div>
      )}

      {rating && (
        <div className="mx-4 mb-3 hidden shrink-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:mx-6 sm:mb-4 sm:block sm:p-4">
          <div className="flex items-start gap-2 sm:gap-3">
            <div
              className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
              style={{ backgroundColor: "var(--color-warning)" }}
            >
              <svg
                className="h-4 w-4 sm:h-5 sm:w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
                <span className="text-xs sm:text-sm font-semibold text-slate-900">Chat Rating</span>
                <span className="text-[10px] sm:text-xs text-slate-500">
                  ({new Date(rating.createdAt).toLocaleDateString()})
                </span>
              </div>
              <div className="flex items-center gap-0.5 sm:gap-1 mb-1.5 sm:mb-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const ratingMap: Record<string, number> = {
                    POOR: 1,
                    FAIR: 2,
                    GOOD: 3,
                    VERY_GOOD: 4,
                    EXCELLENT: 5,
                  };
                  const ratingValue = ratingMap[rating.rating] || 0;
                  return (
                    <svg
                      key={star}
                      className={`h-3 w-3 sm:h-4 sm:w-4 ${
                        star <= ratingValue ? "text-yellow-400" : "text-slate-300"
                      }`}
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  );
                })}
                <span className="ml-0.5 sm:ml-1 text-[10px] sm:text-xs font-medium text-slate-700">
                  {rating.rating.replace("_", " ")}
                </span>
              </div>
              {rating.comment && (
                <p className="text-xs sm:text-sm text-slate-600 mt-1 sm:mt-2 italic line-clamp-2">
                  "{rating.comment}"
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="h-full bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          <ChatWindow
            visitorName={visitorName}
            visitorDisplayName={visitorDisplayName}
            visitorFullName={visitorFullName}
            propertyName={propertyName}
            status={status}
            messages={messages}
            onSend={handleSend}
            isTyping={isTyping}
            visitorInfo={visitorInfo}
            onDeviceInfo={() => setIsDeviceInfoOpen(true)}
            onEndChat={() => {
              if (chatId) {
                socketCloseChat(chatId);
              }
            }}
            chatEnded={chatEnded}
            chatId={chatId}
            onDeleteAttachment={handleDeleteAttachment}
            canDeleteAttachments={true}
            onTyping={(isTyping) => {
              if (chatId) {
                socketSendTyping(chatId, isTyping);
              }
            }}
            onAttachmentsUploaded={async (messageId: string) => {
              try {
                const result = await authGet<Array<{
                  id: string;
                  fileName: string;
                  fileType: string;
                  fileSize: number;
                  fileUrl: string;
                  thumbnailUrl?: string | null;
                }>>(`/api/attachments/message/${messageId}`);
                
                if (result.data) {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === messageId
                        ? {
                            ...m,
                            attachments: result.data?.map((att) => ({
                              id: att.id,
                              fileName: att.fileName,
                              fileType: att.fileType,
                              fileSize: att.fileSize,
                              fileUrl: att.fileUrl,
                              thumbnailUrl: att.thumbnailUrl,
                            })) || [],
                          }
                        : m
                    )
                  );
                }
              } catch (err) {
                logger.error("[dashboard] Failed to refresh message after attachment upload", err);
              }
            }}
            onEditMessage={handleEditMessage}
            currentUserRole={currentUserRole}
            onLoadMore={pagination.hasMore ? loadMoreMessages : undefined}
            loadingMore={pagination.loadingMore}
            onBack={handleBack}
            uploadDisabled={isUploadBlockedForFreePlan}
            uploadDisabledMessage="Upgrade to Pro plan to upload files"
          />
        </div>
      </div>

      {/* Device Info Modal */}
      <VisitorInfoModal
        isOpen={isDeviceInfoOpen}
        onClose={() => setIsDeviceInfoOpen(false)}
        visitorInfo={visitorInfo}
      />
    </main>
  );
}
