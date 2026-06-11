"use client";

import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ChatMessage } from "./types";
import { ChatMessage as ChatMessageComponent } from "./ChatMessage";
import { WelcomeMessage } from "./WelcomeMessage";
import { LeadForm } from "./LeadForm";

import { ChatRatingForm } from "./ChatRatingForm";
import { ResolutionPrompt } from "./ResolutionPrompt";
import { filterVisibleQuickReplies } from "../ChatWidget/utils/quickReplySuppression";
import { SOCKET_SENDER_TYPES } from "../ChatWidget/types";

const NEAR_BOTTOM_PX = 96;

function getPreferredScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "smooth";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

interface QuickReply {
  id: string;
  label: string;
  message: string;
}

interface ChatMessagesProps {
  messages: ChatMessage[];
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  needsLeadInfo?: boolean;
  chatId?: string | null;
  onLeadSubmit?: (data: { fullName: string; userId?: string; phone?: string }) => Promise<void>;
  chatbotName?: string | null;
  agentName?: string | null;
  welcomeMessage?: string | null;
  showRatingForm?: boolean;
  ratingSubmitted?: boolean;
  sessionId?: string | null;
  showResolutionPrompt?: boolean;
  onResolved?: () => void;
  onNeedMoreHelp?: () => void;
  onRatingSubmitted?: () => void;
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  rightMessageBackgroundColor?: string | null;
  rightMessageTextColor?: string | null;
  isPro?: boolean;
  agentsAvailable?: boolean;
  agentAssigned?: boolean;
  faqs?: FAQ[];
  quickReplies?: QuickReply[];
  onQuickReplyClick?: (
    message: string,
    messageId?: string,
    buttonLabel?: string,
    quickReplyId?: string
  ) => void;
  isTyping?: boolean;
  typingSenderType?: "AGENT" | "VISITOR" | "BOT" | null;
  onEditMessage?: (messageId: string, text: string) => Promise<void>;
  currentUserRole?: "visitor" | "agent";
  isInIframe?: boolean;
  widgetKey?: string;
  showWelcomeMessage?: boolean;
  /** When false, quick reply buttons on bot messages are hidden. Default true. */
  showQuickReplies?: boolean;
  /** Read-only transcript (e.g. past chats from history). */
  readOnly?: boolean;
}

export const ChatMessages = React.memo(function ChatMessages({
  messages,
  messagesEndRef,
  needsLeadInfo = false,
  chatId,
  onLeadSubmit,
  chatbotName,
  agentName = null,
  welcomeMessage,
  showRatingForm = false,
  ratingSubmitted = false,
  sessionId = null,
  showResolutionPrompt = false,
  onResolved,
  onNeedMoreHelp,
  onRatingSubmitted,
  primaryColor = "#292555",
  backgroundColor = "#F4F7FF",
  textColor = "#ffffff",
  leftMessageBackgroundColor = null,
  leftMessageTextColor = null,
  rightMessageBackgroundColor = null,
  rightMessageTextColor = null,
  isPro = true,
  agentAssigned = false,
  quickReplies = [],
  onQuickReplyClick,
  isTyping = false,
  typingSenderType = null,
  onEditMessage,
  currentUserRole = "visitor",
  widgetKey,
  showWelcomeMessage = true,
  showQuickReplies = true,
  readOnly = false,
}: ChatMessagesProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const prevLastMessageIdRef = useRef<string | null>(null);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  const scrollToBottom = useCallback(() => {
    const behavior = getPreferredScrollBehavior();
    const el = scrollContainerRef.current;
    if (el) {
      const top = el.scrollHeight - el.clientHeight;
      if (behavior === "smooth" && typeof el.scrollTo === "function") {
        el.scrollTo({ top, behavior: "smooth" });
      } else {
        el.scrollTop = top;
      }
    } else {
      messagesEndRef.current?.scrollIntoView({
        behavior,
        block: "end",
        inline: "nearest",
      });
    }
    nearBottomRef.current = true;
  }, [messagesEndRef]);

  // Live chat: track whether the user is reading older messages (don’t yank scroll).
  useLayoutEffect(() => {
    if (readOnly) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      const near = distanceFromBottom < NEAR_BOTTOM_PX;
      nearBottomRef.current = near;
      setShowJumpToLatest(!near && messages.length > 0);
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [readOnly, messages.length]);

  // Smooth scroll when new content arrives (sticky to bottom for live chat).
  useLayoutEffect(() => {
    const behavior = getPreferredScrollBehavior();

    if (readOnly) {
      if (messages.length === 0) return;
      requestAnimationFrame(() => {
        const el = scrollContainerRef.current;
        if (el) {
          el.scrollTop = el.scrollHeight - el.clientHeight;
        } else {
          messagesEndRef.current?.scrollIntoView({
            behavior,
            block: "end",
            inline: "nearest",
          });
        }
      });
      return;
    }

    const last = messages.at(-1);
    const lastId = last?.id ?? null;
    const lastMessageChanged = lastId !== prevLastMessageIdRef.current;
    prevLastMessageIdRef.current = lastId;

    // After sending, scrollHeight grows while scrollTop stays fixed; the scroll
    // handler can briefly mark "not near bottom". Follow only when the visitor
    // *just* appended a message (same last id + isTyping toggles must not yank scroll).
    const visitorJustSent =
      lastMessageChanged && last?.role === "visitor" && lastId != null;
    const followLatest = visitorJustSent || nearBottomRef.current;

    if (!followLatest) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = scrollContainerRef.current;
        if (el) {
          const top = el.scrollHeight - el.clientHeight;
          if (behavior === "smooth" && typeof el.scrollTo === "function") {
            el.scrollTo({ top, behavior: "smooth" });
          } else {
            el.scrollTop = top;
          }
          nearBottomRef.current = true;
        } else {
          messagesEndRef.current?.scrollIntoView({
            behavior,
            block: "end",
            inline: "nearest",
          });
        }
      });
    });
  }, [
    readOnly,
    messages,
    isTyping,
    needsLeadInfo,
    showResolutionPrompt,
    showRatingForm,
    messagesEndRef,
  ]);

  // Helper to get background style - use 'background' for gradients, 'backgroundColor' for solid colors
  const getBackgroundStyle = (color: string) => {
    if (!color) return {};
    // Check if it's a gradient
    if (color.includes('gradient') || color.includes('radial-gradient') || color.includes('linear-gradient')) {
      return { background: color };
    }
    // Check if it contains a semicolon (invalid)
    if (color.includes(';')) {
      // Remove semicolon and any content after it
      const cleanColor = color.split(';')[0].trim();
      return { backgroundColor: cleanColor };
    }
    return { backgroundColor: color };
  };

  // Use custom background color from settings (works for both iframe and non-iframe)
  const chatBackgroundStyle = getBackgroundStyle(backgroundColor);

  const effectiveWelcome = readOnly ? false : showWelcomeMessage && !needsLeadInfo;

  const visibleInitialQuickReplies =
    !readOnly &&
    messages.length === 0 &&
    showQuickReplies &&
    !agentAssigned
      ? filterVisibleQuickReplies(quickReplies, widgetKey)
      : undefined;

  // Show quick reply buttons on the latest eligible bot message after conversation starts
  let latestEligibleQuickReplyMessageId: string | null = null;
  if (!readOnly && showQuickReplies) {
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const isBot = msg?.role === "bot";
      const isThankMessage = msg?.id === "thanks-message" || msg?.id === "bot-lead-thanks";
      const visibleQuickReplies = filterVisibleQuickReplies(msg?.quickReplies, widgetKey) || [];

      if (isBot && !agentAssigned && !isThankMessage && visibleQuickReplies.length > 0) {
        latestEligibleQuickReplyMessageId = msg.id;
        break;
      }
    }
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-3 sm:p-4 md:p-5 custom-scrollbar"
        style={chatBackgroundStyle}
      >
      <div className="flex flex-col">
        {!readOnly && needsLeadInfo && onLeadSubmit && (
          <LeadForm onSubmit={onLeadSubmit} primaryColor={primaryColor} />
        )}
        {effectiveWelcome && (
          <WelcomeMessage
            chatbotName={chatbotName}
            welcomeMessage={welcomeMessage}
            primaryColor={primaryColor}
            backgroundColor={backgroundColor}
            textColor={textColor}
            leftMessageBackgroundColor={leftMessageBackgroundColor}
            leftMessageTextColor={leftMessageTextColor}
            quickReplies={visibleInitialQuickReplies}
            onQuickReplyClick={onQuickReplyClick}
          />
        )}
        {messages.map((m, idx) => {
          // Use message ID as primary key, with index and createdAt as fallback to keep it stable
          const uniqueKey = m.id ? `${m.id}-${idx}` : `msg-${idx}-${m.role}-${m.createdAt || "unknown"}`;
          return (
            <ChatMessageComponent
              key={uniqueKey}
              message={m}
              onQuickReplyClick={readOnly ? undefined : onQuickReplyClick}
              allowQuickReplies={!readOnly && m.id === latestEligibleQuickReplyMessageId}
              agentAssigned={agentAssigned}
              agentName={agentName}
              chatbotName={chatbotName}
              isPro={isPro}
              onEditMessage={readOnly ? undefined : onEditMessage}
              currentUserRole={currentUserRole}
              primaryColor={primaryColor}
              backgroundColor={backgroundColor}
              textColor={textColor}
              leftMessageBackgroundColor={leftMessageBackgroundColor}
              leftMessageTextColor={leftMessageTextColor}
              rightMessageBackgroundColor={rightMessageBackgroundColor}
              rightMessageTextColor={rightMessageTextColor}
              widgetKey={widgetKey}
            />
          );
        })}
        {!readOnly && showResolutionPrompt && onResolved && onNeedMoreHelp && (
          <ResolutionPrompt
            onResolved={onResolved}
            onNeedMoreHelp={onNeedMoreHelp}
            primaryColor={primaryColor}
          />
        )}
        {!readOnly && showRatingForm && chatId && sessionId && (
          <ChatRatingForm
            chatId={chatId}
            sessionId={sessionId}
            submitted={ratingSubmitted}
            onSubmitted={onRatingSubmitted}
            primaryColor={primaryColor}
          />
        )}
        {!readOnly && isTyping && (
          <div className="flex gap-2 mb-4 items-end">
            <div className="relative shrink-0">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl text-white text-xs font-semibold shadow-sm"
                style={{ backgroundColor: primaryColor }}
              >
                {typingSenderType === SOCKET_SENDER_TYPES.AGENT ? (agentName ? agentName.substring(0, 2).toUpperCase() : "AG") : "AI"}
              </div>
            </div>
            <div
              className="flex items-center gap-1 rounded-2xl px-4 py-3 shadow-sm"
              style={{ backgroundColor: primaryColor, borderRadius: "16px 16px 16px 4px" }}
            >
              <div className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce" style={{ animationDelay: "0s" }} />
              <div className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce" style={{ animationDelay: "0.2s" }} />
              <div className="h-1.5 w-1.5 rounded-full bg-white/70 animate-bounce" style={{ animationDelay: "0.4s" }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      </div>

      {!readOnly && showJumpToLatest && (
        <button
          type="button"
          onClick={() => {
            nearBottomRef.current = true;
            scrollToBottom();
            setShowJumpToLatest(false);
          }}
          className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white/95 text-slate-600 shadow-lg shadow-slate-300/40 backdrop-blur-sm transition-all duration-200 hover:bg-white hover:shadow-xl active:scale-95"
          aria-label="Scroll to latest messages"
        >
          <ChevronDown className="h-5 w-5" strokeWidth={2.25} />
        </button>
      )}
    </div>
  );
});
