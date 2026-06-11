import { FormEvent, useRef, useState, useEffect, useLayoutEffect } from "react";
import { Section } from "./types";
import { Watermark } from "./Watermark";
import {
  ATTACHMENT_ACCEPT_ATTR,
  MAX_IMAGES_PER_MESSAGE,
  MAX_PDFS_PER_MESSAGE,
  MAX_TOTAL_FILES_PER_MESSAGE,
} from "@/constants/attachmentLimits";
import {
  mergeAttachmentsWithPdfReplacement,
  validateAttachmentBatch,
  validateAttachmentSelection,
} from "@/utils/attachmentValidation";

// Message length limits (matching backend validation)
const VISITOR_MAX_LENGTH = 250;
const AUTHENTICATED_MAX_LENGTH = 250;

interface ChatInputProps {
  input: string;
  section: Section;
  onInputChange: (value: string) => void;
  onSectionChange: (value: Section) => void;
  onSubmit: (e: FormEvent, files?: File[]) => void;
  onFilesSelected?: (files: File[]) => void;
  selectedFiles?: File[];
  isVisitor?: boolean;
  onTyping?: (isTyping: boolean) => void;
  disabled?: boolean;
  disabledMessage?: string;
  isPro?: boolean;
  removeBranding?: boolean;
  primaryColor?: string;
  backgroundColor?: string;
}

export function ChatInput({
  input,
  onInputChange,
  onSubmit,
  onFilesSelected,
  selectedFiles = [],
  isVisitor = true,
  onTyping,
  disabled = false,
  disabledMessage,
  isPro = true,
  removeBranding = false,
  primaryColor = "#292555",
  backgroundColor = "#F4F7FF",
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fileValidationMessage, setFileValidationMessage] = useState<{ type: "error" | "warning"; text: string } | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingStateRef = useRef<boolean>(false);

  const maxLength = isVisitor ? VISITOR_MAX_LENGTH : AUTHENTICATED_MAX_LENGTH;

  const MIN_TEXTAREA_HEIGHT = 40;
  const MAX_TEXTAREA_HEIGHT = 96;

  // Auto-resize: scrollHeight can read as 0 during rapid typing if we only use height:auto.
  // Shrink first, measure after layout (rAF), and always enforce a minimum line height.
  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = `${MIN_TEXTAREA_HEIGHT}px`;
    const measure = () => {
      if (!textareaRef.current) return;
      const next = Math.min(
        Math.max(textareaRef.current.scrollHeight, MIN_TEXTAREA_HEIGHT),
        MAX_TEXTAREA_HEIGHT
      );
      textareaRef.current.style.height = `${next}px`;
    };
    requestAnimationFrame(measure);
  };

  useLayoutEffect(() => {
    autoResize();
  }, [input]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    const files = Array.from(e.target.files || []);

    const validationError = validateAttachmentSelection(selectedFiles, files);
    if (validationError) {
      setFileValidationMessage(validationError);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setFileValidationMessage(null);

    if (files.length > 0 && onFilesSelected) {
      onFilesSelected(mergeAttachmentsWithPdfReplacement(selectedFiles, files));
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setFileValidationMessage(null);
    if (onFilesSelected) {
      onFilesSelected(selectedFiles.filter((_, i) => i !== index));
    }
  };

  useEffect(() => {
    if (input.length <= maxLength) setValidationError(null);
  }, [input, maxLength]);

  const handleTyping = (isTyping: boolean) => {
    if (onTyping && lastTypingStateRef.current !== isTyping) {
      onTyping(isTyping);
      lastTypingStateRef.current = isTyping;
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        if (onTyping) { onTyping(false); lastTypingStateRef.current = false; }
      }, 2000);
    }
  };

  const handleInputChange = (value: string) => {
    if (disabled) return;
    if (value.length > maxLength) {
      setValidationError(`Message cannot exceed ${maxLength} characters.`);
      const truncated = value.slice(0, maxLength);
      if (truncated !== input) {
        onInputChange(truncated);
        handleTyping(truncated.trim().length > 0);
      }
      return;
    }
    if (validationError) setValidationError(null);
    onInputChange(value);
    handleTyping(value.trim().length > 0);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    handleTyping(false);
    if (input.length > maxLength) return;

    const validationError = validateAttachmentBatch(selectedFiles);
    if (validationError) { setFileValidationMessage(validationError); return; }

    setFileValidationMessage(null);
    onSubmit(e, selectedFiles.length > 0 ? selectedFiles : undefined);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as FormEvent);
    }
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (onTyping && lastTypingStateRef.current) onTyping(false);
    };
  }, [onTyping]);

  const hasInvalidSelectedFiles = Boolean(validateAttachmentBatch(selectedFiles));
  const isSendReady = (input.trim().length > 0 || selectedFiles.length > 0) && !disabled && !hasInvalidSelectedFiles && !validationError;

  return (
    <div
      className="relative z-20 mt-auto flex-none shrink-0 w-full border-t border-slate-100 px-3 pb-3 pt-2.5 overflow-hidden"
      style={{ backgroundColor }}
    >
      {/* Disabled / validation banners */}
      {disabled && disabledMessage && (
        <div className="mb-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-700">
          {disabledMessage}
        </div>
      )}
      {fileValidationMessage && (
        <div
          className={`mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] border ${
            fileValidationMessage.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-amber-50 border-amber-200 text-amber-700"
          }`}
          role="alert"
        >
          <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {fileValidationMessage.type === "error" ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            )}
          </svg>
          <span>{fileValidationMessage.text}</span>
        </div>
      )}

      {/* Selected files preview */}
      {selectedFiles.length > 0 && (
        <div className="mb-2">
          <div className="flex flex-wrap gap-1.5">
            {selectedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10.5px] text-slate-700"
              >
                <svg className="h-3 w-3 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="truncate max-w-[100px]">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={`Remove ${file.name}`}
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          {(() => {
            const imageCount = selectedFiles.filter((f) => f.type.startsWith("image/")).length;
            const pdfCount = selectedFiles.filter((f) => f.type === "application/pdf").length;
            const warnings: string[] = [];
            if (imageCount >= MAX_IMAGES_PER_MESSAGE) warnings.push(`Max ${MAX_IMAGES_PER_MESSAGE} images`);
            if (pdfCount >= MAX_PDFS_PER_MESSAGE) warnings.push("Max 1 PDF");
            if (selectedFiles.length >= MAX_TOTAL_FILES_PER_MESSAGE) warnings.push(`Max ${MAX_TOTAL_FILES_PER_MESSAGE} files`);
            return warnings.length > 0 ? (
              <p className="mt-1 text-[10px] text-amber-600">{warnings.join(" · ")}</p>
            ) : null;
          })()}
        </div>
      )}

      {/* Character limit error */}
      {validationError && (
        <div
          id="message-length-error"
          className="mb-2 flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-[10.5px] text-red-700"
          role="alert"
        >
          <svg className="h-3 w-3 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{validationError}</span>
        </div>
      )}

      {/* Input row (attach + text + send inside one bordered box) */}
      <form onSubmit={handleSubmit} className="w-full">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT_ATTR}
          onChange={handleFileSelect}
          disabled={disabled}
          className="hidden"
          id="widget-file-input"
        />

        <div
          className={`flex min-h-[52px] w-full items-end gap-1.5 overflow-hidden rounded-2xl border px-2 py-2 transition-[border-color,box-shadow] duration-200 sm:gap-2 sm:px-3 ${
            validationError
              ? "border-red-300 bg-white ring-1 ring-inset ring-red-200"
              : disabled
              ? "border-slate-200 bg-slate-50"
              : "border-slate-200 bg-white hover:border-slate-300 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-100/80"
          }`}
        >
          <label
            htmlFor="widget-file-input"
            className={`mb-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors ${
              disabled
                ? "cursor-not-allowed text-slate-300"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            }`}
            title="Attach file"
            aria-label="Attach file"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.414a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </label>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={maxLength}
            disabled={disabled}
            placeholder="Type your message..."
            rows={1}
            className="block min-h-[40px] min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-2 text-[12px] leading-snug text-slate-800 shadow-none outline-none ring-0 scheme-light placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-slate-300"
            style={{ maxHeight: `${MAX_TEXTAREA_HEIGHT}px` }}
            aria-label="Message input"
            aria-invalid={validationError ? "true" : "false"}
            aria-describedby={validationError ? "message-length-error" : undefined}
          />

          <button
            type="submit"
            disabled={!isSendReady}
            className="mb-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-opacity duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 hover:opacity-90"
            style={{ backgroundColor: primaryColor }}
            aria-label="Send message"
            title="Send message"
          >
            <svg
              className="block h-3.5 w-3.5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>

      {/* Watermark */}
      {(!isPro || !removeBranding) && (
        <div className="pt-1.5">
          <Watermark />
        </div>
      )}
    </div>
  );
}
