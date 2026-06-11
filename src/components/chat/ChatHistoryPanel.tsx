"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import type { ChatMessage, WidgetChatSummary } from "./types";

type HistoryMode = "list" | "transcript";

/** Platform attribution (matches FAQsPanel). */
const PLATFORM_BRAND_NAME = "Queries Resolve";

interface ChatHistoryPanelProps {
  mode: HistoryMode;
  chats: WidgetChatSummary[];
  transcriptMessages: ChatMessage[];
  loading: boolean;
  primaryColor?: string;
  textColor?: string;
  backgroundColor?: string;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  rightMessageBackgroundColor?: string | null;
  rightMessageTextColor?: string | null;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onBack: () => void;
  onSelectChat: (chatId: string) => void;
  isPro?: boolean;
  removeBranding?: boolean;
}

function formatChatWhen(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function ChatHistoryPanel({
  mode,
  chats,
  transcriptMessages,
  loading,
  primaryColor = "#292555",
  textColor = "#ffffff",
  backgroundColor = "#ffffff",
  leftMessageBackgroundColor,
  leftMessageTextColor,
  rightMessageBackgroundColor,
  rightMessageTextColor,
  messagesEndRef,
  onClose,
  onBack,
  onSelectChat,
  isPro = true,
  removeBranding = false,
}: ChatHistoryPanelProps) {
  const showPlatformBranding = !isPro || !removeBranding;
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [hoveredChatId, setHoveredChatId] = useState<string | null>(null);

  const title = mode === "list" ? "Chat history" : "Past conversation";

  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return chats;
    const q = searchQuery.toLowerCase();
    return chats.filter((c) => {
      const when = formatChatWhen(c.createdAt).toLowerCase();
      const status = c.status === "ACTIVE" ? "active" : "ended";
      return when.includes(q) || status.includes(q);
    });
  }, [chats, searchQuery]);

  const handleBackStrip = () => {
    if (mode === "list") onClose();
    else onBack();
  };

  const backStripLabel = mode === "list" ? "Back to Chat" : "Back to history";

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Header — matches FAQsPanel */}
      <div
        style={{
          backgroundColor: primaryColor,
          color: textColor,
        }}
        className="flex shrink-0 items-center justify-between px-4 py-3.5 text-white shadow-md sm:px-5 sm:py-4"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <History className="h-4 w-4 shrink-0 opacity-90 sm:h-5 sm:w-5" />
          <h2 className="truncate text-sm font-bold tracking-tight sm:text-base">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold backdrop-blur-sm transition-all duration-200 hover:bg-white/30 active:scale-95 sm:h-8 sm:w-8"
          aria-label="Close history"
        >
          ✕
        </button>
      </div>

      {/* Back strip — matches FAQsPanel */}
      <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-2.5 sm:px-5">
        <button
          type="button"
          onClick={handleBackStrip}
          className="flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:text-slate-900 active:scale-[0.98]"
        >
          <svg
            className="h-4 w-4 transition-transform duration-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span>{backStripLabel}</span>
        </button>
      </div>

      {mode === "list" && (
        <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-3.5 sm:px-5">
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <svg
                className="h-4 w-4 text-slate-400 transition-colors duration-200"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search by date or status…"
              className="w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-all duration-200 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2"
              style={{
                borderColor: searchFocused ? primaryColor : undefined,
                boxShadow: searchFocused ? `0 0 0 2px ${primaryColor}33` : undefined,
              }}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {mode === "list" ? (
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-300 hover:scrollbar-thumb-slate-400 sm:px-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-500" />
                <p className="text-sm font-medium text-slate-500">Loading conversations…</p>
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                  <History className="h-6 w-6 text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-500">
                  {searchQuery.trim()
                    ? "No conversations match your search."
                    : "No past conversations yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredChats.map((c) => {
                  const isHovered = hoveredChatId === c.id;
                  const isEnded = c.status !== "ACTIVE";
                  return (
                    <div
                      key={c.id}
                      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition-[border-color,box-shadow] duration-300 ease-in-out hover:shadow-sm"
                      style={{
                        borderColor: isHovered ? `${primaryColor}80` : undefined,
                        boxShadow: isHovered
                          ? `0 4px 6px -1px ${primaryColor}20, 0 2px 4px -2px ${primaryColor}12`
                          : undefined,
                      }}
                      onMouseEnter={() => setHoveredChatId(c.id)}
                      onMouseLeave={() => setHoveredChatId(null)}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectChat(c.id)}
                        className="group flex w-full items-start justify-between gap-3 p-4 text-left active:scale-[0.998] transition-transform duration-150"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className="wrap-break-word text-sm font-semibold leading-snug text-slate-800 transition-colors duration-200"
                            style={isHovered ? { color: primaryColor } : undefined}
                          >
                            {formatChatWhen(c.createdAt)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">Tap to view messages</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              !isEnded
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {!isEnded ? "Active" : "Ended"}
                          </span>
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-300 ease-in-out ${
                              isHovered ? "" : "bg-slate-100 text-slate-500"
                            }`}
                            style={
                              isHovered
                                ? {
                                    backgroundColor: `${primaryColor}20`,
                                    color: primaryColor,
                                  }
                                : undefined
                            }
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2.5}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : loading && transcriptMessages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6">
            <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-500" />
            <p className="text-sm font-medium text-slate-500">Loading messages…</p>
          </div>
        ) : (
          <>
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <ChatMessages
                messages={transcriptMessages}
                messagesEndRef={messagesEndRef}
                readOnly
                primaryColor={primaryColor}
                backgroundColor={backgroundColor}
                textColor={textColor}
                leftMessageBackgroundColor={leftMessageBackgroundColor}
                leftMessageTextColor={leftMessageTextColor}
                rightMessageBackgroundColor={rightMessageBackgroundColor}
                rightMessageTextColor={rightMessageTextColor}
                showWelcomeMessage={false}
              />
            </div>
            {/* Same input chrome as main chat — read-only */}
            <ChatInput
              input=""
              section="general"
              onInputChange={() => {}}
              onSectionChange={() => {}}
              onSubmit={(e) => e.preventDefault()}
              disabled
              isPro={isPro}
              removeBranding={removeBranding}
              primaryColor={primaryColor}
            />
          </>
        )}
      </div>

      {showPlatformBranding && mode === "list" && (
        <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-2.5 sm:px-5">
          <Link
            href={process.env.NEXT_PUBLIC_APP_URL || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-xs text-slate-400 transition-colors duration-200 hover:text-slate-600"
            aria-label={`Powered by ${PLATFORM_BRAND_NAME}`}
          >
            Powered by{" "}
            <span className="font-semibold text-slate-600 hover:underline">{PLATFORM_BRAND_NAME}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
