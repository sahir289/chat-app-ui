"use client";

import { logger } from "@/utils/logger";
import React, { useEffect, useMemo, useState } from "react";
import { FileText, Globe, Type, Upload } from "lucide-react";

import { Modal } from "@/components/shared/Modal";
import { FormInput } from "@/components/shared/FormInput";
import { Button } from "@/components/shared/Button";
import { useToast } from "@/contexts/ToastContext";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { authFetch, authJson } from "@/utils/authClient";

type SourceTab = "url" | "text" | "file";

export function AddKnowledgeSourceModal(props: {
  open: boolean;
  onClose: () => void;
  propertyId: string;
  defaultTab?: SourceTab;
  onAdded?: () => void;
}) {
  const { open, onClose, propertyId, defaultTab = "url", onAdded } = props;
  const { success, error, warning } = useToast();
  const { isPro } = useModuleAccess();

  const [tab, setTab] = useState<SourceTab>(defaultTab);

  const [submitting, setSubmitting] = useState(false);
  const [extractingPdf, setExtractingPdf] = useState(false);

  const [urlTitle, setUrlTitle] = useState("");
  const [urlValue, setUrlValue] = useState("");

  const [textTitle, setTextTitle] = useState("");
  const [textContent, setTextContent] = useState("");

  const [pdfFile, setPdfFile] = useState<File | null>(null);

  useEffect(() => {
    if (open) {
      setTab(defaultTab);
    }
  }, [open, defaultTab]);

  useEffect(() => {
    if (!open) {
      setSubmitting(false);
      setExtractingPdf(false);
      setUrlTitle("");
      setUrlValue("");
      setTextTitle("");
      setTextContent("");
      setPdfFile(null);
    }
  }, [open]);

  const proLocked = useMemo(() => !isPro(), [isPro]);

  const handleCreateUrl = async () => {
    if (!propertyId || !urlValue.trim()) return;
    if (proLocked) {
      warning("AI training is available on Pro plan only. Please upgrade to Pro.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await authJson<any>("/api/knowledge/sources", "POST", {
        propertyId,
        sourceType: "URL",
        title: urlTitle.trim().length > 0 ? urlTitle.trim() : undefined,
        url: urlValue.trim(),
      });

      if (res.error) {
        const msg = res.error || "Failed to add URL source";
        if (msg.includes("OPENAI") || msg.includes("API_KEY")) {
          warning(
            "OpenAI API Keys not configured! Please add OPENAI_FREE_API_KEY and OPENAI_PRO_API_KEY to your backend .env file to enable AI training features."
          );
        } else if (msg.includes("Upgrade to Pro") || msg.includes("Pro plan only")) {
          warning(msg);
        } else {
          error(msg);
        }
        return;
      }

      success("URL source added! Processing in background...");
      onAdded?.();
      onClose();
    } catch (err) {
      logger.error("[AddKnowledgeSourceModal] Failed to add URL", err);
      error("Failed to add URL source");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateText = async () => {
    if (!propertyId || !textTitle.trim() || !textContent.trim()) return;
    if (proLocked) {
      warning("AI training is available on Pro plan only. Please upgrade to Pro.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await authJson<any>("/api/knowledge/sources", "POST", {
        propertyId,
        sourceType: "TEXT",
        title: textTitle.trim(),
        content: textContent,
      });

      if (res.error) {
        const msg = res.error || "Failed to add text source";
        if (msg.includes("OPENAI") || msg.includes("API_KEY")) {
          warning(
            "OpenAI API Keys not configured! Please add OPENAI_FREE_API_KEY and OPENAI_PRO_API_KEY to your backend .env file to enable AI training features."
          );
        } else if (msg.includes("Upgrade to Pro") || msg.includes("Pro plan only")) {
          warning(msg);
        } else {
          error(msg);
        }
        return;
      }

      success("Text source added! Processing in background...");
      onAdded?.();
      onClose();
    } catch (err) {
      logger.error("[AddKnowledgeSourceModal] Failed to add text", err);
      error("Failed to add text source");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePdfExtract = async () => {
    if (!pdfFile) return;
    if (proLocked) {
      warning("AI training is available on Pro plan only. Please upgrade to Pro.");
      return;
    }

    try {
      setExtractingPdf(true);
      const formData = new FormData();
      formData.append("file", pdfFile);

      const res = await authFetch("/api/knowledge/pdf/extract", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        let msg =
          "Failed to extract text from PDF. Please ensure the file is under 2MB and is a valid PDF.";
        try {
          const body = await res.json();
          msg = body?.message || body?.error || msg;
        } catch {
          msg = `Server error: ${res.status} ${res.statusText}. Please ensure the file is under 2MB.`;
        }
        error(msg);
        return;
      }

      const body = await res.json();
      const extractedText = typeof body?.data?.text === "string" ? body.data.text : "";
      const fileName = String(body?.data?.fileName || pdfFile.name || "PDF").trim();

      if (extractedText.trim().length === 0) {
        error(body?.message || body?.error || "No text content found in the PDF.");
        return;
      }

      setTextTitle(fileName.replace(/\.pdf$/i, ""));
      setTextContent(extractedText);
      setPdfFile(null);
      setTab("text");
      success("PDF extracted. Review the text, then click Add Source.");
    } catch (err) {
      logger.error("[AddKnowledgeSourceModal] Failed to extract PDF", err);
      error("Failed to extract PDF text");
    } finally {
      setExtractingPdf(false);
    }
  };

  const tabButton = (
    key: SourceTab,
    label: string,
    Icon: React.ComponentType<{ className?: string }>
  ) => {
    const active = tab === key;
    return (
      <button
        type="button"
        onClick={() => setTab(key)}
        className={[
          "group inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm",
          active
            ? "bg-white text-[var(--color-primary)] shadow-sm"
            : "text-slate-600 hover:text-slate-900",
        ].join(" ")}
      >
        <Icon
          className={[
            "h-4 w-4",
            active ? "text-[var(--color-primary)]" : "text-slate-500 group-hover:text-slate-700",
          ].join(" ")}
        />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 sm:text-base">Add Knowledge Source</h2>
          </div>
          <div className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tabButton("url", "URL", Globe)}
            {tabButton("text", "Text", Type)}
            {tabButton("file", "File", FileText)}
          </div>
        </div>
      }
    >
      {proLocked && (
        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-slate-700">
              AI training is available on the <span className="font-semibold">Pro</span> plan.
            </p>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                warning("AI training is available on Pro plan only. Please upgrade to Pro.");
              }}
            >
              Upgrade to Pro
            </Button>
          </div>
        </div>
      )}

      {tab === "url" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[var(--color-primary)]">
                <Globe className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">Website URL</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  We’ll crawl the URL (and subpages) to extract knowledge.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <FormInput
                label="Title (optional)"
                type="text"
                value={urlTitle}
                onChange={(e) => setUrlTitle(e.target.value)}
                placeholder="e.g. Documentation"
              />
              <FormInput
                label="Website URL"
                type="url"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="https://example.com/docs"
                required
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateUrl}
              disabled={submitting || !urlValue.trim() || proLocked}
            >
              {submitting ? "Adding..." : "Add Source"}
            </Button>
          </div>
        </div>
      )}

      {tab === "text" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[var(--color-primary)]">
                <Type className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">Text</p>
                <p className="mt-0.5 text-xs text-slate-500">Paste content like FAQs, policies, or product info.</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <FormInput
                label="Title"
                type="text"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                placeholder="e.g. Company FAQ"
                required
              />
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Content</label>
                <textarea
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Paste your text content here..."
                  rows={7}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-y"
                  required
                />
                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  Tip: Keep content clean and structured (headings, bullet points) for better results.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateText}
              disabled={submitting || !textTitle.trim() || !textContent.trim() || proLocked}
            >
              {submitting ? "Adding..." : "Add Source"}
            </Button>
          </div>
        </div>
      )}

      {tab === "file" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[var(--color-primary)]">
                <Upload className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">PDF file</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upload a PDF to extract its text, then we’ll add it as a Text source.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">PDF file (max 2MB)</label>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  disabled={proLocked}
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (!file) {
                      setPdfFile(null);
                      return;
                    }

                    const isPdf =
                      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
                    if (!isPdf) {
                      warning("Please select a valid PDF file.");
                      setPdfFile(null);
                      e.target.value = "";
                      return;
                    }

                    const maxSize = 2 * 1024 * 1024;
                    if (file.size > maxSize) {
                      warning(
                        `PDF file size must not exceed 2MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`
                      );
                      setPdfFile(null);
                      e.target.value = "";
                      return;
                    }

                    setPdfFile(file);
                  }}
                  className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--color-primary)] hover:file:bg-slate-200 focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
              </div>

              {pdfFile && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">{pdfFile.name}</p>
                    <p className="text-[10px] text-slate-500 sm:text-xs">
                      {(pdfFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handlePdfExtract}
                    disabled={extractingPdf || proLocked}
                  >
                    {extractingPdf ? "Extracting..." : "Extract"}
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-100 p-3">
              <p className="text-xs text-slate-700">
                After extraction, you’ll be taken to the <span className="font-semibold">Text</span> tab to review
                and save.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

