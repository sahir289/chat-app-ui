"use client";

import React from "react";
import Link from "next/link";
import { getSessionInitials } from "@/utils/sessionUtils";
import { getAvatarSolidBackground } from "@/utils/avatarTheme";

interface ChatListItemProps {
  visitorName: string;
  visitorDisplayName?: string | null;
  visitorFullName?: string | null;
  lastMessage: string;
  timeAgo: string;
  status?: string;
  isOnline?: boolean;
  unreadCount?: number;
  propertyLabel?: string;
  assignmentLabel?: string;
  assignmentType?: "agent" | "ai";
  active?: boolean;
  onClick?: () => void;
  viewHref?: string;
}

/**
 * Strip the "sess" prefix + non-alphanumeric chars, take first 8 unique chars.
 * e.g. "sess_ji0ufll64t_..." → "#JI0UFLL6"
 */
function shortId(sessionId: string): string {
  if (!sessionId) return "#UNKNOWN";
  const clean = sessionId.replace(/[^a-z0-9]/gi, "").replace(/^sess/i, "");
  return `#${clean.slice(0, 8).toUpperCase()}`;
}

function conversationLabel(sessionId: string, visitorDisplayName?: string | null): string {
  const displayId = shortId(sessionId);
  return visitorDisplayName ? `${visitorDisplayName} · ${displayId}` : displayId;
}

function visitorInitials(fullName?: string | null, fallbackSessionId?: string): string {
  const parts = fullName?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return getSessionInitials(fallbackSessionId);
}

export const ChatListItem = React.memo<ChatListItemProps>(function ChatListItem({
  visitorName,
  visitorDisplayName,
  visitorFullName,
  lastMessage,
  timeAgo,
  status,
  isOnline = false,
  unreadCount = 0,
  propertyLabel,
  assignmentLabel,
  assignmentType = "agent",
  active = false,
  onClick,
  viewHref,
}) {
  const displayLabel = conversationLabel(visitorName, visitorDisplayName);
  const initials = visitorInitials(visitorFullName ?? visitorDisplayName, visitorName);
  const avatarBg = active
    ? "var(--color-primary)"
    : getAvatarSolidBackground(visitorName);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
        active
          ? "bg-blue-50/80 ring-1 ring-blue-200/60 shadow-sm"
          : "hover:bg-slate-50"
      }`}
    >
      {/* Active left accent bar */}
      {active && (
        <div className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-blue-500" />
      )}

      {/* Avatar — first 2 letters of session ID */}
      <div className="relative shrink-0">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[13px] font-bold text-white shadow-sm"
          style={{ backgroundColor: avatarBg }}
        >
          {initials}
        </div>

        {/* Online dot */}
        {isOnline ? (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        ) : (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center">
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-slate-300" />
          </span>
        )}

        {/* Unread badge */}
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 py-px text-[10px] font-bold leading-none text-white shadow ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 overflow-hidden">
        {/* Row 1: Short ID + status badge + time */}
        <div className="mb-0.5 flex items-center justify-between gap-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={`truncate font-mono text-[12.5px] font-semibold tracking-tight ${
                active
                  ? "text-blue-700"
                  : unreadCount > 0
                  ? "text-slate-900"
                  : "text-slate-600"
              }`}
              title={displayLabel}
            >
              {displayLabel}
            </span>
            {status === "CLOSED" && (
              <span className="inline-flex shrink-0 items-center rounded-md bg-slate-100 px-1 py-px text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                Closed
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="text-[10.5px] font-medium text-slate-400">{timeAgo}</span>
            {viewHref && (
              <Link
                href={viewHref}
                onClick={(e) => e.stopPropagation()}
                className="flex h-5 w-5 items-center justify-center rounded-md text-slate-400 opacity-0 transition-all group-hover:opacity-100 hover:bg-slate-200 hover:text-slate-600"
                title="Open in full view"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </Link>
            )}
          </div>
        </div>

        {/* Row 2: Last message */}
        <p
          className={`truncate text-[12px] leading-snug ${
            unreadCount > 0 ? "font-medium text-slate-700" : "text-slate-400"
          }`}
        >
          {lastMessage || "No messages yet"}
        </p>

        {/* Row 3: Property name */}
        {propertyLabel && (
          <div className="mt-1">
            <span className="inline-flex items-center gap-1 truncate max-w-full rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500" title={propertyLabel}>
              <span className="shrink-0 text-slate-400">Property:</span>
              <span className="truncate">{propertyLabel}</span>
            </span>
          </div>
        )}

        {assignmentLabel && (
          <div className="mt-1">
            <span
              className={`inline-flex items-center gap-1 truncate max-w-full rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                assignmentType === "ai"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-indigo-50 text-indigo-600"
              }`}
              title={assignmentLabel}
            >
              <span
                className={`shrink-0 ${
                  assignmentType === "ai" ? "text-emerald-500" : "text-indigo-400"
                }`}
              >
                {assignmentType === "ai" ? "AI:" : "Agent:"}
              </span>
              <span className="truncate">{assignmentLabel}</span>
            </span>
          </div>
        )}
      </div>
    </button>
  );
});
