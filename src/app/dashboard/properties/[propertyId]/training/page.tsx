"use client";

import { logger } from "@/utils/logger";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "../../../../../components/shared/Skeleton";
import { EmptyState } from "../../../../../components/shared/EmptyState";
import { ConfirmDialog } from "../../../../../components/shared/ConfirmDialog";
import { Button } from "../../../../../components/shared/Button";
import { FormInput } from "@/components/shared/FormInput";
import { authGet, authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import Link from "next/link";
import { AddKnowledgeSourceModal } from "@/components/knowledge/AddKnowledgeSourceModal";

type KnowledgeSource = {
  id: string;
  propertyId: string;
  sourceType: "pdf" | "text" | "url";
  title: string;
  content?: string | null;
  url?: string | null;
  filePath?: string | null;
  fileName?: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  chunkCount: number;
  error?: string | null;
  createdAt: string;
  updatedAt: string;
};

function normalizeKnowledgeSource(source: any): KnowledgeSource {
  const status = String(source?.status || "pending").toLowerCase();
  const normalizedStatus: KnowledgeSource["status"] =
    status === "ready"
      ? "completed"
      : status === "pending" || status === "processing" || status === "completed" || status === "failed"
        ? status
        : "pending";

  const sourceType = String(source?.sourceType || "text").toLowerCase();
  const normalizedSourceType: KnowledgeSource["sourceType"] =
    sourceType === "pdf" || sourceType === "text" || sourceType === "url" ? sourceType : "text";

  return {
    ...source,
    status: normalizedStatus,
    sourceType: normalizedSourceType,
  };
}

function hasProcessingSources(sourceList: KnowledgeSource[]) {
  return sourceList.some(
    (source) => source.status === "pending" || source.status === "processing"
  );
}

export default function AITrainingPage() {
  const params = useParams();
  const router = useRouter();
  const propertyId = params?.propertyId as string;

  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [shouldPollSources, setShouldPollSources] = useState(false);
  const isFetchingSourcesRef = useRef(false);

  const [addSourceOpen, setAddSourceOpen] = useState(false);

  const [testQuery, setTestQuery] = useState("");
  const [testResults, setTestResults] = useState<any[]>([]);
  const [testing, setTesting] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  const { success, error } = useToast();
  const { confirm } = useConfirmation();

  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    sourceId: string | null;
    title: string;
  }>({
    isOpen: false,
    sourceId: null,
    title: "",
  });

  const loadSources = useCallback(async (showLoader: boolean = false) => {
    if (!propertyId || isFetchingSourcesRef.current) {
      return;
    }

    isFetchingSourcesRef.current = true;

    try {
      if (showLoader) {
        setLoading(true);
      }

      const res = await authGet<any>(
        `/api/knowledge/sources?propertyId=${encodeURIComponent(propertyId)}`
      );

      if (!res.error && Array.isArray(res.data)) {
        const normalizedSources = res.data.map(normalizeKnowledgeSource);
        setSources(normalizedSources);
        setShouldPollSources(hasProcessingSources(normalizedSources));
      } else {
        setShouldPollSources(false);
      }
    } catch (err) {
      logger.error("[training] Failed to load sources", err);
      setShouldPollSources(false);
    } finally {
      if (showLoader) {
        setLoading(false);
      }
      isFetchingSourcesRef.current = false;
    }
  }, [propertyId]);

  useEffect(() => {
    if (!propertyId) {
      setSources([]);
      setShouldPollSources(false);
      setLoading(false);
      return;
    }

    void loadSources(true);
  }, [propertyId, loadSources]);

  useEffect(() => {
    if (!propertyId || !shouldPollSources) {
      return;
    }

    const interval = setInterval(() => {
      void loadSources(false);
    }, 5000);

    return () => clearInterval(interval);
  }, [propertyId, shouldPollSources, loadSources]);

  const handleReprocess = async (sourceId: string) => {
    const confirmed = await confirm({
      title: "Reprocess Source",
      message: "Reprocess this source? This will regenerate all chunks and embeddings.",
      confirmText: "Reprocess",
      cancelText: "Cancel",
      variant: "warning",
    });
    
    if (!confirmed) return;

    try {
      const res = await authJson<any>(`/api/knowledge/sources/${sourceId}/reprocess`, "POST");

      if (res.error) {
        error(res.error || "Failed to reprocess");
        return;
      }

      success("Reprocessing started...");
      await loadSources(false);
    } catch (err) {
      logger.error("[training] Failed to reprocess", err);
      error("Failed to reprocess source");
    }
  };

  const handleDeleteClick = (sourceId: string, title: string) => {
    setDeleteConfirm({
      isOpen: true,
      sourceId,
      title,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.sourceId) return;

    try {
      const res = await authJson<any>(
        `/api/knowledge/sources/${deleteConfirm.sourceId}`,
        "DELETE"
      );

      if (res.error) {
        error(res.error || "Failed to delete");
        return;
      }

      await loadSources(false);
      success("Source deleted successfully");
    } catch (err) {
      logger.error("[training] Failed to delete", err);
      error("Failed to delete source");
    }
  };

  const handleTestSearch = async () => {
    if (!propertyId || !testQuery.trim()) return;

    try {
      setTesting(true);
      setHasSearched(false);
      const res = await authJson<any>("/api/knowledge/search", "POST", {
        propertyId,
        query: testQuery,
        topK: 3,
      });

      if (res.error) {
        error(res.error || "Search failed");
        setTestResults([]);
        setHasSearched(true);
        return;
      }

      if (res.data) {
        setTestResults(res.data || []);
        setHasSearched(true);
      } else {
        setTestResults([]);
        setHasSearched(true);
      }
    } catch (err) {
      logger.error("[training] Search failed", err);
      error("Search failed");
      setTestResults([]);
      setHasSearched(true);
    } finally {
      setTesting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-emerald-100 text-emerald-700";
      case "processing":
        return "bg-[var(--color-selection-bg)] text-[var(--color-primary)]";
      case "failed":
        return "bg-rose-100 text-rose-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <main className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      <div className="mx-auto w-full">
        {/* Header */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => router.push("/dashboard/properties")}
            className="mb-3 sm:mb-4 inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-[var(--color-primary)] transition-colors"
          >
            <svg
              className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span>Back to Properties</span>
          </button>
        </div>

        {!propertyId ? (
          <EmptyState
            title="No property selected"
            message="Please select a property to manage AI training."
          />
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
                  AI Training
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Add sources and test search results for this property.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setAddSourceOpen(true)}
                className="w-full sm:w-auto"
              >
                + Add Source
              </Button>
            </div>

               {/* Test Search */}
               <div className="rounded-lg sm:rounded-xl border border-slate-200 bg-white p-4 sm:p-5 md:p-6 shadow-sm">
                  <h2 className="mb-3 sm:mb-4 text-sm sm:text-base md:text-lg font-semibold text-slate-900">Test AI Search</h2>
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <FormInput
                        type="text"
                        value={testQuery}
                        onChange={(e) => setTestQuery(e.target.value)}
                        placeholder="Ask a question to test your knowledge base..."
                        className="flex-1 text-xs sm:text-sm md:text-base"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            handleTestSearch();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleTestSearch}
                        disabled={testing || !testQuery.trim()}
                        className="rounded-lg bg-[var(--color-primary)] px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md transition-colors hover:bg-[var(--color-primary-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/35 focus:ring-offset-2 active:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:opacity-60 whitespace-nowrap w-full sm:w-auto"
                      >
                        {testing ? "Searching..." : "Search"}
                      </button>
                    </div>
                    {hasSearched && (
                      <div className="space-y-2 sm:space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4 md:p-5">
                        {testResults.length > 0 ? (
                          <>
                            <p className="text-[10px] sm:text-xs md:text-sm font-semibold text-slate-700">
                              Found {testResults.length} relevant chunk{testResults.length !== 1 ? 's' : ''}:
                            </p>
                            {testResults.map((result, idx) => (
                              <div
                                key={idx}
                                className="rounded-md border border-slate-200 bg-white p-2.5 sm:p-3 md:p-4"
                              >
                                <div className="mb-1.5 sm:mb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
                                  <span className="text-[10px] sm:text-xs md:text-sm font-semibold text-[var(--color-primary)] break-words flex-1 min-w-0">
                                    {result.source?.title || "Untitled Source"}
                                  </span>
                                  <span className="text-[10px] sm:text-xs text-slate-500 whitespace-nowrap shrink-0">
                                    {(result.similarity * 100).toFixed(1)}% match
                                  </span>
                                </div>
                                <p className="text-[10px] sm:text-xs md:text-sm text-slate-700 leading-relaxed break-words">{result.chunk?.content || "No content available"}</p>
                              </div>
                            ))}
                          </>
                        ) : (
                          <div className="text-center py-4 sm:py-6">
                            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-amber-100 mb-3 sm:mb-4">
                              <svg className="w-6 h-6 sm:w-7 sm:h-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <p className="text-xs sm:text-sm md:text-base font-semibold text-slate-900 mb-1 sm:mb-2">
                              No matches found
                            </p>
                            <p className="text-[10px] sm:text-xs text-slate-600">
                              No relevant content found in your knowledge base for this query. Try rephrasing your question or add more training data.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>


            <div className="space-y-4 sm:space-y-6">
              {/* Sources List */}
              <div className="rounded-lg sm:rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-slate-200 p-3 sm:p-4 md:p-5">
                  <h2 className="text-sm sm:text-base md:text-lg font-semibold text-slate-900 leading-tight">
                    Knowledge Sources
                  </h2>
                  <p className="mt-1 text-[10px] sm:text-xs text-slate-500">
                    Manage your training data sources
                  </p>
                </div>
                <div className="p-3 sm:p-4 md:p-5">
                  {loading ? (
                    <div className="space-y-3">
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                  ) : sources.length === 0 ? (
                    <EmptyState
                      title="No sources yet"
                      message="Add text, URLs, or PDFs to build your knowledge base."
                    />
                  ) : (
                    <div className="space-y-3">
                      {sources.map((source) => (
                        <div
                          key={source.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4 md:p-5 hover:shadow-sm transition-shadow"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 md:gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-start gap-2 mb-2">
                                <h3 className="text-xs sm:text-sm md:text-base font-semibold text-slate-900 break-words flex-1 min-w-0">
                                  {source.title || "Untitled Source"}
                                </h3>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold whitespace-nowrap shrink-0 ${getStatusColor(
                                    source.status
                                  )}`}
                                >
                                  {source.status}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 sm:gap-3 md:gap-4 text-[10px] sm:text-xs text-slate-600">
                                <span className="whitespace-nowrap">Type: {source.sourceType.toUpperCase()}</span>
                                <span className="whitespace-nowrap">Chunks: {source.chunkCount}</span>
                                {source.fileName && (
                                  <span className="break-all min-w-0 max-w-full sm:max-w-md md:max-w-lg">
                                    File: {source.fileName}
                                  </span>
                                )}
                                {source.url && (
                                  <Link
                                    href={source.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[var(--color-primary)] hover:underline cursor-pointer break-all min-w-0 max-w-full sm:max-w-md md:max-w-lg block sm:inline"
                                    title={source.url}
                                  >
                                    <span className="hidden sm:inline">
                                      Website page: {source.url.length > 50 ? source.url.substring(0, 50) + "..." : source.url}
                                    </span>
                                    <span className="sm:hidden">
                                      Website page: {source.url.length > 30 ? source.url.substring(0, 30) + "..." : source.url}
                                    </span>
                                  </Link>
                                )}
                              </div>
                              {source.content && (
                                <p className="mt-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-[10px] sm:text-xs text-slate-700 leading-relaxed">
                                  {source.content.length > 240 ? `${source.content.slice(0, 240)}...` : source.content}
                                </p>
                              )}
                              {source.status === "failed" && source.error && (
                                <p className="mt-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[10px] sm:text-xs text-rose-700 leading-relaxed">
                                  {source.error}
                                </p>
                              )}
                              <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-slate-500">
                                Added {new Date(source.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2 sm:shrink-0 sm:flex-row">
                              <button
                                type="button"
                                onClick={() => handleReprocess(source.id)}
                                className="flex-1 sm:flex-initial rounded-md border border-slate-300 bg-white px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 cursor-pointer transition-colors whitespace-nowrap"
                              >
                                Reprocess
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteClick(source.id, source.title)}
                                className="flex-1 sm:flex-initial rounded-md bg-rose-50 px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-rose-600 hover:bg-rose-100 active:bg-rose-200 cursor-pointer transition-colors whitespace-nowrap"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <AddKnowledgeSourceModal
              open={addSourceOpen}
              onClose={() => setAddSourceOpen(false)}
              propertyId={propertyId}
              onAdded={() => loadSources(false)}
            />
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          isOpen={deleteConfirm.isOpen}
          onClose={() =>
            setDeleteConfirm({ isOpen: false, sourceId: null, title: "" })
          }
          onConfirm={handleDeleteConfirm}
          title="Delete Knowledge Source"
          message={`Are you sure you want to delete "${deleteConfirm.title}"? All associated training chunks will be permanently removed. This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
        />
      </div>
    </main>
  );
}

