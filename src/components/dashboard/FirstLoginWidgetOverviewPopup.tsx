"use client";

import React, { useCallback } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "queriesresolve_widget_overview_seen";

const BACKEND_URL =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "")
    : "";

export function getWidgetOverviewSeen(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function setWidgetOverviewSeen(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, "1");
}

interface FirstLoginWidgetOverviewPopupProps {
  /** When true, popup is shown (only once per browser). Call onClose to mark seen. */
  show: boolean;
  onClose: () => void;
}

export function FirstLoginWidgetOverviewPopup({
  show,
  onClose,
}: FirstLoginWidgetOverviewPopupProps) {
  const handleClose = useCallback(() => {
    setWidgetOverviewSeen();
    onClose();
  }, [onClose]);

  if (!show) return null;

  const embedSnippet = `<script>
  (function () {
    var s = document.createElement("script");
    s.src = "${BACKEND_URL || "https://your-api.com"}/widget.js?widgetKey=YOUR_WIDGET_KEY";
    s.async = true;
    document.head.appendChild(s);
  })();
</script>`;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="widget-overview-title"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl sm:rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-3 top-3 sm:right-4 sm:top-4 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <div className="px-4 sm:px-8 py-4 sm:py-8">
          <h1
            id="widget-overview-title"
            className="text-lg sm:text-2xl font-semibold text-slate-900 mb-1"
          >
            Website integration overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mb-4 sm:mb-6">
            Get your chat widget on your site in a few steps. This message will only show once.
          </p>

          {/* Steps */}
          <ol className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
            <li className="flex gap-2.5 sm:gap-3">
              <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs sm:text-sm font-semibold">
                1
              </span>
              <div>
                <p className="text-sm sm:text-base font-medium text-slate-800">Create a property</p>
                <p className="text-xs sm:text-sm text-slate-600">
                  Go to <strong>Properties</strong> and add a website (e.g. your domain or app name).
                </p>
              </div>
            </li>
            <li className="flex gap-2.5 sm:gap-3">
              <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs sm:text-sm font-semibold">
                2
              </span>
              <div>
                <p className="text-sm sm:text-base font-medium text-slate-800">Copy the widget script</p>
                <p className="text-xs sm:text-sm text-slate-600">
                  Each property has a unique embed snippet. Copy it from the property panel.
                </p>
              </div>
            </li>
            <li className="flex gap-2.5 sm:gap-3">
              <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs sm:text-sm font-semibold">
                3
              </span>
              <div>
                <p className="text-sm sm:text-base font-medium text-slate-800">Add the script to your website</p>
                <p className="text-xs sm:text-sm text-slate-600">
                  Paste the snippet inside <code className="bg-slate-100 px-1 rounded text-[10px] sm:text-xs">&lt;head&gt;</code> of your HTML, or in your site builder / CMS.
                </p>
              </div>
            </li>
          </ol>

          {/* Example snippet */}
          <div className="mb-4 sm:mb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Example embed snippet
            </p>
            <pre className="rounded-xl bg-slate-900 px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-sm text-slate-100 overflow-x-auto">
              {embedSnippet}
            </pre>
            <p className="mt-2 text-[11px] sm:text-xs text-slate-500">
              Replace <code className="bg-slate-100 px-1 rounded text-[10px] sm:text-xs">YOUR_WIDGET_KEY</code> with the key from your property.
            </p>
          </div>

          {/* Footer: close action */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-slate-200">
            <p className="text-xs sm:text-sm text-slate-500">Click "Got it" to close this popup.</p>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
