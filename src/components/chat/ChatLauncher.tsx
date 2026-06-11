import { useState } from "react";

interface ChatLauncherProps {
  isInIframe: boolean;
  onClick: () => void;
  launcherButtonColor?: string | null;
  position?: string | null;
  /** Previous chat ended — label the launcher as starting a new chat. */
  closedConversation?: boolean;
}

export function ChatLauncher({ isInIframe, onClick, launcherButtonColor, position, closedConversation = false }: ChatLauncherProps) {
  const [isHovered, setIsHovered] = useState(false);

  const widgetPosition = position || "right";
  
  const positionClass = widgetPosition === "left" 
    ? (isInIframe ? "absolute bottom-4 left-4" : "fixed bottom-4 left-4 sm:bottom-6 sm:left-8")
    : (isInIframe ? "absolute bottom-4 right-4" : "fixed bottom-4 right-4 sm:bottom-6 sm:right-8");

  const buttonColor = launcherButtonColor || "#292555";
  
  // Convert hex color to rgba for box shadow
  const hexToRgba = (hex: string, alpha: number): string => {
    // Remove # if present
    hex = hex.replace("#", "");
    // Handle 3-character hex
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    // Handle 8-character hex with alpha (strip alpha)
    if (hex.length === 8) {
      hex = hex.substring(0, 6);
    }
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundColor: buttonColor,
        boxShadow: isHovered 
          ? `0 12px 40px ${hexToRgba(buttonColor, 0.6)}`
          : `0 8px 30px ${hexToRgba(buttonColor, 0.5)}`,
        transform: isHovered ? "scale(1.05)" : "scale(1)",
      }}
      className={`z-50 flex h-14 w-14 items-center justify-center rounded-full text-sm font-bold text-white active:scale-95 transition-all duration-200 sm:h-16 sm:w-16 ${positionClass}`}
      aria-label={closedConversation ? "Start new chat" : "Open chat"}
      title={closedConversation ? "Start new chat" : "Open chat"}
    >
      <svg
        className="h-5 w-5 sm:h-6 sm:w-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
    </button>
  );
}

