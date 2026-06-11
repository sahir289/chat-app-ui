"use client";

import React, { useState, useEffect, useRef } from "react";
import { Key, RefreshCw } from "lucide-react";
import { generateStrongPassword } from "@/utils/passwordGenerator";

interface PasswordSuggestionDropdownProps {
  onUsePassword: (password: string) => void;
  onClose?: () => void;
}

/**
 * Highlights special characters in the password
 */
function highlightSpecialChars(password: string): React.ReactNode {
  // Match special characters: !@#$%^&*()_+-=[]{}|;:,.<>?
  const specialCharRegex = /[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = specialCharRegex.exec(password)) !== null) {
    // Add text before the special character
    if (match.index > lastIndex) {
      parts.push(
        <span key={`text-${lastIndex}`}>{password.substring(lastIndex, match.index)}</span>
      );
    }
    // Add highlighted special character
    parts.push(
      <span key={`special-${match.index}`} className="text-orange-500 font-semibold">
        {match[0]}
      </span>
    );
    lastIndex = match.index + 1;
  }

  // Add remaining text
  if (lastIndex < password.length) {
    parts.push(
      <span key={`text-${lastIndex}`}>{password.substring(lastIndex)}</span>
    );
  }

  return parts.length > 0 ? parts : <span>{password}</span>;
}

export const PasswordSuggestionDropdown: React.FC<PasswordSuggestionDropdownProps> = ({
  onUsePassword,
  onClose,
}) => {
  const [suggestedPassword, setSuggestedPassword] = useState<string>(() => generateStrongPassword());
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose?.();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const handleRefresh = () => {
    setSuggestedPassword(generateStrongPassword());
  };

  const handleUsePassword = () => {
    onUsePassword(suggestedPassword);
    onClose?.();
  };

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50"
    >
      <div className="p-3 space-y-2">
        {/* Use generated password option */}
        <button
          type="button"
          onClick={handleUsePassword}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-md transition-colors"
        >
          <Key className="w-4 h-4 text-blue-500" />
          <span className="text-blue-600 font-medium">Use generated password</span>
        </button>

        {/* Generated password display */}
        <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-md">
          <div className="flex-1 font-mono text-sm text-slate-900 break-all">
            {highlightSpecialChars(suggestedPassword)}
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-md transition-colors"
            aria-label="Generate new password"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

