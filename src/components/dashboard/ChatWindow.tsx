import { useEffect, useRef, useCallback, useState, useMemo } from "react";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { ChatInputBox } from "./ChatInputBox";
import { ChatHeader } from "./ChatHeader";
import { EndChatConfirmModal } from "./EndChatConfirmModal";
import { mergeMessages } from "@/utils/messageMerge";
import { getSessionInitials } from "@/utils/sessionUtils";
import { ChevronDown } from "lucide-react";

export type DashboardMessage = {
  id: string;
  role: "visitor" | "agent" | "bot";
  text: string;
  time: string;
  createdAt?: string;
  editedAt?: string;
  attachments?: Array<{
    id: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    fileUrl: string;
    thumbnailUrl?: string | null;
  }>;
  metadata?: any;
  buttons?: Array<{
    id: string;
    label: string;
    value: string;
    type: string;
    url?: string | null;
    payload?: string | null;
    order: number;
  }>;
};

export interface ChatWindowProps {
  visitorName: string;
  visitorDisplayName?: string | null;
  visitorFullName?: string | null;
  propertyName?: string;
  status: "online" | "offline";
  assignedAgentId?: string | null;
  assignedAgentLabel?: string | null;
  defaultAgentId?: string | null;
  defaultAgentLabel?: string | null;
  aiEnabledForUnassigned?: boolean;
  assignmentOptions?: Array<{
    id: string;
    label: string;
    availabilityStatus: string;
    currentChats: number;
    maxChats: number;
    hasCapacity: boolean;
    hasPropertyAccess: boolean;
  }>;
  allowUnassign?: boolean;
  onAssignAgent?: (agentId: string | null) => void;
  assigningAgent?: boolean;
  assignmentDisabled?: boolean;
  messages: DashboardMessage[];
  onSend: (text: string, files?: File[]) => Promise<string | null>;
  isTyping: boolean;
  visitorInfo?: {
    device?: string | null;
    ip?: string | null;
    location?: string | null;
    [key: string]: any;
  } | null;
  onDeviceInfo?: () => void;
  onEndChat?: () => void;
  /** Conversation closed in the system — read-only for agents. */
  chatEnded?: boolean;
  chatId?: string | null;
  onDeleteAttachment?: (attachmentId: string) => Promise<void>;
  canDeleteAttachments?: boolean;
  onAttachmentsUploaded?: (messageId: string) => void;
  onTyping?: (isTyping: boolean) => void;
  onEditMessage?: (messageId: string, text: string) => Promise<void>;
  currentUserRole?: "agent" | "visitor";
  onLoadMore?: () => void;
  loadingMore?: boolean;
  totalMessages?: number;
  onBack?: () => void;
  uploadDisabled?: boolean;
  uploadDisabledMessage?: string;
  /** Additional UI-only lock for composer (e.g. chat assigned to another agent). */
  composerDisabled?: boolean;
  composerDisabledMessage?: string;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const ChatWindow: React.FC<ChatWindowProps> = ({
  visitorName,
  visitorDisplayName,
  visitorFullName,
  propertyName,
  status,
  assignedAgentId,
  assignedAgentLabel,
  defaultAgentId,
  defaultAgentLabel,
  aiEnabledForUnassigned = false,
  assignmentOptions = [],
  allowUnassign = true,
  onAssignAgent,
  assigningAgent = false,
  assignmentDisabled = false,
  messages,
  onSend,
  isTyping,
  onDeviceInfo,
  onEndChat,
  chatEnded = false,
  chatId,
  onDeleteAttachment,
  canDeleteAttachments = false,
  onAttachmentsUploaded,
  onTyping,
  onEditMessage,
  currentUserRole,
  onLoadMore,
  loadingMore = false,
  totalMessages = 0,
  onBack,
  uploadDisabled = false,
  uploadDisabledMessage = "Upgrade to Pro plan to upload files",
  composerDisabled = false,
  composerDisabledMessage = "This chat is assigned to another agent",
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const previousMessageCountRef = useRef<number>(0);
  const scrollRestoreRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);
  const loadMoreRequestedRef = useRef(false);
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(true);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [endChatConfirmOpen, setEndChatConfirmOpen] = useState(false);

  const renderedMessages = useMemo(() => mergeMessages([], messages), [messages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    const currentCount = renderedMessages.length;
    const previousCount = previousMessageCountRef.current;
    if (currentCount > previousCount && !loadingMore && shouldScrollToBottom) {
      setTimeout(() => scrollToBottom(), 100);
    }
    previousMessageCountRef.current = currentCount;
  }, [renderedMessages.length, loadingMore, shouldScrollToBottom, scrollToBottom]);

  useEffect(() => {
    if (isTyping) scrollToBottom();
  }, [isTyping, scrollToBottom]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      const isNearBottom = distanceFromBottom < 100;
      setShouldScrollToBottom(isNearBottom);
      setShowScrollBtn(!isNearBottom && renderedMessages.length > 0);

      if (
        onLoadMore &&
        !loadingMore &&
        !loadMoreRequestedRef.current &&
        scrollTop < 80
      ) {
        loadMoreRequestedRef.current = true;
        scrollRestoreRef.current = {
          scrollHeight: container.scrollHeight,
          scrollTop: container.scrollTop,
        };
        onLoadMore();
      }
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [renderedMessages.length, onLoadMore, loadingMore]);

  useEffect(() => {
    if (loadingMore) return;
    loadMoreRequestedRef.current = false;

    const container = messagesContainerRef.current;
    const restore = scrollRestoreRef.current;
    if (!container || !restore) return;

    const heightDelta = container.scrollHeight - restore.scrollHeight;
    if (heightDelta > 0) {
      container.scrollTop = restore.scrollTop + heightDelta;
    }
    scrollRestoreRef.current = null;
  }, [loadingMore, renderedMessages.length]);

  useEffect(() => {
    if (chatEnded) setEndChatConfirmOpen(false);
  }, [chatEnded]);

  const requestEndChat = onEndChat && !chatEnded ? () => setEndChatConfirmOpen(true) : undefined;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0">
        <ChatHeader
          visitorName={visitorName}
          visitorDisplayName={visitorDisplayName}
          status={status}
          propertyName={propertyName}
          assignedAgentId={assignedAgentId}
          assignedAgentLabel={assignedAgentLabel}
          defaultAgentId={defaultAgentId}
          defaultAgentLabel={defaultAgentLabel}
          aiEnabledForUnassigned={aiEnabledForUnassigned}
          assignmentOptions={assignmentOptions}
          allowUnassign={allowUnassign}
          onAssignAgent={onAssignAgent}
          assigningAgent={assigningAgent}
          assignmentDisabled={assignmentDisabled}
          onDeviceInfo={onDeviceInfo}
          onEndChat={requestEndChat}
          chatEnded={chatEnded}
          onBack={onBack}
        />
      </div>

      {/* Messages area */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={messagesContainerRef}
          className="h-full overflow-y-auto px-4 py-5 sm:px-6 custom-scrollbar"
          style={{
            background:
              "radial-gradient(circle at 20% 50%, rgba(45,104,196,0.02) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(74,147,235,0.03) 0%, transparent 60%), #F8FAFC",
          }}
        >
          {renderedMessages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
                  <svg className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-[15px] font-semibold text-slate-700">No messages yet</h3>
                <p className="mt-1 text-[13px] text-slate-400">Start chatting with {visitorName}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Load more button */}
              {onLoadMore && (
                <div className="flex justify-center pb-1">
                  <button
                    onClick={() => {
                      const container = messagesContainerRef.current;
                      if (container) {
                        scrollRestoreRef.current = {
                          scrollHeight: container.scrollHeight,
                          scrollTop: container.scrollTop,
                        };
                      }
                      onLoadMore();
                    }}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-semibold text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-700 hover:shadow disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loadingMore ? (
                      <>
                        <svg className="h-3.5 w-3.5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Loading...
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5 rotate-180" />
                        Load older
                        {totalMessages > 0 && (
                          <span className="font-normal text-slate-400">
                            ({renderedMessages.length}/{totalMessages})
                          </span>
                        )}
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Messages */}
              {renderedMessages.map((m) => (
                <ChatMessageBubble
                  key={m.id}
                  messageId={m.id}
                  role={m.role}
                  message={m.text}
                  time={m.time}
                  createdAt={m.createdAt}
                  editedAt={m.editedAt}
                  attachments={m.attachments?.map((att) => ({
                    id: att.id,
                    name: att.fileName,
                    url: att.fileUrl
                      ? att.fileUrl.startsWith("http://") || att.fileUrl.startsWith("https://")
                        ? att.fileUrl
                        : att.fileUrl.startsWith("/")
                        ? `${BACKEND_URL}${att.fileUrl}`
                        : "#"
                      : "#",
                    type: att.fileType,
                    size: att.fileSize,
                    thumbnailUrl: att.thumbnailUrl
                      ? att.thumbnailUrl.startsWith("http://") || att.thumbnailUrl.startsWith("https://")
                        ? att.thumbnailUrl
                        : att.thumbnailUrl.startsWith("/")
                        ? `${BACKEND_URL}${att.thumbnailUrl}`
                        : null
                      : null,
                  }))}
                  onDeleteAttachment={onDeleteAttachment}
                  canDelete={canDeleteAttachments && (m.role === "agent" || m.role === "bot")}
                  onEditMessage={onEditMessage}
                  currentUserRole={currentUserRole}
                  visitorName={visitorName}
                  visitorFullName={visitorFullName}
                  metadata={m.metadata}
                  buttons={m.buttons}
                />
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex items-end gap-2">
                  <div
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold text-white shadow-sm"
                    style={{ backgroundColor: "var(--color-primary)" }}
                  >
                    {getSessionInitials(visitorName)}
                  </div>
                  <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1">
                      {[0, 0.2, 0.4].map((delay, i) => (
                        <span
                          key={i}
                          className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce"
                          style={{ animationDelay: `${delay}s` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Scroll to bottom FAB */}
        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60 transition-all hover:bg-slate-50 hover:shadow-xl"
            aria-label="Scroll to bottom"
          >
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </button>
        )}
      </div>

      {/* Input */}
      <div className="shrink-0">
        <ChatInputBox
          onSend={onSend}
          disabled={status === "offline" || chatEnded || composerDisabled}
          placeholder={
            chatEnded
              ? "This conversation has ended"
              : status === "offline"
                ? "Visitor is offline — messages cannot be sent"
                : composerDisabled
                  ? composerDisabledMessage
                : "Type your message..."
          }
          chatId={chatId}
          onAttachmentsUploaded={onAttachmentsUploaded}
          onTyping={onTyping}
          uploadDisabled={uploadDisabled || composerDisabled}
          uploadDisabledMessage={uploadDisabledMessage}
        />
      </div>

      {endChatConfirmOpen && onEndChat && (
        <EndChatConfirmModal
          onCancel={() => setEndChatConfirmOpen(false)}
          onConfirm={() => {
            onEndChat();
            setEndChatConfirmOpen(false);
          }}
        />
      )}
    </div>
  );
};
