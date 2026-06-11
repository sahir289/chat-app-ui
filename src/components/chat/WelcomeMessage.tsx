import { QuickRepliesList, type QuickReplyItem } from "./QuickRepliesList";

interface WelcomeMessageProps {
  chatbotName?: string | null;
  welcomeMessage?: string | null;
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  quickReplies?: QuickReplyItem[];
  onQuickReplyClick?: (
    message: string,
    messageId?: string,
    buttonLabel?: string,
    quickReplyId?: string
  ) => void;
}

export function WelcomeMessage({
  chatbotName,
  welcomeMessage,
  primaryColor = "#292555",
  textColor = "#ffffff",
  leftMessageBackgroundColor = null,
  leftMessageTextColor = null,
  quickReplies,
  onQuickReplyClick,
}: WelcomeMessageProps) {
  const displayName = chatbotName || "Queries Resolve";
  const customMessage = welcomeMessage || "Hello! I'm Mitra. How can I help you today?";
  const bubbleBg = leftMessageBackgroundColor || primaryColor;
  const bubbleText = leftMessageTextColor || textColor;

  return (
    <div className="space-y-3 pt-2 pb-2">
      <div className="flex items-end gap-2 sm:gap-3">
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-white text-[10px] font-bold shadow-sm sm:h-8 sm:w-8 sm:text-xs"
          style={{ backgroundColor: primaryColor }}
        >
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0 max-w-[85%] sm:max-w-[80%] md:max-w-[75%]">
          <div
            className="rounded-2xl rounded-bl-md px-4 py-3 text-sm leading-relaxed"
            style={{
              backgroundColor: bubbleBg,
              color: bubbleText,
            }}
          >
            <p className="font-medium">
              👋 {customMessage}
            </p>
          </div>
        </div>
      </div>
      {quickReplies && quickReplies.length > 0 && onQuickReplyClick && (
        <QuickRepliesList
          visibleQuickReplies={quickReplies}
          primaryColor={primaryColor}
          onQuickReplyClick={onQuickReplyClick}
        />
      )}
    </div>
  );
}

