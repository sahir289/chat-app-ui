"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { countryCodes, type CountryCodeItem } from "@/services/data/countryCodes";

interface PhoneDropDownProps {
  selectedCountry: CountryCodeItem | null;
  onSelect: (country: CountryCodeItem) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
  merged?: boolean;
}

export const PhoneDropDown: React.FC<PhoneDropDownProps> = ({
  selectedCountry,
  onSelect,
  disabled = false,
  error,
  className = "",
  merged = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  // Normalize search term: remove +, spaces, and convert to lowercase
  const normalizeSearchTerm = (term: string): string => {
    return term.replaceAll(/[+\s]/g, "").toLowerCase();
  };

  // Filter countries based on search term with improved matching
  const filteredCountries = React.useMemo(() => {
    if (!searchTerm.trim()) {
      return countryCodes;
    }

    const normalizedSearch = normalizeSearchTerm(searchTerm);
    const searchLower = searchTerm.toLowerCase().trim();

    return countryCodes
      .map((country) => {
        let score = 0;
        const nameLower = country.name.toLowerCase();
        const codeLower = country.code.toLowerCase();
        const dialCodeNormalized = normalizeSearchTerm(country.dial_code);

        // Exact code match (highest priority)
        if (codeLower === searchLower) {
          score = 100;
        }
        // Code starts with search term
        else if (codeLower.startsWith(searchLower)) {
          score = 90;
        }
        // Code includes search term
        else if (codeLower.includes(searchLower)) {
          score = 80;
        }
        // Exact name match
        else if (nameLower === searchLower) {
          score = 95;
        }
        // Name starts with search term
        else if (nameLower.startsWith(searchLower)) {
          score = 85;
        }
        // Name includes search term
        else if (nameLower.includes(searchLower)) {
          score = 70;
        }
        // Check if any word in the name starts with search term (e.g., "usa" matches "United States")
        else {
          const nameWords = nameLower.split(/\s+/);
          const matchingWord = nameWords.find((word) => word.startsWith(searchLower));
          if (matchingWord) {
            score = 75;
          }
          // Check if search term matches multiple words (e.g., "us" matches "United States")
          else if (nameWords.some((word) => word.includes(searchLower))) {
            score = 65;
          }
          // Check if search term matches initials (e.g., "us" matches "United States" -> U + S)
          else if (searchLower.length <= 4) {
            const initials = nameWords.map((word) => word[0] || "").join("");
            if (initials.startsWith(searchLower) || initials.includes(searchLower)) {
              score = 72;
            }
            // Check if search term matches first letters of words in order (e.g., "usa" -> U, S, A)
            else if (searchLower.length >= initials.length) {
              // Check if search term starts with initials and continues with characters from words
              let searchIndex = 0;
              let matchesInitials = true;
              
              // First, verify it starts with initials
              for (let i = 0; i < initials.length && searchIndex < searchLower.length; i++) {
                if (searchLower[searchIndex] === initials[i]) {
                  searchIndex++;
                } else {
                  matchesInitials = false;
                  break;
                }
              }
              
              // If it matches initials, check if remaining characters appear in the words
              if (matchesInitials && searchIndex < searchLower.length) {
                const remainingSearch = searchLower.slice(searchIndex);
                const allWords = nameLower.replaceAll(/\s+/g, "");
                if (allWords.includes(remainingSearch)) {
                  score = 70;
                }
              }
            }
          }
          // Check if search term appears as substring in concatenated name (for abbreviations)
          else if (nameLower.replaceAll(/\s+/g, "").includes(searchLower)) {
            score = 60;
          }
        }

        // Dial code exact match (without +)
        if (dialCodeNormalized === normalizedSearch) {
          score = Math.max(score, 88);
        }
        // Dial code includes search term (without +)
        else if (dialCodeNormalized.includes(normalizedSearch)) {
          score = Math.max(score, 60);
        }
        // Dial code with + included
        else if (country.dial_code.toLowerCase().includes(searchLower)) {
          score = Math.max(score, 60);
        }

        return { country, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.country);
  }, [searchTerm]);

  // Calculate dropdown position
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const updatePosition = () => {
        if (buttonRef.current) {
          const buttonRect = buttonRef.current.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const margin = 16; // Minimum margin from viewport edges

          // When used inside the merged phone field, anchor dropdown to that full field width.
          const phoneField = buttonRef.current.closest('[data-phone-field="true"]') as HTMLElement | null;
          let contentLeft = buttonRect.left + window.scrollX;
          let contentWidth = 360; // Default width

          if (phoneField) {
            const fieldRect = phoneField.getBoundingClientRect();
            contentLeft = fieldRect.left + window.scrollX;
            contentWidth = fieldRect.width;
          }
          
          // Ensure dropdown doesn't exceed viewport
          const maxWidth = viewportWidth - (contentLeft - window.scrollX) - margin;
          const dropdownWidth = Math.min(contentWidth, maxWidth);
          
          // Set position to match form content area
          let left = contentLeft;
          
          // Final safety check: ensure it doesn't go beyond viewport bounds
          if (left + dropdownWidth > viewportWidth - margin) {
            left = viewportWidth - dropdownWidth - margin;
          }
          if (left < margin) {
            left = margin;
          }
          
          setDropdownPosition({
            top: buttonRect.bottom + window.scrollY + 6,
            left: left,
            width: dropdownWidth,
          });
        }
      };

      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (country: CountryCodeItem) => {
    onSelect(country);
    setIsOpen(false);
    setSearchTerm("");
  };

  const dropdownContent = isOpen && typeof window !== "undefined" ? (
    createPortal(
      <div
        ref={dropdownRef}
        className="fixed z-[9999] max-h-[320px] min-w-[280px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5 animate-dropdown"
        style={{
          top: `${dropdownPosition.top}px`,
          left: `${dropdownPosition.left}px`,
          width: `${dropdownPosition.width}px`,
        }}
      >
        {/* Search Section */}
        <div className="p-3 border-b border-slate-200 bg-slate-50/80">
          <div className="relative w-full">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none z-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search country or code..."
              value={searchTerm}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-10 py-2.5 text-sm text-slate-900 caret-slate-900 placeholder-slate-400 focus:border-purple-500 focus:text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all duration-200 shadow-sm hover:border-slate-400"
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
            {searchTerm && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchTerm("");
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-slate-100 transition-colors z-10"
                aria-label="Clear search"
              >
                <svg
                  className="h-3.5 w-3.5 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Countries List */}
        <div className="max-h-[240px] overflow-y-auto custom-scrollbar">
          {filteredCountries.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <svg
                className="mx-auto h-10 w-10 text-slate-300 mb-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-sm font-medium text-slate-600 mb-1">No countries found</p>
              <p className="text-xs text-slate-400">Try searching by name, code, or dial code</p>
            </div>
          ) : (
            <div className="py-1">
              {filteredCountries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleSelect(country)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all duration-150 ${
                    selectedCountry?.code === country.code
                      ? "bg-purple-50 text-purple-900 hover:bg-purple-100 border-l-2 border-purple-500"
                      : "text-slate-700 hover:bg-slate-50 border-l-2 border-transparent"
                  }`}
                >
                  <span className="font-bold text-sm min-w-[70px] text-slate-900 tabular-nums">
                    {country.dial_code}
                  </span>
                  <span className="flex-1 text-sm font-medium truncate pr-2">
                    {country.name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md shrink-0 ${
                      selectedCountry?.code === country.code
                        ? "bg-purple-200 text-purple-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {country.code}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>,
      document.body
    )
  ) : null;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex h-full min-w-[75px] items-center justify-between gap-1 bg-white px-3.5 text-sm text-slate-900 transition-all duration-200 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed ${
          merged
            ? "rounded-l-lg border-0 focus:bg-slate-50"
            : "rounded-lg border shadow-sm focus:ring-2 hover:border-slate-400"
        } ${
          error
            ? merged
              ? "text-rose-700"
              : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
            : merged
              ? "text-slate-900"
              : "border-slate-300 focus:border-purple-500 focus:ring-purple-500/20"
        } ${isOpen ? (merged ? "bg-slate-50" : "ring-2 ring-purple-500/20 border-purple-500 shadow-md") : ""} ${className}`}
      >
        <span className="text-sm font-semibold text-slate-800 tracking-tight">
          {selectedCountry?.dial_code || "+1"}
        </span>
        <svg
          className={`h-4 w-4 text-slate-500 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-purple-600" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {dropdownContent}
    </div>
  );
};

