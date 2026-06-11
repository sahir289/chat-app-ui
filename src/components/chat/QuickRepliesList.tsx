"use client";

import { useState } from "react";

export type QuickReplyItem = { id: string; label: string; message: string };

interface QuickRepliesListProps {
  visibleQuickReplies: QuickReplyItem[];
  primaryColor: string;
  messageId?: string;
  onQuickReplyClick?: (
    message: string,
    messageId?: string,
    buttonLabel?: string,
    quickReplyId?: string
  ) => void;
}

export function QuickRepliesList({
  visibleQuickReplies,
  primaryColor,
  messageId,
  onQuickReplyClick,
}: QuickRepliesListProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const primaryHex = primaryColor.startsWith("#") ? primaryColor : `#${primaryColor}`;
  const borderColor = `${primaryHex}99`;
  const bgHover = `${primaryHex}18`;

  return (
    <div className="flex flex-wrap gap-2 mt-2 ml-10">
      {visibleQuickReplies.map((qr) => {
        const isActive = activeId === qr.id;
        return (
          <button
            key={qr.id}
            type="button"
            onClick={() =>
              onQuickReplyClick?.(qr.message, messageId, qr.label, qr.id)
            }
            onMouseEnter={() => setActiveId(qr.id)}
            onMouseLeave={() => setActiveId(null)}
            className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none"
            style={{
              backgroundColor: isActive ? bgHover : "#ffffff",
              borderWidth: "1px",
              borderStyle: "solid",
              borderColor,
              color: primaryHex,
              outline: "none",
            }}
          >
            {qr.label}
          </button>
        );
      })}
    </div>
  );
}
