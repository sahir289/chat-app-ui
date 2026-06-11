"use client";

import React, { forwardRef, useRef, useEffect } from "react";
import type { CountryCodeItem } from "@/services/data/countryCodes";
import { PhoneDropDown } from "./PhoneDropDown";
import { formatPhoneNumber, getFormattedCursorPosition, normalizePhoneNumber } from "@/validators/phoneFormatter";

interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  selectedCountry: CountryCodeItem | null;
  onCountrySelect: (country: CountryCodeItem) => void;
  error?: string;
  countryCodeError?: string;
  disabled?: boolean;
}

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(({
  value,
  onChange,
  selectedCountry,
  onCountrySelect,
  error,
  countryCodeError,
  disabled = false,
  className = "",
  ...props
}, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const cursorPositionRef = useRef<number>(0);

  // Combine refs
  useEffect(() => {
    if (typeof ref === "function") {
      ref(inputRef.current);
    } else if (ref) {
      ref.current = inputRef.current;
    }
  }, [ref]);

  // Format the display value
  const formattedValue = formatPhoneNumber(value, selectedCountry);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    cursorPositionRef.current = input.selectionStart || 0;

    // Get the raw digits from the input (may include formatting)
    const inputValue = input.value;
    
    // Get phone length based on selected country
    const phoneLength = selectedCountry?.phone_length || 15;
    
    // Normalize the phone number:
    // - Removes all non-digit characters
    // - Limits to phone_length (or phone_length + 1 if starts with 0)
    // Returns clean digits without formatting
    const normalizedValue = normalizePhoneNumber(inputValue, phoneLength);

    // Update the raw value (normalized, without formatting)
    onChange(normalizedValue);

    // Set cursor position after formatting
    setTimeout(() => {
      if (inputRef.current) {
        const newFormatted = formatPhoneNumber(normalizedValue, selectedCountry);
        const newCursorPos = getFormattedCursorPosition(
          inputValue,
          newFormatted,
          cursorPositionRef.current
        );
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Store cursor position on keydown
    const input = e.currentTarget;
    cursorPositionRef.current = input.selectionStart || 0;

    // Allow only digits, backspace, delete, arrow keys, tab, etc.
    const allowedKeys = [
      "Backspace",
      "Delete",
      "Tab",
      "Escape",
      "Enter",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ];

    // Allow Ctrl/Cmd + A, C, V, X for select all, copy, paste, cut
    if (e.ctrlKey || e.metaKey) {
      if (["a", "c", "v", "x"].includes(e.key.toLowerCase())) {
        return;
      }
    }

    // If it's an allowed key, let it through
    if (allowedKeys.includes(e.key)) {
      return;
    }

    // If it's not a digit, prevent input
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div className="w-full">
      <div
        data-phone-field="true"
        className={`flex h-[46px] items-stretch overflow-hidden rounded-lg border bg-white shadow-sm transition-all ${
          error || countryCodeError
            ? "border-rose-400 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/20"
            : "border-slate-300 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20"
        }`}
      >
        <PhoneDropDown
          selectedCountry={selectedCountry}
          onSelect={onCountrySelect}
          disabled={disabled}
          error={countryCodeError}
          merged
          className="shrink-0 border-r border-slate-200"
        />
        <div className="flex-1 min-w-0">
          <input
            ref={inputRef}
            type="tel"
            value={formattedValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={
              selectedCountry
                ? `Enter ${selectedCountry.phone_length} digits${selectedCountry.phone_length > 0 ? ` (or ${selectedCountry.phone_length + 1} with leading 0)` : ""}`
                : "Enter phone number"
            }
            maxLength={selectedCountry ? selectedCountry.phone_length + 11 : 25} // Extra space for formatting chars + leading 0
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={Boolean(error)}
            className={`h-full w-full border-0 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 transition-all focus:outline-none focus:ring-0 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed ${className}`}
            {...props}
          />
        </div>
      </div>
      {countryCodeError && (
        <p className="mt-1.5 text-[13px] leading-5 text-red-600">{countryCodeError}</p>
      )}
      {error && (
        <p className="mt-1.5 text-[13px] leading-5 text-red-600">{error}</p>
      )}
    </div>
  );
});

PhoneInput.displayName = "PhoneInput";

