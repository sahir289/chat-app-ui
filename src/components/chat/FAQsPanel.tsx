"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

/** Platform attribution in the FAQ footer (not the tenant chatbot display name). */
const PLATFORM_BRAND_NAME = "Queries Resolve";

interface FAQsPanelProps {
  faqs: FAQ[];
  onClose: () => void;
  onBackToChat: () => void;
  onFAQClick?: (faq: FAQ) => void;
  primaryColor?: string;
  textColor?: string;
  /** When Pro and true, platform footer branding is hidden (same as chat input watermark). */
  isPro?: boolean;
  removeBranding?: boolean;
}

export function FAQsPanel({
  faqs,
  onClose,
  onBackToChat,
  primaryColor = "#292555",
  textColor = "#ffffff",
  isPro = true,
  removeBranding = false,
}: FAQsPanelProps) {
  const showPlatformBranding = !isPro || !removeBranding;
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFAQId, setExpandedFAQId] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [hoveredFAQId, setHoveredFAQId] = useState<string | null>(null);

  const filteredFAQs = useMemo(() => {
    if (!searchQuery.trim()) {
      return faqs;
    }
    const query = searchQuery.toLowerCase();
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query)
    );
  }, [faqs, searchQuery]);

  const handleFAQClick = (faq: FAQ) => {
    // Toggle expand/collapse
    if (expandedFAQId === faq.id) {
      setExpandedFAQId(null);
    } else {
      setExpandedFAQId(faq.id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div
        style={{
          backgroundColor: primaryColor,
          color: textColor,
        }}
        className="flex items-center justify-between px-4 py-3.5 text-white shadow-md sm:px-5 sm:py-4"
      >
        <h2 className="text-sm font-bold sm:text-base tracking-tight">Frequently Asked Questions</h2>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-sm font-semibold hover:bg-white/30 active:scale-95 transition-all duration-200 shadow-sm sm:h-8 sm:w-8"
          aria-label="Close FAQs"
        >
          ✕
        </button>
      </div>

      {/* Back to Chat button */}
      <div className="px-4 py-2.5 sm:px-5 bg-white border-b border-slate-100">
        <button
          type="button"
          onClick={onBackToChat}
          className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 active:scale-98 transition-all duration-200"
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
          <span>Back to Chat</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="px-4 py-3.5 sm:px-5 bg-white border-b border-slate-100">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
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
            placeholder="Search FAQs..."
            className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 border rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition-all duration-200 placeholder:text-slate-400"
            style={{
              borderColor: searchFocused ? primaryColor : undefined,
              boxShadow: searchFocused ? `0 0 0 2px ${primaryColor}33` : undefined,
            }}
          />
        </div>
      </div>

      {/* FAQ List */}
      <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-5 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent hover:scrollbar-thumb-slate-400">
        {filteredFAQs.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 mb-3">
              <svg
                className="h-6 w-6 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-500">
              {searchQuery ? "No FAQs found matching your search." : "No FAQs available."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFAQs.map((faq) => {
              const isExpanded = expandedFAQId === faq.id;
              const isHovered = hoveredFAQId === faq.id;
              const isActive = isExpanded || isHovered;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl bg-white border border-slate-200 overflow-hidden hover:shadow-sm min-w-0 transition-[border-color,box-shadow] duration-300 ease-in-out"
                  style={{
                    borderColor: isExpanded ? `${primaryColor}99` : isHovered ? `${primaryColor}80` : undefined,
                    boxShadow: isExpanded ? `0 4px 6px -1px ${primaryColor}25, 0 2px 4px -2px ${primaryColor}15` : undefined,
                  }}
                  onMouseEnter={() => setHoveredFAQId(faq.id)}
                  onMouseLeave={() => setHoveredFAQId(null)}
                >
                  <button
                    onClick={() => handleFAQClick(faq)}
                    className="w-full flex items-start justify-between p-4 text-left group active:scale-[0.998] transition-transform duration-150"
                  >
                    <span
                      className="text-sm font-semibold flex-1 min-w-0 pr-3 leading-snug transition-colors duration-200 text-slate-800 wrap-break-word"
                      style={isActive ? { color: primaryColor } : undefined}
                    >
                      {faq.question}
                    </span>
                    <div
                      className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300 ease-in-out ${!isActive ? "bg-slate-100 text-slate-500" : ""}`}
                      style={{
                        ...(isActive ? { backgroundColor: `${primaryColor}20`, color: primaryColor } : {}),
                        transform: isExpanded ? "rotate(90deg)" : undefined,
                      }}
                    >
                      <svg
                        className="h-4 w-4 transition-transform duration-300 ease-in-out"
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
                  </button>
                  <div
                    className="grid transition-[grid-template-rows] duration-300 ease-in-out"
                    style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div
                        className={`px-4 pb-4 pt-0 border-t border-slate-100 min-w-0 transition-opacity duration-300 ease-in-out ${
                          isExpanded ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        <div className="pt-3 min-w-0 overflow-hidden">
                          <p className="text-sm text-slate-600 whitespace-pre-wrap wrap-break-word leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer — hidden for Pro when "Remove branding" is enabled (matches ChatInput watermark) */}
      {showPlatformBranding && (
        <div className="px-4 py-2.5 sm:px-5 border-t border-slate-100 bg-white">
          <Link
            href={process.env.NEXT_PUBLIC_APP_URL || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-xs text-slate-400 hover:text-slate-600 transition-colors duration-200"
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

