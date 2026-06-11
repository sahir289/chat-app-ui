"use client";

import { logger } from "@/utils/logger";
import { useRouter } from "next/navigation";
import type { Property } from "../../hooks/useProperties";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface PropertiesListProps {
  properties: Property[];
  copiedId: string | null;
  setCopiedId: (id: string | null) => void;
  onViewProperty: (property: Property) => void;
  onDeleteProperty: (property: Property) => void;
  onError: (message: string) => void;
  canDelete?: boolean;
}

export function PropertiesList({
  properties,
  copiedId,
  setCopiedId,
  onViewProperty,
  onDeleteProperty,
  onError,
  canDelete = false,
}: PropertiesListProps) {
  const router = useRouter();

  const handleCopySnippet = async (property: Property) => {
    if (!BACKEND_URL) {
      onError("Backend URL is not configured. Please set NEXT_PUBLIC_BACKEND_URL in your environment variables.");
      return;
    }
    const base = BACKEND_URL.replace(/\/+$/, "");
    const snippetLines = [
      "<script>",
      "  (function () {",
      '    var s = document.createElement("script");',
      `    s.src = "${base}/widget.js?widgetKey=${property.widgetKey}";`,
      "    s.async = true;",
      "    document.head.appendChild(s);",
      "  })();",
      String.raw`</script>`,
    ];
    const snippet = snippetLines.join("\n");
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedId(property.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch (err) {
      logger.error("Clipboard error", err);
    }
  };

  return (
    <>
      {/* Desktop Table View - hidden on mobile/tablet */}
      <div className="hidden lg:block overflow-hidden rounded-lg border border-slate-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Website
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Domain
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Widget key
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {properties.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    {p.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {p.domain || "—"}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500 max-w-xs truncate">
                    {p.widgetKey}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          router.push(`/dashboard/properties/${p.id}/training`);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-sm hover:border-blue-300 hover:bg-blue-100 whitespace-nowrap"
                      >
                        AI Training
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          router.push(`/dashboard/properties/${p.id}/settings`);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap"
                      >
                        Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewProperty(p)}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopySnippet(p)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm transition-all whitespace-nowrap ${
                          copiedId === p.id
                            ? "bg-emerald-500 text-white hover:bg-emerald-600"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                      >
                        {copiedId === p.id ? (
                          <span>Copied!</span>
                        ) : (
                          <>
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteProperty(p)}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 shadow-sm hover:bg-rose-100 whitespace-nowrap"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tablet View - md to lg */}
      <div className="hidden md:block lg:hidden">
        <div className="space-y-3">
          {properties.map((p) => (
            <div key={p.id} className="rounded-lg border border-slate-200 bg-white p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 truncate">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 truncate">{p.domain || "No domain"}</p>
                </div>
              </div>
              <div className="mb-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">Widget Key</p>
                <p className="text-xs font-mono text-slate-600 break-all">{p.widgetKey}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    router.push(`/dashboard/properties/${p.id}/training`);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm hover:border-blue-300 hover:bg-blue-100"
                >
                  AI Training
                </button>
                <button
                  type="button"
                  onClick={() => {
                    router.push(`/dashboard/properties/${p.id}/settings`);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-100"
                >
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => onViewProperty(p)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => handleCopySnippet(p)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold shadow-sm transition-all ${
                    copiedId === p.id
                      ? "bg-emerald-500 text-white hover:bg-emerald-600"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {copiedId === p.id ? (
                    <span>Copied!</span>
                  ) : (
                    <>
                      <span>Copy</span>
                    </>
                  )}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDeleteProperty(p)}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 shadow-sm hover:bg-rose-100"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile View - below md */}
      <div className="block md:hidden">
        <div className="space-y-3">
          {properties.map((p) => (
            <div key={p.id} className="rounded-lg border border-slate-200 bg-white p-3 hover:shadow-md transition-shadow">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{p.name}</h3>
                <p className="text-xs text-slate-500">{p.domain || "No domain"}</p>
              </div>
              <div className="mb-3 pb-3 border-b border-slate-100">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">Widget Key</p>
                <p className="text-[11px] font-mono text-slate-600 break-all">{p.widgetKey}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    router.push(`/dashboard/properties/${p.id}/training`);
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-2 text-xs font-semibold text-blue-700 shadow-sm hover:border-blue-300 hover:bg-blue-100 active:bg-blue-200"
                >
                  AI Training
                </button>
                <button
                  type="button"
                  onClick={() => {
                    router.push(`/dashboard/properties/${p.id}/settings`);
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-100 active:bg-slate-200"
                >
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => onViewProperty(p)}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => handleCopySnippet(p)}
                  className={`inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-2 text-xs font-semibold shadow-sm transition-all ${
                    copiedId === p.id
                      ? "bg-emerald-500 text-white hover:bg-emerald-600 active:bg-emerald-700"
                      : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
                  }`}
                >
                  {copiedId === p.id ? (
                    <span>Copied!</span>
                  ) : (
                    <>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDeleteProperty(p)}
                  className="mt-2 w-full inline-flex items-center justify-center gap-1 rounded-full bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-600 shadow-sm hover:bg-rose-100 active:bg-rose-200"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

