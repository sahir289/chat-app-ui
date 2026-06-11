import { useEffect, useState } from "react";
import { authGet } from "@/utils/authClient";

import { logger } from "@/utils/logger";
export type KnowledgeSource = {
  id: string;
  propertyId: string;
  sourceType: "FILE" | "TEXT" | "URL";
  title: string;
  content?: string | null;
  url?: string | null;
  filePath?: string | null;
  fileName?: string | null;
  status: "PENDING" | "PROCESSING" | "READY" | "FAILED";
  chunkCount: number;
  error?: string | null;
  createdAt: string;
  updatedAt: string;
};

function shouldPollForUpdates(sources: KnowledgeSource[]) {
  return sources.some((source) => {
    const status = String(source.status || "").toUpperCase();
    return status === "PENDING" || status === "PROCESSING";
  });
}

export function useKnowledgeSources(propertyId: string | null) {
  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!propertyId) {
      setSources([]);
      setError(null);
      setLoading(false);
      return;
    }

    let intervalId: ReturnType<typeof setInterval> | null = null;
    let isMounted = true;
    let isFetching = false;

    const setPolling = (enabled: boolean) => {
      if (enabled && !intervalId) {
        intervalId = setInterval(() => {
          void loadSources(false);
        }, 5000);
      }

      if (!enabled && intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const loadSources = async (showLoader: boolean) => {
      if (isFetching) {
        return;
      }

      isFetching = true;
      try {
        if (showLoader && isMounted) {
          setLoading(true);
        }
        if (isMounted) {
          setError(null);
        }

        const result = await authGet<KnowledgeSource[]>(
          `/api/knowledge/sources?propertyId=${encodeURIComponent(propertyId)}`
        );

        // Stop polling if token expired (authGet will redirect)
        if (result.error?.includes("Session expired") ||
          result.error?.includes("Invalid or expired token")) {
          setPolling(false);
          return;
        }

        if (result.error || !result.data) {
          throw new Error(result.error || "Failed to load sources");
        }
        // Normalize status/sourceType casing if backend returns uppercase enums
        const normalized = result.data.map((s: any) => ({
          ...s,
          sourceType: (s.sourceType || "TEXT").toUpperCase(),
          status: (s.status || "PENDING").toUpperCase(),
        })) as KnowledgeSource[];
        if (isMounted) {
          setSources(normalized);
          setPolling(shouldPollForUpdates(normalized));
        }
      } catch (err) {
        // Don't log authentication errors as they're expected when token expires
        if (!(err instanceof Error &&
          (err.message.includes("Session expired") ||
            err.message.includes("Invalid or expired token")))) {
          logger.error("[useKnowledgeSources] Failed to load sources", err);
        }
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Unknown error");
          setPolling(false);
        }
      } finally {
        isFetching = false;
        if (showLoader && isMounted) {
          setLoading(false);
        }
      }
    };

    void loadSources(true);

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [propertyId, refreshTick]);

  return {
    sources,
    loading,
    error,
    refetch: () => setRefreshTick((prev) => prev + 1),
  };
}

