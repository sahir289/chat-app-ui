import { useState } from "react";
import { ChatMessage, Section, type WidgetChatSummary } from "./types";
import { ChatHeader } from "./ChatHeader";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import { FAQsPanel } from "./FAQsPanel";
import { ChatHistoryPanel } from "./ChatHistoryPanel";

const DEFAULT_WIDGET_BACKGROUND = "#F4F7FF";

interface WidgetSettings {
  chatbotName?: string | null;
  chatbotLogo?: string | null;
  launcherButtonColor?: string | null;
  primaryColor?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  rightMessageBackgroundColor?: string | null;
  rightMessageTextColor?: string | null;
  welcomeMessage?: string | null;
  position?: string | null;
  removeBranding?: boolean;
  aiEnabled?: boolean;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  input: string;
  section: Section;
  isInIframe: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  onInputChange: (value: string) => void;
  onSectionChange: (value: Section) => void;
  onSubmit: (e: React.FormEvent) => void;
  /** Omitted when `visitorMenu` is used (widget). */
  onDelete?: () => void;
  onClose: () => void;
  onMinimize?: () => void;
  needsLeadInfo?: boolean;
  chatId?: string | null;
  onLeadSubmit?: (data: { fullName: string; userId?: string; phone?: string }) => Promise<void>;
  widgetSettings?: WidgetSettings | null;
  agentAssigned?: boolean;
  agentName?: string | null;
  agentsAvailable?: boolean;
  selectedFiles?: File[];
  onFilesSelected?: (files: File[]) => void;
  chatStatus?: "ACTIVE" | "CLOSED" | "ARCHIVED" | "WAITING";
  showRatingForm?: boolean;
  ratingSubmitted?: boolean;
  sessionId?: string | null;
  showResolutionPrompt?: boolean;
  onResolved?: () => void;
  onNeedMoreHelp?: () => void;
  onEndConversation?: () => void;
  onRatingSubmitted?: () => void;
  isPro?: boolean;
  faqs?: Array<{ id: string; question: string; answer: string }>;
  quickReplies?: Array<{ id: string; label: string; message: string }>;
  onQuickReplyClick?: (
    message: string,
    messageId?: string,
    buttonLabel?: string,
    quickReplyId?: string
  ) => void;
  onTyping?: (isTyping: boolean) => void;
  isTyping?: boolean;
  typingSenderType?: "AGENT" | "VISITOR" | "BOT" | null;
  onEditMessage?: (messageId: string, text: string) => Promise<void>;
  currentUserRole?: "visitor" | "agent";
  widgetKey?: string;
  showWelcomeMessage?: boolean;
  /** When the chat was ended (e.g. by an agent), start a fresh conversation. */
  onNewChat?: () => void;
  visitorMenu?: {
    onHistory: () => void;
    onNewChat?: () => void;
    onEndChat: () => void;
    showEndChat: boolean;
  };
  historyPanelMode?: "none" | "list" | "transcript";
  historyChats?: WidgetChatSummary[];
  historyMessages?: ChatMessage[];
  historyLoading?: boolean;
  onHistoryClose?: () => void;
  onHistoryBack?: () => void;
  onHistorySelectChat?: (chatId: string) => void;
}

const noop = () => {};

export function ChatPanel({
  messages,
  input,
  section,
  isInIframe,
  messagesEndRef,
  onInputChange,
  onSectionChange,
  onSubmit,
  onDelete,
  onClose,
  onMinimize,
  needsLeadInfo,
  chatId,
  onLeadSubmit,
  widgetSettings,
  agentAssigned = false,
  agentName = null,
  agentsAvailable = false,
  selectedFiles = [],
  onFilesSelected,
  chatStatus = "ACTIVE",
  showRatingForm = false,
  ratingSubmitted = false,
  sessionId = null,
  showResolutionPrompt = false,
  onResolved,
  onNeedMoreHelp,
  onRatingSubmitted,
  isPro = true,
  faqs = [],
  quickReplies = [],
  onQuickReplyClick,
  onTyping,
  isTyping = false,
  typingSenderType = null,
  onEditMessage,
  currentUserRole = "visitor",
  widgetKey,
  showWelcomeMessage = true,
  onNewChat,
  visitorMenu,
  historyPanelMode = "none",
  historyChats = [],
  historyMessages = [],
  historyLoading = false,
  onHistoryClose = noop,
  onHistoryBack = noop,
  onHistorySelectChat = noop,
}: ChatPanelProps) {
  const [showFAQsPanel, setShowFAQsPanel] = useState(false);
  
  const backgroundColor = widgetSettings?.backgroundColor || DEFAULT_WIDGET_BACKGROUND;
  const textColor = widgetSettings?.textColor || "#ffffff";
  const primaryColor = widgetSettings?.primaryColor || "#292555";
  const widgetPosition = widgetSettings?.position || "right";
  const removeBranding = widgetSettings?.removeBranding ?? false;
  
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
  
  const hasFAQs = faqs && faqs.length > 0;
  
  const handleFAQsClick = () => {
    setShowFAQsPanel(true);
  };
  
  const handleFAQItemClick = (faq: { id: string; question: string; answer: string }) => {
    // Send the FAQ question as a message
    if (onQuickReplyClick) {
      onQuickReplyClick(faq.question);
    }
    setShowFAQsPanel(false);
  };
  
  const positionClass = isInIframe
    ? "absolute inset-0 h-full w-full rounded-none"
    : widgetPosition === "left"
    ? "fixed inset-x-4 bottom-20 top-4 rounded-2xl sm:inset-x-auto sm:bottom-24 sm:left-4 sm:right-auto sm:top-auto sm:h-[600px] sm:max-h-[85vh] sm:w-[92vw] sm:max-w-sm md:left-8 md:max-w-md"
    : "fixed inset-x-4 bottom-20 top-4 rounded-2xl sm:inset-x-auto sm:bottom-24 sm:right-4 sm:left-auto sm:top-auto sm:h-[600px] sm:max-h-[85vh] sm:w-[92vw] sm:max-w-sm md:right-8 md:max-w-md";

  const panelChromeClass = isInIframe
    ? "border border-slate-200/60 shadow-none backdrop-blur-none"
    : "border border-slate-200/60 shadow-[0_24px_64px_-10px_rgba(0,0,0,0.28),0_4px_16px_-4px_rgba(0,0,0,0.10)] backdrop-blur-sm";

  /** Feedback (rating) must be completed before offering “New chat” after the conversation ended. */
  const ratingBlocking =
    chatStatus === "CLOSED" && showRatingForm && !ratingSubmitted;
  const showNewChatCta =
    Boolean(onNewChat) &&
    chatStatus === "CLOSED" &&
    !ratingBlocking;

  /** Allow typing whenever the conversation is not ended; only CLOSED/ARCHIVED disable the composer (plus lead form). */
  const conversationEnded =
    chatStatus === "CLOSED" || chatStatus === "ARCHIVED";
  const chatInputEnabled = !conversationEnded && !needsLeadInfo;

  return (
    <div
      style={{
        ...chatBackgroundStyle,
        color: textColor,
        borderColor: `${primaryColor}30`,
      }}
      className={`z-40 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${panelChromeClass} ${positionClass}`}
    >
      {showFAQsPanel ? (
        <FAQsPanel
          faqs={faqs}
          onClose={() => setShowFAQsPanel(false)}
          onBackToChat={() => setShowFAQsPanel(false)}
          onFAQClick={handleFAQItemClick}
          primaryColor={primaryColor}
          textColor={textColor}
          isPro={isPro}
          removeBranding={removeBranding}
        />
      ) : historyPanelMode !== "none" ? (
        <ChatHistoryPanel
          mode={historyPanelMode === "list" ? "list" : "transcript"}
          chats={historyChats}
          transcriptMessages={historyMessages}
          loading={historyLoading}
          primaryColor={primaryColor}
          textColor={textColor}
          backgroundColor={backgroundColor}
          leftMessageBackgroundColor={widgetSettings?.leftMessageBackgroundColor}
          leftMessageTextColor={widgetSettings?.leftMessageTextColor}
          rightMessageBackgroundColor={widgetSettings?.rightMessageBackgroundColor}
          rightMessageTextColor={widgetSettings?.rightMessageTextColor}
          messagesEndRef={messagesEndRef}
          onClose={onHistoryClose}
          onBack={onHistoryBack}
          onSelectChat={onHistorySelectChat}
          isPro={isPro}
          removeBranding={removeBranding}
        />
      ) : (
        <>
          <ChatHeader
            messages={messages}
            isInIframe={isInIframe}
            onDelete={visitorMenu ? undefined : onDelete}
            onClose={onClose}
            onMinimize={onMinimize}
            onFAQsClick={handleFAQsClick}
            chatbotName={widgetSettings?.chatbotName}
            chatbotLogo={widgetSettings?.chatbotLogo}
            primaryColor={primaryColor}
            textColor={textColor}
            agentAssigned={agentAssigned}
            agentName={agentName}
            agentsAvailable={agentsAvailable}
            isPro={isPro}
            hasFAQs={hasFAQs}
            visitorMenu={visitorMenu}
          />

          <div 
            className="flex min-h-0 flex-1 flex-col overflow-hidden overflow-x-visible"
            style={chatBackgroundStyle}
          >
            <ChatMessages
              messages={messages}
              messagesEndRef={messagesEndRef}
              needsLeadInfo={needsLeadInfo}
              chatId={chatId}
              onLeadSubmit={onLeadSubmit}
              chatbotName={widgetSettings?.chatbotName}
              agentName={agentName}
              welcomeMessage={widgetSettings?.welcomeMessage}
              showWelcomeMessage={showWelcomeMessage}
              showRatingForm={showRatingForm}
              ratingSubmitted={ratingSubmitted}
              sessionId={sessionId}
              showResolutionPrompt={showResolutionPrompt}
              onResolved={onResolved}
              onNeedMoreHelp={onNeedMoreHelp}
              onRatingSubmitted={onRatingSubmitted}
              primaryColor={primaryColor}
              backgroundColor={backgroundColor}
              textColor={textColor}
              leftMessageBackgroundColor={widgetSettings?.leftMessageBackgroundColor}
              leftMessageTextColor={widgetSettings?.leftMessageTextColor}
              rightMessageBackgroundColor={widgetSettings?.rightMessageBackgroundColor}
              rightMessageTextColor={widgetSettings?.rightMessageTextColor}
              isPro={isPro}
              agentsAvailable={agentsAvailable}
              agentAssigned={agentAssigned}
              faqs={faqs}
              quickReplies={quickReplies}
              onQuickReplyClick={onQuickReplyClick}
              isTyping={isTyping}
              typingSenderType={typingSenderType}
              onEditMessage={onEditMessage}
              currentUserRole={currentUserRole}
              isInIframe={isInIframe}
              widgetKey={widgetKey}
            />

            {showNewChatCta && (
              <div
                className="shrink-0 border-t px-4 py-4 sm:px-5"
                style={{ borderColor: `${primaryColor}25` }}
              >
                <p className="mb-3 text-center text-[13px] text-slate-600">
                  This conversation has ended. Start a new chat when you are ready.
                </p>
                <button
                  type="button"
                  onClick={onNewChat}
                  className="w-full rounded-xl px-4 py-3 text-[14px] font-semibold text-white shadow-md transition-opacity hover:opacity-95"
                  style={{ backgroundColor: primaryColor }}
                >
                  New chat
                </button>
              </div>
            )}
            <ChatInput
              input={input}
              section={section}
              onInputChange={onInputChange}
              onSectionChange={onSectionChange}
              onSubmit={onSubmit}
              selectedFiles={selectedFiles}
              onFilesSelected={onFilesSelected}
              onTyping={onTyping}
              disabled={!chatInputEnabled}
              disabledMessage={
                ratingBlocking
                  ? "Please complete the quick rating above to continue."
                  : undefined
              }
              isPro={isPro}
              removeBranding={removeBranding}
              primaryColor={primaryColor ?? undefined}
              backgroundColor={backgroundColor}
            />
          </div>
        </>
      )}
    </div>
  );
}

