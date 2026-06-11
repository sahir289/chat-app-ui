"use client";

import { useEffect, useState } from "react";
import { FormInput } from "@/components/shared/FormInput";
import { Modal } from "@/components/shared/Modal";
import { usePropertySnippetPanel } from "./usePropertySnippetPanel";

interface PropertySnippetPanelProps {
  onPropertyCreated?: () => void;
}

export function PropertySnippetPanel({ onPropertyCreated }: PropertySnippetPanelProps = {}) {
  const {
    name,
    handleNameChange,
    handleNameBlur,
    domain,
    handleDomainChange,
    handleDomainBlur,
    snippet,
    isLoading,
    submitError,
    fieldErrors,
    copied,
    isFormInvalid,
    handleSubmit,
    handleCopy,
  } = usePropertySnippetPanel(onPropertyCreated);

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Open modal when snippet is generated
  useEffect(() => {
    if (snippet) {
      setIsModalOpen(true);
    }
  }, [snippet]);

  return (
    <section className="w-full mt-4 flex flex-col gap-4 sm:gap-6 rounded-xl sm:rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 md:py-8 md:px-6 shadow-sm">
      <div>
        <h2 className="text-base sm:text-lg md:text-xl font-semibold text-slate-900">
          Generate your website snippet
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Enter your website details and we&apos;ll generate a one-line script
          snippet you can paste into any site to embed the Apollo chat widget.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 sm:flex-row sm:items-start"
      >
        <div className="flex-1 min-w-0">
          <FormInput
            id="property-website-name"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            onBlur={handleNameBlur}
            placeholder="My Marketing Site"
            label="Website name"
            labelRequired
            error={fieldErrors.name || undefined}
            aria-invalid={fieldErrors.name ? "true" : "false"}
            aria-describedby={fieldErrors.name ? "property-website-name-error" : undefined}
          />
        </div>

        <div className="flex-1 min-w-0">
          <FormInput
            id="property-domain"
            value={domain}
            onChange={(e) => handleDomainChange(e.target.value)}
            onBlur={handleDomainBlur}
            placeholder="example.com"
            label="Domain (optional)"
            error={fieldErrors.domain || undefined}
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            aria-invalid={fieldErrors.domain ? "true" : "false"}
            aria-describedby={fieldErrors.domain ? "property-domain-error" : undefined}
          />
        </div>

        <div className="sm:pt-6 shrink-0">
          <button
            type="submit"
            disabled={isLoading || isFormInvalid}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 sm:py-3 text-sm font-medium text-white shadow-sm hover:bg-blue-500 active:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 disabled:hover:bg-slate-300 transition-colors"
          >
            {isLoading ? "Generating..." : "Generate"}
          </button>
        </div>
      </form>

      {submitError && (
        <p className="text-xs sm:text-sm text-red-600" role="alert">
          {submitError}
        </p>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Your Website Snippet"
        size="lg"
      >
        <div className="space-y-3 sm:space-y-4">
          <p className="text-xs sm:text-sm text-slate-600">
            Install this snippet before the closing &lt;/body&gt; tag on your website.
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="max-h-64 sm:max-h-96 overflow-auto rounded-lg sm:rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4 text-[10px] sm:text-xs text-slate-800">
              <code className="break-all">{snippet}</code>
            </pre>
          </div>
        </div>
      </Modal>
    </section>
  );
}


