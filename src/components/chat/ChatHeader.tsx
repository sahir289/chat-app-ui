"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { History, MessageSquarePlus, MoreVertical } from "lucide-react";
import { ChatMessage } from "./types";

interface ChatHeaderProps {
  messages: ChatMessage[];
  isInIframe: boolean;
  /** Trash / clear — omitted when `visitorMenu` is used (widget overflow menu). */
  onDelete?: () => void;
  onClose: () => void;
  onMinimize?: () => void;
  onFAQsClick?: () => void;
  chatbotName?: string | null;
  chatbotLogo?: string | null;
  primaryColor?: string;
  textColor?: string;
  agentAssigned?: boolean;
  agentName?: string | null;
  agentsAvailable?: boolean;
  isPro?: boolean;
  hasFAQs?: boolean;
  /** Widget: ⋮ menu with History + New chat + End chat instead of trash icon. */
  visitorMenu?: {
    onHistory: () => void;
    onNewChat?: () => void;
    onEndChat: () => void;
    showEndChat: boolean;
  };
}

export function ChatHeader({
  messages,
  isInIframe,
  onDelete,
  onClose,
  onMinimize,
  onFAQsClick,
  chatbotName,
  chatbotLogo,
  primaryColor = "#292555",
  textColor = "#ffffff",
  agentAssigned = false,
  agentsAvailable = false,
  isPro = true,
  hasFAQs = false,
  visitorMenu,
}: ChatHeaderProps) {
  const displayName = chatbotName || "Queries Resolve";
  const headerBg = primaryColor;
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLogoLoadFailed(false);
  }, [chatbotLogo]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  let statusText: string;

  if (agentAssigned) {
    statusText = "Agent Online";
  } else if (isPro) {
    statusText = "AI Responding";
  } else {
    const name = (chatbotName || "Queries Resolve").trim().split(/\s+/)[0] || "Queries Resolve";
    statusText = `${name} is responding`;
  }

  return (
    <div
      style={{
        backgroundColor: headerBg,
        color: textColor,
      }}
      className="flex items-center justify-between px-3 py-3 text-white shadow-lg sm:px-5 sm:py-4"
    >
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {chatbotLogo && !logoLoadFailed ? (
          <Image
            key={chatbotLogo}
            width={32}
            height={32}
            src={chatbotLogo}
            alt={displayName}
            unoptimized
            className="h-8 w-8 shrink-0 rounded-full object-cover shadow-md sm:h-10 sm:w-10"
            onError={() => {
              setLogoLoadFailed(true);
            }}
          />
        ) : (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/25 backdrop-blur-sm text-sm font-bold shadow-md sm:h-10 sm:w-10 sm:text-base">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="space-y-0.5 min-w-0 flex-1">
          <p className="text-sm font-bold leading-tight truncate sm:text-base">
            {displayName}
          </p>
          <div className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full shadow-sm sm:h-2 sm:w-2 ${agentsAvailable
              ? (agentAssigned ? "bg-blue-300" : "bg-emerald-300")
              : "bg-gray-400"
              } ${agentsAvailable && !agentAssigned ? "animate-pulse" : ""}`}></span>
            <p className="text-[10px] leading-none opacity-90 truncate sm:text-xs">
              {statusText}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {/* FAQs button */}
        {hasFAQs && onFAQsClick && (
          <button
            type="button"
            onClick={onFAQsClick}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold hover:bg-white/30 transition-colors shadow-sm sm:h-7 sm:w-7 sm:text-sm"
            aria-label="View FAQs"
            title="Frequently Asked Questions"
          >
            <svg
              className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
        )}
        
        {visitorMenu ? (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold hover:bg-white/30 transition-colors shadow-sm sm:h-7 sm:w-7 sm:text-sm"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <MoreVertical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            {menuOpen && (
              <div
                className="absolute right-0 top-full z-100 mt-1 min-w-[168px] overflow-hidden rounded-xl border border-slate-200/90 bg-white py-1 text-slate-900 shadow-lg"
                style={{ color: "#0f172a" }}
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[13px] font-medium hover:bg-slate-50"
                  onClick={() => {
                    visitorMenu.onHistory();
                    setMenuOpen(false);
                  }}
                >
                  <History className="h-4 w-4 shrink-0 text-slate-500" />
                  History
                </button>
                {visitorMenu.onNewChat && (
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[13px] font-medium hover:bg-slate-50"
                    onClick={() => {
                      visitorMenu.onNewChat?.();
                      setMenuOpen(false);
                    }}
                  >
                    <MessageSquarePlus className="h-4 w-4 shrink-0 text-slate-500" />
                    New chat
                  </button>
                )}
                {visitorMenu.showEndChat && (
                  <button
                    type="button"
                    className="flex w-full items-center px-3 py-2.5 text-left text-[13px] font-medium text-rose-700 hover:bg-rose-50"
                    onClick={() => {
                      visitorMenu.onEndChat();
                      setMenuOpen(false);
                    }}
                  >
                    End chat
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          messages.length > 0 &&
          onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold hover:bg-red-500/30 transition-colors shadow-sm sm:h-7 sm:w-7 sm:text-sm"
              aria-label="Delete chat"
              title="End chat"
            >
              <svg
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )
        )}

        {/* Minimize button (only show when not in iframe) */}
        {!isInIframe && onMinimize && (
          <button
            type="button"
            onClick={onMinimize}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold hover:bg-white/30 transition-colors shadow-sm sm:h-7 sm:w-7 sm:text-sm"
            aria-label="Minimize chat"
            title="Minimize"
          >
            <svg
              className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 12H4"
              />
            </svg>
          </button>
        )}

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold hover:bg-white/30 transition-colors shadow-sm sm:h-7 sm:w-7 sm:text-sm"
          aria-label="Close chat"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

