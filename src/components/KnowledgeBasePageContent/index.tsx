"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, Globe, Type } from "lucide-react";

import { useProperty } from "@/contexts/PropertyContext";
import { useKnowledgeSources } from "@/hooks/useKnowledgeSources";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/shared/Button";
import { AddKnowledgeSourceModal } from "@/components/knowledge/AddKnowledgeSourceModal";

export default function KnowledgeBasePageContent() {
  const { selectedPropertyId } = useProperty();
  const { sources, loading, error, refetch } = useKnowledgeSources(selectedPropertyId);

  const [addOpen, setAddOpen] = useState(false);
  const [defaultTab, setDefaultTab] = useState<"url" | "text" | "file">("url");

  return (
    <main className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 sm:p-4">
          <p className="text-xs font-medium text-rose-800 sm:text-sm md:text-base">Error: {error}</p>
        </div>
      )}

      {!selectedPropertyId ? (
        <EmptyState
          title="Select a property"
          message="Please select a property to manage its knowledge base."
        />
      ) : (
        <>
          <div className="mb-5 flex items-center justify-end">
            <Button
              variant="primary"
              onClick={() => {
                setDefaultTab("url");
                setAddOpen(true);
              }}
              className="sm:w-auto"
            >
              + Add Source
            </Button>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setDefaultTab("url");
                setAddOpen(true);
              }}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            >
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[var(--color-primary)]">
                  <Globe className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">Website URL</p>
                  <p className="mt-0.5 text-xs text-slate-500">Crawl a URL and subpages automatically.</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDefaultTab("text");
                setAddOpen(true);
              }}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            >
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[var(--color-primary)]">
                  <Type className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">Custom Text</p>
                  <p className="mt-0.5 text-xs text-slate-500">Paste FAQs, policies, or product info.</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDefaultTab("file");
                setAddOpen(true);
              }}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            >
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[var(--color-primary)]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">PDF File</p>
                  <p className="mt-0.5 text-xs text-slate-500">Upload a PDF and extract its content.</p>
                </div>
              </div>
            </button>
          </div>

          {loading ? (
            <div className="space-y-3 sm:space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-20 animate-pulse rounded-lg bg-slate-100 sm:h-24 md:h-28" />
              ))}
            </div>
          ) : sources.length === 0 ? (
            <EmptyState
              title="No knowledge sources"
              message="Add your first knowledge source to train the AI chatbot."
            />
          ) : (
            <div className="space-y-3 sm:space-y-4 md:space-y-5">
              {sources.map((source) => {
                const status = String(source.status || "").toLowerCase();

                return (
                  <div
                    key={source.id}
                    className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:rounded-xl sm:p-4 md:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-start gap-2">
                          <h3 className="min-w-0 flex-1 break-words text-sm font-semibold text-slate-900 sm:text-base md:text-lg">
                            {source.title || "Untitled Source"}
                          </h3>
                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-medium text-slate-600 whitespace-nowrap sm:text-[10px] md:text-xs">
                              {String(source.sourceType || "text").toUpperCase()}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] font-medium whitespace-nowrap sm:text-[10px] md:text-xs ${
                                status === "ready" || status === "completed"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : status === "processing"
                                    ? "bg-slate-100 text-[var(--color-primary)]"
                                    : status === "failed"
                                      ? "bg-rose-100 text-rose-700"
                                      : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {String(source.status || "pending")}
                            </span>
                          </div>
                        </div>

                        {source.url && (
                          <Link
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 block max-w-full break-all text-xs text-[var(--color-primary)] hover:underline sm:mt-2 sm:max-w-md sm:text-sm md:max-w-lg"
                            title={source.url}
                          >
                            <span className="hidden sm:inline">
                              {source.url.length > 50 ? `${source.url.substring(0, 50)}...` : source.url}
                            </span>
                            <span className="sm:hidden">
                              {source.url.length > 30 ? `${source.url.substring(0, 30)}...` : source.url}
                            </span>
                          </Link>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] text-slate-500 sm:mt-2.5 sm:gap-2 sm:text-xs md:text-sm">
                          <span className="whitespace-nowrap">
                            {source.chunkCount || 0} chunk{(source.chunkCount || 0) !== 1 ? "s" : ""}
                          </span>
                          <span className="hidden sm:inline">-</span>
                          <span className="whitespace-nowrap">
                            Created {new Date(source.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {source.content && (
                          <p className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] leading-relaxed text-slate-700 sm:text-xs md:text-sm">
                            {source.content.length > 220 ? `${source.content.slice(0, 220)}...` : source.content}
                          </p>
                        )}

                        {status === "failed" && source.error && (
                          <p className="mt-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[10px] leading-relaxed text-rose-700 sm:text-xs md:text-sm">
                            {source.error}
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/dashboard/properties/${selectedPropertyId}/training?sourceId=${source.id}`}
                        className="w-full shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-center text-xs font-semibold text-[var(--color-primary)] shadow-sm transition-colors hover:bg-slate-100 active:bg-slate-200 sm:ml-4 sm:w-auto sm:px-4 sm:py-2 sm:text-left sm:text-sm"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <AddKnowledgeSourceModal
            open={addOpen}
            onClose={() => setAddOpen(false)}
            propertyId={selectedPropertyId}
            defaultTab={defaultTab}
            onAdded={refetch}
          />
        </>
      )}
    </main>
  );
}
