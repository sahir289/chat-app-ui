"use client";

import React from "react";
import Image from "next/image";

interface WidgetOverviewProps {
  chatbotName: string;
  chatbotLogo: string;
  launcherButtonColor: string;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  leftMessageBackgroundColor?: string | null;
  leftMessageTextColor?: string | null;
  rightMessageBackgroundColor?: string | null;
  rightMessageTextColor?: string | null;
  welcomeMessage: string;
  position: "left" | "right";
}

export function WidgetOverview({
  chatbotName,
  chatbotLogo,
  launcherButtonColor,
  primaryColor,
  backgroundColor,
  textColor,
  leftMessageBackgroundColor,
  leftMessageTextColor,
  rightMessageBackgroundColor,
  rightMessageTextColor,
  welcomeMessage,
  position,
}: WidgetOverviewProps) {
  // Calculate text color for header (white or black based on primary color brightness)
  const getHeaderTextColor = (color: string): string => {
    if (!color) return "#ffffff";
    const hex = color.replace("#", "");
    // Handle 3-digit hex colors
    const fullHex = hex.length === 3 
      ? hex.split('').map(char => char + char).join('')
      : hex;
    
    if (fullHex.length !== 6) return "#ffffff";
    
    try {
      const r = parseInt(fullHex.substring(0, 2), 16);
      const g = parseInt(fullHex.substring(2, 4), 16);
      const b = parseInt(fullHex.substring(4, 6), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness > 128 ? "#1e293b" : "#ffffff";
    } catch {
      return "#ffffff";
    }
  };

  const headerTextColor = getHeaderTextColor(primaryColor);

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Widget Overview</h2>
        <p className="text-sm text-slate-600 mb-6">
          Preview how your widget will appear to visitors
        </p>
      </div>

      {/* Widget Preview */}
      <div className="rounded-xl border-2 border-slate-200 bg-white shadow-lg overflow-hidden">
        <div className="relative" style={{ height: "320px" }}>
          {/* Widget Preview Container */}
          <div
            className="flex flex-col h-full"
            style={{
              ...getBackgroundStyle(backgroundColor),
              color: textColor,
            }}
          >
            {/* Chat Header Preview */}
            <div
              style={{
                backgroundColor: primaryColor,
                color: headerTextColor,
              }}
              className="flex items-center justify-between px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {chatbotLogo ? (
                  <Image
                    key={`header-${chatbotLogo}`}
                    width={32}
                    height={32}
                    src={chatbotLogo}
                    alt={chatbotName || "Chatbot"}
                    unoptimized
                    className="h-8 w-8 shrink-0 rounded-full object-cover shadow-md"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/25 backdrop-blur-sm text-sm font-bold shadow-md">
                    {(chatbotName || "C").charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="space-y-0.5 min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight truncate">
                    {chatbotName || "Chatbot"}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300 animate-pulse"></span>
                    <p className="text-[10px] leading-none opacity-90 truncate">
                      AI Responding
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Body Preview */}
            <div className="flex-1 p-3 space-y-2 overflow-hidden" style={{ minHeight: 0 }}>
              {/* Welcome Message */}
              {welcomeMessage ? (
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    {chatbotLogo ? (
                      <Image
                        key={`welcome-${chatbotLogo}`}
                        width={24}
                        height={24}
                        src={chatbotLogo}
                        alt={chatbotName || "Chatbot"}
                        unoptimized
                        className="h-6 w-6 rounded-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-300 text-xs font-medium text-slate-700">
                        {(chatbotName || "C").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-start flex-1 min-w-0">
                    <div
                      className="max-w-[85%] rounded-2xl rounded-bl-md px-4 py-3 text-sm leading-relaxed"
                      style={{
                        backgroundColor: leftMessageBackgroundColor || primaryColor,
                        color: leftMessageTextColor || textColor,
                      }}
                    >
                      {welcomeMessage}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    {chatbotLogo ? (
                      <Image
                        key={`default-${chatbotLogo}`}
                        width={24}
                        height={24}
                        src={chatbotLogo}
                        alt={chatbotName || "Chatbot"}
                        unoptimized
                        className="h-6 w-6 rounded-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-300 text-xs font-medium text-slate-700">
                        {(chatbotName || "C").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-start flex-1 min-w-0">
                    <div
                      className="max-w-[85%] rounded-2xl rounded-bl-md px-4 py-3 text-sm leading-relaxed"
                      style={{
                        backgroundColor: leftMessageBackgroundColor || primaryColor,
                        color: leftMessageTextColor || textColor,
                      }}
                    >
                      Hello! How can I help you today?
                    </div>
                  </div>
                </div>
              )}

              {/* Sample User Message */}
              <div className="flex gap-2 justify-end">
                <div className="flex flex-col items-end flex-1 min-w-0">
                  <div
                    className="max-w-[85%] rounded-2xl rounded-br-md px-4 py-3 text-sm leading-relaxed"
                    style={{
                      backgroundColor: rightMessageBackgroundColor || primaryColor,
                      color: rightMessageTextColor || "#ffffff",
                    }}
                  >
                    This is a sample message
                  </div>
                </div>
                <div className="relative shrink-0">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-400 text-xs font-medium text-white">
                    U
                  </div>
                </div>
              </div>
            </div>

            {/* Input Area Preview */}
            <div className="border-t p-2" style={{ borderColor: primaryColor + "30" }}>
              <div
                className="rounded-lg px-3 py-1.5 text-xs"
                style={{
                  ...getBackgroundStyle(backgroundColor),
                  border: `1px solid ${primaryColor}30`,
                  color: textColor,
                }}
              >
                Type a message...
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logo Display */}
      {chatbotLogo && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Logo Preview</h3>
          <div className="flex items-center gap-4">
            <Image
              key={`preview-${chatbotLogo}`}
              width={64}
              height={64}
              src={chatbotLogo}
              alt="Logo preview"
              unoptimized
              className="h-16 w-16 rounded-lg object-contain border-2 border-slate-200"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            <div>
              <p className="text-xs font-medium text-slate-600">Logo is displayed in:</p>
              <ul className="text-xs text-slate-500 mt-1 space-y-1">
                <li>• Chat widget header</li>
                <li>• Message bubbles</li>
                <li>• Launcher button</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Position Indicator */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Widget Position</h3>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-20 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 relative">
            <div
              className={`absolute bottom-4 h-12 w-12 rounded-full flex items-center justify-center shadow-lg ${
                position === "right" ? "right-4" : "left-4"
              }`}
              style={{ backgroundColor: launcherButtonColor }}
            >
              <svg
                className="h-6 w-6 text-white"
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
            </div>
          </div>
          <div className="text-sm font-medium text-slate-700 capitalize">{position} side</div>
        </div>
      </div>
    </div>
  );
}

