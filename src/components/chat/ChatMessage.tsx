import React, { useState, useEffect, useMemo } from "react";
import { ChatMessage as ChatMessageType } from "./types";
import Link from "next/link";
import Image from "next/image";
import { sanitizeHtml } from "@/utils/sanitize";
import { logger } from "@/utils/logger";
import { filterVisibleQuickReplies } from "../ChatWidget/utils/quickReplySuppression";
import { QuickRepliesList } from "./QuickRepliesList";

interface ChatMessageProps {
  message: ChatMessageType;
  onQuickReplyClick?: (
    message: string,
    messageId?: string,
    buttonLabel?: string,
    quickReplyId?: string
  ) => void;
  allowQuickReplies?: boolean;
  agentAssigned?: boolean;
  agentName?: string | null;
  chatbotName?: string | null;
  isPro?: boolean;
  onEditMessage?: (messageId: string, text: string) => Promise<void>;
  currentUserRole?: "visitor" | "agent";
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  rightMessageBackgroundColor?: string | null;
  rightMessageTextColor?: string | null;
  widgetKey?: string;
}

// Memoized formatSize function outside component
const formatSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
};

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const isAttachmentPlaceholder = (text?: string | null): boolean => {
  if (!text) return false;
  const normalized = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return normalized === "file attachment";
};

// Format time as "HH:MM" (e.g., "11:39")
const formatTime = (date?: Date): string => {
  if (!date) {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  }

  const messageDate = new Date(date);
  const hours = messageDate.getHours().toString().padStart(2, "0");
  const minutes = messageDate.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
};

// Generate avatar initials
const getAvatarInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

export const ChatMessage = React.memo(function ChatMessage({
  message,
  onQuickReplyClick,
  allowQuickReplies = true,
  agentAssigned = false,
  agentName = null,
  onEditMessage,
  currentUserRole = "visitor",
  primaryColor = "#292555",
  textColor = "#ffffff",
  leftMessageBackgroundColor = null,
  leftMessageTextColor = null,
  rightMessageBackgroundColor = null,
  rightMessageTextColor = null,
  widgetKey,
}: ChatMessageProps) {
  if (
    !message.role ||
    (message.role !== "visitor" && message.role !== "bot" && message.role !== "agent")
  ) {
    logger.warn("[ChatMessage] Invalid or missing role:", message.role, message);
  }

  const isVisitor = message.role === "visitor";
  const isBot = message.role === "bot";
  const isAgent = message.role === "agent";
  const visibleMessage = message.displayText ?? message.message;
  const hasVisibleMessage =
    Boolean(visibleMessage?.trim()) && !isAttachmentPlaceholder(visibleMessage);

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(visibleMessage);
  const [canEditDelete, setCanEditDelete] = useState(true);

  // Check if message is a thank message (by ID only, not content to avoid false positives)
  const isThankMessage = message.id === "thanks-message" || message.id === "bot-lead-thanks";
  const visibleQuickReplies = filterVisibleQuickReplies(message.quickReplies, widgetKey) || [];

  // Show quick replies for bot messages when agent is not assigned, and not for thank messages
  const showQuickReplies =
    allowQuickReplies &&
    isBot &&
    !agentAssigned &&
    visibleQuickReplies.length > 0 &&
    !isThankMessage;

  // Get sender name based on role and context
  const senderName = isVisitor
    ? "You"
    : isBot
      ? "AI Agent"  // Always show "AI Agent" for bot/AI messages
      : isAgent
        ? (message.senderName || agentName || "Agent")
        : "Agent";

  // Check if message can be edited (within 1 minute)
  useEffect(() => {
    if (!message.createdAt) {
      setCanEditDelete(false);
      return;
    }

    const checkTime = () => {
      const now = new Date();
      const created = new Date(message.createdAt!);
      const ageInSeconds = (now.getTime() - created.getTime()) / 1000;
      const ONE_MINUTE = 60;
      setCanEditDelete(ageInSeconds <= ONE_MINUTE);
    };

    checkTime();
    const interval = setInterval(checkTime, 1000); // Check every second

    return () => clearInterval(interval);
  }, [message.createdAt]);

  // Determine if current user can edit this message
  const canUserEdit = useMemo(() => {
    if (!currentUserRole) return false;

    // Agent can only edit their own agent messages
    if (currentUserRole === "agent") {
      return isAgent && canEditDelete;
    }

    // Visitor can only edit their own visitor messages
    if (currentUserRole === "visitor") {
      return isVisitor && canEditDelete;
    }

    return false;
  }, [currentUserRole, isAgent, isVisitor, canEditDelete]);

  if (message.id.startsWith("conv-divider-")) {
    return (
      <div className="my-4 flex items-center gap-3 px-1">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {message.message}
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>
    );
  }

  const handleEdit = async () => {
    if (!onEditMessage || !editText.trim()) return;

    try {
      await onEditMessage(message.id, editText.trim());
      setIsEditing(false);
    } catch (err) {
      logger.error("Failed to edit message:", err);
    }
  };


  // Get avatar info – use widget primary color for all bot/agent avatars (no purple)
  const avatarInitials = getAvatarInitials(senderName);
  const messageDate = message.createdAt ? new Date(message.createdAt) : new Date();
  const timeDisplay = formatTime(messageDate);

  return (
    <div className="mb-4 w-full">

      <div
        className={`flex gap-2 w-full ${isVisitor ? "justify-end" : "justify-start items-end"
          }`}
      >
        {/* Profile Picture - Only for agent/bot messages (left side) */}
        {!isVisitor && (
          <div className="relative shrink-0">
            <div
              className="h-8 w-8 rounded-xl flex items-center justify-center text-white text-xs font-semibold shadow-sm"
              style={{ backgroundColor: primaryColor }}
            >
              {avatarInitials}
            </div>
          </div>
        )}

        {/* Message bubble container */}
        <div className={`flex flex-col min-w-0 ${isVisitor ? "items-end" : "items-start"} ${showQuickReplies ? "w-full min-w-0" : "max-w-[85%] sm:max-w-[80%] md:max-w-[75%]"}`}>
          {/* Sender name and timestamp */}
          {!isVisitor && (
            <div className={`flex items-center gap-2 mb-1 flex-row`}>
              <span className="text-xs text-gray-600">{senderName}</span>
              <span className="text-xs text-gray-400">·</span>
              <span className="text-xs text-gray-400">{timeDisplay}</span>
            </div>
          )}
          {/* Timestamp for visitor messages */}
          {isVisitor && (
            <div className={`flex items-center gap-2 mb-1 flex-row`}>
              <span className="text-xs text-gray-400">{timeDisplay}</span>
            </div>
          )}

          <div className={`${isVisitor ? "w-fit max-w-full" : "w-fit max-w-full"} ${showQuickReplies ? "max-w-[85%] sm:max-w-[80%] md:max-w-[75%]" : ""}`}>
            {(() => {
              // Determine colors for right messages (visitor)
              const rightBgColor = rightMessageBackgroundColor || primaryColor;
              const rightTextColor = rightMessageTextColor || "#ffffff";

              // Determine colors for left messages (agent/bot)
              const leftBgColor = leftMessageBackgroundColor || primaryColor;
              const leftTextColor = leftMessageTextColor || textColor;

              return (
                <div
                  className="relative rounded-2xl px-4 py-3 text-sm leading-relaxed text-start group min-w-0 max-w-full shadow-sm"
                  style={{
                    ...(isVisitor
                      ? {
                        backgroundColor: rightBgColor,
                        color: rightTextColor,
                        borderRadius: "16px 16px 4px 16px",
                      }
                      : {
                        backgroundColor: leftBgColor,
                        color: leftTextColor,
                        borderRadius: "16px 16px 16px 4px",
                      }
                    )
                  }}
                >
                  {/* Bubble tail (kept INSIDE bubble to avoid clipping by rounded/overflow containers) */}
                  {isVisitor ? (
                    <span
                      className="pointer-events-none absolute bottom-1 right-1 h-3 w-3 rotate-45"
                      style={{
                        backgroundColor: rightBgColor,
                        borderBottomRightRadius: 3,
                      }}
                    />
                  ) : (
                    <span
                      className="pointer-events-none absolute bottom-1 left-1 h-3 w-3 rotate-45"
                      style={{
                        backgroundColor: leftBgColor,
                        borderBottomLeftRadius: 3,
                      }}
                    />
                  )}

                  {/* Edit icon - only show within 1 minute */}
                  {canUserEdit && !isEditing && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsEditing(true);
                      }}
                      className={`absolute top-2 ${isVisitor ? "left-2" : "right-2"} p-1.5 rounded-full transition-all z-10 ${isVisitor
                          ? "bg-white/10 hover:bg-white/20 text-white opacity-0 active:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          : "bg-white/80 hover:bg-white text-gray-600 opacity-0 active:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        }`}
                      title="Edit message"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  )}

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className={`w-full p-2 rounded border resize-none ${isVisitor ? "bg-white/10 border-white/20 text-white placeholder-white/50" : "bg-white border-gray-300"
                          }`}
                        rows={3}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleEdit}
                          className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${isVisitor ? "bg-white/20 hover:bg-white/30 text-white" : "bg-green-500 hover:bg-green-600 text-white"
                            }`}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            setEditText(visibleMessage);
                          }}
                          className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${isVisitor ? "bg-white/10 hover:bg-white/20 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                            }`}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Only show message text if it's not the generic attachment text */}
                      {hasVisibleMessage && (
                        <div
                          className="whitespace-pre-wrap break-words text-start min-w-0 max-w-full [&_p]:text-start [&_p]:mb-1 last:[&_p]:mb-0 [&_a]:break-words"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(visibleMessage) }}
                        />
                      )}
                      {message.editedAt && (
                        <span
                          className="text-[10px] italic"
                          style={{
                            color: isVisitor
                              ? (rightMessageTextColor ? `${rightMessageTextColor}80` : "rgba(255, 255, 255, 0.7)")
                              : (leftMessageTextColor ? `${leftMessageTextColor}80` : `${textColor}80`)
                          }}
                        >
                          {" "}(edited)
                        </span>
                      )}
                    </>
                  )}
                  {message.attachments && message.attachments.length > 0 && (
                    <div className={`flex flex-wrap gap-2 ${hasVisibleMessage ? "mt-2" : ""}`}>
                      {message.attachments.map((att, idx) => {
                        const isImage = att.fileType?.startsWith("image/");
                        const isPdf = att.fileType === "application/pdf";
                        const fileUrl = att.fileUrl
                          ? (att.fileUrl.startsWith("http://") || att.fileUrl.startsWith("https://")
                            ? att.fileUrl
                            : att.fileUrl.startsWith("/")
                              ? `${BACKEND_URL}${att.fileUrl}`
                              : "#")
                          : "#";
                        const thumbnailUrl = att.thumbnailUrl
                          ? (att.thumbnailUrl.startsWith("http://") || att.thumbnailUrl.startsWith("https://")
                            ? att.thumbnailUrl
                            : att.thumbnailUrl.startsWith("/")
                              ? `${BACKEND_URL}${att.thumbnailUrl}`
                              : null)
                          : null;

                        if (isImage && (thumbnailUrl || fileUrl)) {
                          return (
                            <Link
                              key={idx}
                              href={fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="block rounded-lg overflow-hidden border-2 border-gray-300 hover:border-gray-400 transition-all hover:shadow-lg cursor-pointer"
                            >
                              <Image
                                width={128}
                                height={128}
                                key={thumbnailUrl || fileUrl}
                                src={thumbnailUrl || fileUrl}
                                alt={att.fileName}
                                className="h-32 w-auto max-w-[200px] object-cover"
                              />
                            </Link>
                          );
                        }

                        // For PDFs, show clickable card with PDF icon
                        if (isPdf) {
                          return (
                            <Link
                              key={idx}
                              href={fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className={`inline-flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all border cursor-pointer hover:shadow-md ${isVisitor
                                  ? "bg-blue-400/30 text-blue-50 border-blue-300/40 hover:bg-blue-400/40"
                                  : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                                }`}
                            >
                              <svg
                                className="h-6 w-6 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                />
                              </svg>
                              <div className="flex flex-col min-w-0">
                                <span className={`truncate max-w-[150px] font-medium hover:underline ${isVisitor ? "text-blue-50" : "text-gray-700"
                                  }`}>
                                  {att.fileName}
                                </span>
                                <span className="text-xs opacity-75">{formatSize(att.fileSize)}</span>
                              </div>
                              <svg
                                className="h-4 w-4 shrink-0 ml-1 opacity-60"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                />
                              </svg>
                            </Link>
                          );
                        }

                        return (
                          <Link
                            key={idx}
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] transition-all border cursor-pointer hover:shadow-md ${isVisitor
                                ? "bg-blue-400/30 text-blue-50 border-blue-300/40 hover:bg-blue-400/40"
                                : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                              }`}
                          >
                            <svg
                              className="h-4 w-4 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                            <div className="flex flex-col min-w-0">
                              <span className={`truncate max-w-[80px] font-medium hover:underline ${isVisitor ? "text-blue-50" : "text-gray-700"
                                }`}>
                                {att.fileName}
                              </span>
                              <span className="text-[9px] opacity-75">{formatSize(att.fileSize)}</span>
                            </div>
                            <svg
                              className="h-3 w-3 shrink-0 ml-1 opacity-60"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                              />
                            </svg>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Quick Reply Buttons - shown outside message bubble on visitor side (right) */}
      {/* {showQuickReplies && (
         <div className="flex flex-wrap gap-2 mt-2 justify-end w-full min-w-0">
            {visibleQuickReplies.map((qr) => (
              <button
                key={qr.id}
                onClick={() =>
                  onQuickReplyClick?.(qr.message, message.id, qr.label, qr.id)
                }
                    className="rounded-full bg-white border border-blue-300 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 hover:border-blue-400 transition-colors"

              >
                {qr.label}
              </button>
            ))}
          </div>
        )} */}

      {showQuickReplies && !isVisitor && (
        <QuickRepliesList
          visibleQuickReplies={visibleQuickReplies}
          primaryColor={primaryColor}
          messageId={message.id}
          onQuickReplyClick={onQuickReplyClick}
        />
      )}
    </div>
  );
});

