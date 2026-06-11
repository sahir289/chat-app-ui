"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Modal } from "@/components/shared/Modal";
import Link from "next/link";
import Image from "next/image";
import { sanitizeHtml } from "@/utils/sanitize";
import { logger } from "@/utils/logger";
import { getSessionInitials } from "@/utils/sessionUtils";
import { getAvatarSolidBackground } from "@/utils/avatarTheme";
import { Edit3 } from "lucide-react";

type Role = "visitor" | "bot" | "agent";

interface ChatMessageBubbleProps {
  messageId: string;
  role: Role;
  message: string;
  time: string;
  createdAt?: string;
  editedAt?: string;
  attachments?: Array<{
    id?: string;
    name: string;
    url?: string;
    type?: string;
    size?: number;
    thumbnailUrl?: string | null;
  }>;
  onDeleteAttachment?: (attachmentId: string) => Promise<void>;
  canDelete?: boolean;
  onEditMessage?: (messageId: string, text: string) => Promise<void>;
  currentUserRole?: "agent" | "visitor";
  visitorName?: string;
  visitorFullName?: string | null;
  agentName?: string | null;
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
}

const formatSize = (bytes?: number): string => {
  if (!bytes) return "";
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

/**
 * Derive a short display label from a session ID.
 * e.g. "sess_ji0ufll64t_..." → "#JI0UFLL6"
 */
function shortVisitorLabel(sessionId?: string): string {
  if (!sessionId) return "Visitor";
  const clean = sessionId.replace(/[^a-z0-9]/gi, "").replace(/^sess/i, "");
  if (!clean) return "Visitor";
  return `#${clean.slice(0, 8).toUpperCase()}`;
}

export const ChatMessageBubble = React.memo<ChatMessageBubbleProps>(function ChatMessageBubble({
  messageId,
  role,
  message,
  time,
  createdAt,
  editedAt,
  attachments,
  onDeleteAttachment,
  canDelete = false,
  onEditMessage,
  currentUserRole,
  visitorName = "",
  visitorFullName,
  metadata,
  buttons,
}) {
  const isBot = role === "bot";
  const isAgent = role === "agent";
  const isVisitor = role === "visitor";

  const displayMessage = isVisitor && metadata?.quickReplyLabel
    ? metadata.quickReplyLabel
    : message;

  const hasVisibleMessage =
    Boolean(displayMessage?.trim()) && !isAttachmentPlaceholder(displayMessage);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message);
  const [canEditDelete, setCanEditDelete] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setEditText(message);
    }
  }, [message, isEditing]);

  const [viewingAttachment, setViewingAttachment] = useState<{
    name: string;
    url: string;
    type?: string;
  } | null>(null);

  const alignRight = isBot || isAgent;

  // Visitor avatar shows first 2 letters of session ID
  const visitorInitials = getSessionInitials(visitorName);

  // Visitor label shows short session ID instead of generic "Visitor"
  const senderName = isVisitor
    ? visitorFullName?.trim() || shortVisitorLabel(visitorName)
    : isAgent
    ? "You"
    : "AI Agent";

  useEffect(() => {
    if (!createdAt) {
      setCanEditDelete(false);
      return;
    }

    const checkTime = () => {
      const now = new Date();
      const created = new Date(createdAt);
      const ageInSeconds = (now.getTime() - created.getTime()) / 1000;
      setCanEditDelete(ageInSeconds <= 60);
    };

    checkTime();
    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  const canUserEdit = useMemo(() => {
    if (!currentUserRole) return false;
    if (currentUserRole === "agent") return isAgent && canEditDelete;
    if (currentUserRole === "visitor") return role === "visitor" && canEditDelete;
    return false;
  }, [currentUserRole, isAgent, role, canEditDelete]);

  const handleEdit = async () => {
    if (!onEditMessage || !editText.trim()) return;
    try {
      await onEditMessage(messageId, editText.trim());
      setIsEditing(false);
    } catch (err) {
      logger.error("Failed to edit message:", err);
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    if (!onDeleteAttachment || !attachmentId) return;
    setDeletingId(attachmentId);
    try {
      await onDeleteAttachment(attachmentId);
    } catch (err) {
      logger.error("Failed to delete attachment:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const bubbleClasses = alignRight
    ? isBot
      ? "bg-[var(--color-primary-dark)] text-white shadow-md shadow-slate-900/10"
      : "bg-[var(--color-primary)] text-white shadow-md shadow-slate-900/10"
    : "bg-white text-slate-800 shadow-sm ring-1 ring-slate-200/70";

  return (
    <div
      className={`group flex flex-col gap-0.5 ${alignRight ? "items-end" : "items-start"}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Sender label + time */}
      <div className={`flex items-center gap-1.5 px-1 mb-0.5 ${alignRight ? "flex-row-reverse" : "flex-row"}`}>
        <span className="font-mono text-[11px] font-semibold text-slate-500">{senderName}</span>
        <span className="text-[10.5px] text-slate-400">{time}</span>
        {editedAt && (
          <span className="text-[10px] italic text-slate-400">(edited)</span>
        )}
      </div>

      {/* Bubble row: avatar + bubble */}
      <div className={`flex items-end gap-2 max-w-[75%] sm:max-w-[68%] ${alignRight ? "flex-row-reverse" : "flex-row"}`}>
        {/* Small avatar */}
        <div
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold text-white shadow-sm"
          style={{
            backgroundColor: isBot
              ? "var(--color-primary-dark)"
              : isAgent
                ? "var(--color-primary)"
                : getAvatarSolidBackground(visitorName || "visitor"),
          }}
        >
          {isBot ? (
            <span className="text-[9px] font-bold">AI</span>
          ) : isAgent ? (
            <span className="text-[9px] font-bold">AG</span>
          ) : (
            <span className="text-[9px] font-bold leading-none">{visitorInitials}</span>
          )}
        </div>

        {/* Bubble */}
        <div className="relative min-w-0">
          <div
            className={`relative rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed transition-all duration-150 ${bubbleClasses} ${
              alignRight ? "rounded-br-md" : "rounded-bl-md"
            }`}
          >
            {/* Edit button */}
            {canUserEdit && !isEditing && isHovered && (
              <button
                onClick={() => setIsEditing(true)}
                className={`absolute top-1.5 ${alignRight ? "left-1.5" : "right-1.5"} flex items-center justify-center h-5 w-5 rounded-md transition-colors z-10 ${
                  alignRight
                    ? "bg-white/15 hover:bg-white/30 text-white"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-500"
                }`}
                title="Edit message"
              >
                <Edit3 className="h-3 w-3" />
              </button>
            )}

            {isEditing ? (
              <div className="space-y-2 min-w-[200px]">
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className={`w-full rounded-lg p-2 text-[13px] resize-none border outline-none focus:ring-2 focus:ring-white/30 ${
                    alignRight
                      ? "bg-white/10 border-white/20 text-white placeholder-white/50"
                      : "bg-white border-slate-300 text-slate-800 focus:ring-blue-200"
                  }`}
                  rows={3}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleEdit}
                    className={`rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors ${
                      alignRight
                        ? "bg-white/20 hover:bg-white/30 text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditText(message);
                    }}
                    className={`rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors ${
                      alignRight
                        ? "bg-white/10 hover:bg-white/20 text-white/80"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {hasVisibleMessage && (
                  <div
                    className="break-words whitespace-pre-wrap text-start leading-relaxed min-w-0 [&_p]:text-start [&_p]:mb-1 last:[&_p]:mb-0 [&_a]:break-words"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(displayMessage) }}
                  />
                )}
              </>
            )}

            {/* Attachments */}
            {attachments && attachments.length > 0 && (
              <div className={`flex flex-wrap gap-2 ${hasVisibleMessage ? "mt-2.5" : ""}`}>
                {attachments.map((a, idx) => {
                  const isImage = a.type?.startsWith("image/");
                  const isPdf = a.type === "application/pdf";
                  const attachmentId = a.id || `att-${idx}`;
                  const fileUrl =
                    a.url?.startsWith("http://") || a.url?.startsWith("https://")
                      ? a.url
                      : a.url?.startsWith("/")
                      ? `${BACKEND_URL}${a.url}`
                      : a.url || "#";
                  const thumbnailUrl = a.thumbnailUrl
                    ? a.thumbnailUrl.startsWith("http://") || a.thumbnailUrl.startsWith("https://")
                      ? a.thumbnailUrl
                      : a.thumbnailUrl.startsWith("/")
                      ? `${BACKEND_URL}${a.thumbnailUrl}`
                      : null
                    : null;
                  const isDeleting = deletingId === attachmentId;

                  if (isImage && (thumbnailUrl || fileUrl)) {
                    return (
                      <Link
                        key={attachmentId}
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`group relative block overflow-hidden rounded-xl border-2 transition-all hover:shadow-lg ${
                          alignRight ? "border-white/30 hover:border-white/50" : "border-slate-200 hover:border-blue-300"
                        } ${isDeleting ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                        onClick={(e) => {
                          if (isDeleting) { e.preventDefault(); return; }
                          e.preventDefault();
                          setViewingAttachment({ name: a.name, url: fileUrl, type: a.type });
                        }}
                      >
                        <Image
                          width={180}
                          height={120}
                          src={thumbnailUrl || fileUrl}
                          alt={a.name}
                          className="h-28 w-auto max-w-[180px] object-cover"
                        />
                        {canDelete && a.id && onDeleteAttachment && (
                          <button
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteAttachment(a.id!); }}
                            disabled={isDeleting}
                            className="absolute right-1 top-1 rounded-lg bg-red-500/80 p-1 text-white transition-colors hover:bg-red-500 disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                            ) : (
                              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            )}
                          </button>
                        )}
                      </Link>
                    );
                  }

                  return (
                    <Link
                      key={attachmentId}
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`group relative inline-flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] no-underline transition-all ${
                        alignRight
                          ? "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      } ${isDeleting ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                      onClick={(e) => {
                        if (isDeleting) { e.preventDefault(); return; }
                        if (isPdf) { e.preventDefault(); setViewingAttachment({ name: a.name, url: fileUrl, type: a.type }); }
                      }}
                    >
                      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div className="min-w-0 flex flex-col">
                        <span className="truncate max-w-[130px] font-medium">{a.name}</span>
                        {a.size && <span className="text-[10px] opacity-60">{formatSize(a.size)}</span>}
                      </div>
                      {canDelete && a.id && onDeleteAttachment && (
                        <button
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteAttachment(a.id!); }}
                          disabled={isDeleting}
                          className={`ml-1 rounded-md p-1 transition-colors ${alignRight ? "hover:bg-white/20 text-white/70" : "hover:bg-red-50 text-slate-400 hover:text-red-600"}`}
                        >
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bot action buttons */}
      {isBot && buttons && buttons.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-2 px-8">
          {buttons.map((btn) => (
            <button
              key={btn.id}
              onClick={() => {
                if (btn.type === "url" && btn.url) window.open(btn.url, "_blank", "noopener,noreferrer");
                else if (btn.type === "phone" && btn.value) window.location.href = `tel:${btn.value}`;
                else if (btn.type === "postback" && btn.payload) logger.log("Postback:", btn.payload);
              }}
              className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-blue-600 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:shadow-md"
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* Attachment viewer modal */}
      {viewingAttachment && (
        <Modal
          open={!!viewingAttachment}
          title={viewingAttachment.name}
          onClose={() => setViewingAttachment(null)}
          size="xl"
        >
          <div>
            {viewingAttachment.type?.startsWith("image/") ? (
              <Image
                width={1000}
                height={1000}
                src={viewingAttachment.url}
                alt={viewingAttachment.name}
                className="w-full h-auto rounded-xl"
              />
            ) : viewingAttachment.type === "application/pdf" ? (
              <div className="w-full">
                <div className="mb-3 flex gap-3 justify-end">
                  <Link href={viewingAttachment.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-blue-700">
                    Open in New Tab
                  </Link>
                  <Link href={viewingAttachment.url} download={viewingAttachment.name} className="inline-flex items-center gap-2 rounded-lg bg-slate-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-slate-700">
                    Download
                  </Link>
                </div>
                <iframe
                  src={`${viewingAttachment.url}#view=FitH`}
                  className="w-full h-[600px] rounded-xl border border-slate-200"
                  title={viewingAttachment.name}
                  style={{ minHeight: "600px" }}
                />
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">Preview not available for this file type.</p>
                <Link href={viewingAttachment.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700">
                  Open in New Tab
                </Link>
              </div>
            )}
            <div style={{ display: "none" }} className="text-center py-8 text-red-600">Failed to load image</div>
          </div>
        </Modal>
      )}
    </div>
  );
});
