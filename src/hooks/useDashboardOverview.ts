import { useEffect, useState } from "react";
import { authGet } from "@/utils/authClient";
import { logger } from "@/utils/logger";

export type DashboardOverview = {
  totalVisitorsToday: number;
  totalChats: number;
  activeChats: number;
  closedChats: number;
  averageResponseTime: number | null;
  websiteVisitorsInProgress: number;
  totalLeads: number;
};

export function useDashboardOverview(
  propertyId: string | null,
  refreshTrigger?: number,
  startDate?: string | null,
  endDate?: string | null
) {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertyId) {
      setOverview(null);
      return;
    }

    let active = true;
    const loadOverview = async () => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = new URLSearchParams({
          propertyId: propertyId,
        });

        // Only send dates if BOTH startDate and endDate exist
        if (startDate && endDate) {
          queryParams.append("startDate", startDate);
          queryParams.append("endDate", endDate);
        }

        const url = `/api/dashboard/overview?${queryParams.toString()}`;
        const result = await authGet<DashboardOverview>(url);

        // Ignore aborted requests and 304 Not Modified responses
        if (!active || result.error === "__ABORTED__" || result.error === "__NOT_MODIFIED__") {
          return;
        }

        // Log the full result for debugging (only if not aborted)
        logger.log("[useDashboardOverview] API result:", {
          propertyId,
          hasError: !!result.error,
          error: result.error,
          hasData: !!result.data,
          dataType: typeof result.data,
          dataKeys: result.data ? Object.keys(result.data) : null,
        });

        // if (result.error || !result.data) {
        //   const errorMsg = result.error || "Failed to load overview";
        //   logger.error("[useDashboardOverview] API error - Full result:", result);
        //   logger.error("[useDashboardOverview] API error details:", {
        //     propertyId,
        //     url,
        //     error: errorMsg,
        //     hasData: !!result.data,
        //     resultStringified: JSON.stringify(result, null, 2),
        //   });
        //   throw new Error(errorMsg);
        // }
        if (result.error) {
          setError(result.error);
          return;
        }

        if (!result.data) {
          // silently ignore, or show empty state
          return;
        }
        if (active) {
          setOverview(result.data);
        }
      } catch (err) {
        if (!active) {
          return;
        }
        if ((err as any).name !== "AbortError") {
          const errorMessage = err instanceof Error ? err.message : "Unknown error";
          const errorDetails = {
            propertyId,
            error: errorMessage,
            errorType: err instanceof Error ? err.constructor.name : typeof err,
            errorStack: err instanceof Error ? err.stack : undefined,
          };
          logger.error("[useDashboardOverview] Failed to load overview - Error details:", errorDetails);
          logger.error("[useDashboardOverview] Failed to load overview - Full error:", err);
          setError(errorMessage);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadOverview();

    return () => {
      active = false;
    };
  }, [propertyId, refreshTrigger, startDate, endDate]);

  return { overview, loading, error };
}

