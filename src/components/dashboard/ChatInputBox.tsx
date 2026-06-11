import { useState, useRef, useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";
import { restoreSession, refreshAccessToken, clearAuthData } from "@/utils/authClient";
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
import { Paperclip, Send, X, FileText } from "lucide-react";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const MAX_MESSAGE_LENGTH = 250;
const FILE_ATTACHMENT_PLACEHOLDER = "File attachment";

interface ChatInputBoxProps {
  onSend: (message: string, files?: File[]) => Promise<string | null>;
  disabled?: boolean;
  placeholder?: string;
  chatId?: string | null;
  onAttachmentsUploaded?: (messageId: string) => void;
  onTyping?: (isTyping: boolean) => void;
  uploadDisabled?: boolean;
  uploadDisabledMessage?: string;
}

interface SelectedFile {
  file: File;
  id: string;
  progress: number;
  error?: string;
}

export const ChatInputBox: React.FC<ChatInputBoxProps> = ({
  onSend,
  disabled = false,
  placeholder = "Type your message...",
  onAttachmentsUploaded,
  onTyping,
  uploadDisabled = false,
  uploadDisabledMessage = "Upgrade to Pro plan to upload files",
}) => {
  const { success } = useToast();
  const [message, setMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [validationMessage, setValidationMessage] = useState<{ type: "error" | "warning"; text: string } | null>(null);
  const [messageLengthError, setMessageLengthError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingStateRef = useRef<boolean>(false);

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

  const handleSend = async () => {
    if ((!message.trim() && selectedFiles.length === 0) || disabled) return;
    if (message.length > MAX_MESSAGE_LENGTH) {
      setMessageLengthError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }
    handleTyping(false);
    const files = selectedFiles.map((sf) => sf.file);
    if (uploadDisabled && files.length > 0) {
      setValidationMessage({ type: "warning", text: uploadDisabledMessage });
      return;
    }
    const validationError = validateAttachmentBatch(files);
    if (validationError) { setValidationMessage(validationError); return; }
    setValidationMessage(null);
    const trimmedMessage = message.trim();
    const messageToSend = trimmedMessage || (files.length > 0 ? FILE_ATTACHMENT_PLACEHOLDER : "");
    const messageId = await onSend(messageToSend, files.length > 0 ? files : undefined);
    if (messageId && files.length > 0) {
      await uploadFiles(messageId, files);
    }
    setMessage("");
    setSelectedFiles([]);
  };

  const uploadFiles = async (messageId: string, files: File[]) => {
    const restored = await restoreSession();
    if (!restored) {
      setValidationMessage({ type: "error", text: "Session expired. Please log in again." });
      return;
    }
    setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, progress: 0, error: undefined })));
    const buildFormData = () => {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      formData.append("messageId", messageId);
      return formData;
    };
    const executeUpload = async (hasRetried: boolean): Promise<void> => {
      await new Promise<void>((resolve) => {
        try {
          const xhr = new XMLHttpRequest();
          const formData = buildFormData();
          xhr.upload.addEventListener("progress", (e) => {
            if (e.lengthComputable) {
              const progress = Math.round((e.loaded / e.total) * 100);
              setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, progress })));
            }
          });
          xhr.addEventListener("load", async () => {
            if (xhr.status === 401 && !hasRetried) {
              const refreshSuccess = await refreshAccessToken();
              if (refreshSuccess) { await executeUpload(true); resolve(); return; }
              clearAuthData();
              setValidationMessage({ type: "error", text: "Session expired. Please log in again." });
              resolve(); return;
            }
            if (xhr.status === 201) {
              try {
                const response = JSON.parse(xhr.responseText);
                if (response?.data?.warnings?.length > 0) {
                  const fileNameRegex = /^([^:]+):/;
                  const failedFileNames = response.data.warnings.map((w: string) => { const match = fileNameRegex.exec(w); return match ? match[1] : null; }).filter(Boolean);
                  setSelectedFiles((prev) => prev.map((sf) => failedFileNames.includes(sf.file.name) ? { ...sf, error: "Upload failed", progress: 0 } : { ...sf, progress: 100 }));
                  setValidationMessage({ type: "warning", text: `Some files couldn't be uploaded: ${response.data.warnings.join(", ")}` });
                } else {
                  setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, progress: 100 })));
                  const fileCount = files.length;
                  success(`Successfully uploaded ${fileCount} file${fileCount > 1 ? "s" : ""}`);
                }
                setTimeout(() => setSelectedFiles((prev) => prev.filter((sf) => sf.progress === 100 && !sf.error)), 500);
                if (onAttachmentsUploaded) onAttachmentsUploaded(messageId);
              } catch {
                setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, error: "Upload failed", progress: 0 })));
                setValidationMessage({ type: "error", text: "Failed to upload files. Please try again." });
              }
            } else {
              setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, error: "Upload failed", progress: 0 })));
              try {
                const errorResponse = JSON.parse(xhr.responseText);
                setValidationMessage({ type: "error", text: errorResponse.error || errorResponse.message || "Failed to upload files." });
              } catch { setValidationMessage({ type: "error", text: "Failed to upload files. Please try again." }); }
            }
            resolve();
          });
          xhr.addEventListener("error", () => {
            setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, error: "Network error", progress: 0 })));
            setValidationMessage({ type: "error", text: "Network error. Please check your connection." });
            resolve();
          });
          xhr.withCredentials = true;
          xhr.open("POST", `${BACKEND_URL}/api/attachments`);
          xhr.send(formData);
        } catch {
          setSelectedFiles((prev) => prev.map((sf) => ({ ...sf, error: "Upload failed", progress: 0 })));
          setValidationMessage({ type: "error", text: "Failed to upload files. Please try again." });
          resolve();
        }
      });
    };
    await executeUpload(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || uploadDisabled) { if (fileInputRef.current) fileInputRef.current.value = ""; return; }
    const files = Array.from(e.target.files || []);
    const existingFiles = selectedFiles.map((sf) => sf.file);
    const validationError = validateAttachmentSelection(existingFiles, files);
    if (validationError) {
      setValidationMessage(validationError);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setValidationMessage(null);
    if (files.length > 0) {
      setSelectedFiles((prev) => {
        const existingFiles = prev.map((sf) => sf.file);
        const mergedFiles = mergeAttachmentsWithPdfReplacement(existingFiles, files);
        const existingByFile = new Map(prev.map((sf) => [sf.file, sf]));
        return mergedFiles.map((file) => existingByFile.get(file) || { file, id: `file-${Date.now()}-${Math.random()}`, progress: 0 });
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (id: string) => {
    setValidationMessage(null);
    setSelectedFiles((prev) => prev.filter((sf) => sf.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (onTyping && lastTypingStateRef.current) onTyping(false);
    };
  }, [onTyping]);

  useEffect(() => { if (uploadDisabled) setSelectedFiles([]); }, [uploadDisabled]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const imageCount = selectedFiles.filter((sf) => sf.file.type.startsWith("image/")).length;
  const pdfCount = selectedFiles.filter((sf) => sf.file.type === "application/pdf").length;
  const selectedFileValidation = validateAttachmentBatch(selectedFiles.map((sf) => sf.file));
  const hasValidFiles = selectedFileValidation === null;
  const hasValidMessageLength = message.length <= MAX_MESSAGE_LENGTH;
  const isReady =
    (message.trim().length > 0 || selectedFiles.length > 0) &&
    !disabled &&
    hasValidFiles &&
    hasValidMessageLength;

  const charPct = (message.length / MAX_MESSAGE_LENGTH) * 100;

  return (
    <div className="border-t border-slate-100 bg-white px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3">
      {/* Validation banners */}
      {(messageLengthError || validationMessage) && (
        <div
          className={`mb-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-[12.5px] ${
            messageLengthError || validationMessage?.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
          role="alert"
        >
          <svg className="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="break-words">{messageLengthError || validationMessage?.text}</span>
        </div>
      )}

      {/* Selected files preview */}
      {selectedFiles.length > 0 && (
        <div className="mb-2 space-y-1.5">
          {(() => {
            const warnings: string[] = [];
            if (imageCount >= MAX_IMAGES_PER_MESSAGE) warnings.push(`Max ${MAX_IMAGES_PER_MESSAGE} images reached`);
            if (pdfCount >= MAX_PDFS_PER_MESSAGE) warnings.push("Max 1 PDF reached");
            if (selectedFiles.length >= MAX_TOTAL_FILES_PER_MESSAGE) warnings.push(`Max ${MAX_TOTAL_FILES_PER_MESSAGE} files`);
            return warnings.length > 0 ? (
              <p className="text-[11px] font-medium text-amber-600">{warnings.join(" · ")}</p>
            ) : null;
          })()}
          {selectedFiles.map((sf) => (
            <div
              key={sf.id}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-[12.5px] transition-all ${
                sf.error ? "border-red-200 bg-red-50" : "border-slate-200 bg-slate-50"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-800">{sf.file.name}</p>
                <p className="text-[11px] text-slate-400">
                  {formatFileSize(sf.file.size)}
                  {sf.progress > 0 && sf.progress < 100 && ` · ${sf.progress}%`}
                </p>
                {sf.error && <p className="text-[11px] text-red-600">{sf.error}</p>}
                {sf.progress > 0 && sf.progress < 100 && (
                  <div className="mt-1 h-0.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${sf.progress}%` }}
                    />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeFile(sf.id)}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input row */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
        <div
          className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 transition-all duration-200 ${
            disabled
              ? "border-slate-200 bg-slate-50"
              : messageLengthError
              ? "border-red-300 bg-white ring-2 ring-red-100 focus-within:ring-red-200"
              : "border-slate-200 bg-white ring-0 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 hover:border-slate-300"
          }`}
        >
          {/* Attach file */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ATTACHMENT_ACCEPT_ATTR}
            onChange={handleFileSelect}
            className="hidden"
            id="file-input-box"
            disabled={disabled || uploadDisabled}
          />
          <label
            htmlFor="file-input-box"
            className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors ${
              disabled || uploadDisabled
                ? "cursor-not-allowed text-slate-300"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            }`}
            title={uploadDisabled ? uploadDisabledMessage : "Attach file"}
          >
            <Paperclip className="h-4 w-4" />
          </label>

          {/* Textarea */}
          <textarea
            value={message}
            onChange={(e) => {
              const newValue = e.target.value;
              if (newValue.length > MAX_MESSAGE_LENGTH) {
                setMessageLengthError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
                setMessage(newValue.slice(0, MAX_MESSAGE_LENGTH));
                handleTyping(newValue.trim().length > 0);
                return;
              }
              if (messageLengthError) setMessageLengthError(null);
              setMessage(newValue);
              handleTyping(newValue.trim().length > 0);
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            rows={1}
            maxLength={MAX_MESSAGE_LENGTH}
            className="flex-1 resize-none bg-transparent text-[13.5px] leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-slate-400"
            style={{ minHeight: "22px", maxHeight: "100px" }}
            aria-label="Message input"
          />

          {/* Char counter ring + send */}
          <div className="flex shrink-0 items-center gap-1.5">
            {message.length > 0 && (
              <span
                className={`text-[10.5px] font-medium tabular-nums ${
                  charPct >= 90 ? "text-red-500" : charPct >= 70 ? "text-amber-500" : "text-slate-400"
                }`}
              >
                {MAX_MESSAGE_LENGTH - message.length}
              </span>
            )}
            <button
              type="submit"
              disabled={!isReady}
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200 ${
                isReady
                  ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-sm shadow-blue-500/30 hover:shadow-md hover:shadow-blue-500/40 active:scale-95"
                  : "bg-slate-100 text-slate-300 cursor-not-allowed"
              }`}
              title="Send message"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
