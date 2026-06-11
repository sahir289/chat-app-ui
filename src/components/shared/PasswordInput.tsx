"use client";

import React, { useState, useRef, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { PasswordSuggestionDropdown } from "./PasswordSuggestionDropdown";

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  showPasswordSuggestion?: boolean;
  onPasswordSuggested?: (password: string) => void;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({ 
  className = "", 
  label,
  error,
  icon,
  showPasswordSuggestion = false,
  onPasswordSuggested,
  suppressHydrationWarning,
  value,
  onChange,
  onFocus,
  onBlur,
  ...props 
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Close suggestion dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestion(false);
      }
    };

    if (showSuggestion) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showSuggestion]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (showPasswordSuggestion && !value) {
      setShowSuggestion(true);
    }
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Delay to allow click on suggestion dropdown
    setTimeout(() => {
      setShowSuggestion(false);
    }, 200);
    onBlur?.(e);
  };

  const handleUsePassword = (password: string) => {
    if (onChange) {
      const syntheticEvent = {
        target: { value: password },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange(syntheticEvent);
    }
    // Call the optional callback for additional handling (e.g., updating confirm password)
    onPasswordSuggested?.(password);
    setShowSuggestion(false);
  };

  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-[#292555]/85">
          {label}
        </label>
      )}
      <div className="relative" ref={containerRef}>
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input
          ref={inputRef}
          type={showPassword ? "text" : "password"}
          className={`w-full rounded-xl border ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-[#292555]/15 focus:border-[var(--color-primary)] focus:ring-[#292555]/15'} bg-white ${icon ? 'pl-10' : 'pl-4'} ${showPasswordSuggestion ? 'pr-20' : 'pr-12'} py-2.5 text-sm text-[#292555] placeholder:text-[#292555]/40 shadow-sm transition-all focus:outline-none focus:ring-4 ${className}`}
          suppressHydrationWarning={suppressHydrationWarning ?? true}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label={showPassword ? "Hide password" : "Show password"}
          suppressHydrationWarning
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5" />
          ) : (
            <Eye className="w-5 h-5" />
          )}
        </button>
        {showPasswordSuggestion && showSuggestion && (
          <PasswordSuggestionDropdown
            onUsePassword={handleUsePassword}
            onClose={() => setShowSuggestion(false)}
          />
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
};

