import { useEffect, useState } from "react";
import { authGet } from "@/utils/authClient";

import { logger } from "@/utils/logger";
export type Lead = {
  id: string;
  fullName: string;
  email: string | null;
  userId: string | null;
  phone: string | null;
  source: string;
  channel: string;
  status: string;
  chatId: string | null;
  createdAt: string;
  isBlurred?: boolean;
  crmStatus?: "Not synced" | "Queued" | "Synced" | "Failed" | "Retrying";
  crmLastSyncedAt?: string | null;
  crmLastError?: string | null;
  crmContactId?: string | null;
  crmProvider?: string | null;
};

interface UseLeadsParams {
  propertyId: string | null;
  search?: string;
  startDate?: string | null;
  endDate?: string | null;
}

interface LeadsResponse {
  data: Lead[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function useLeads({ propertyId, search, startDate, endDate }: UseLeadsParams, refreshTrigger?: number) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadLeads = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build query parameters
        const params = new URLSearchParams();
        // Only add propertyId if it's provided (allows searching across all properties)
        if (propertyId) {
          params.append("propertyId", propertyId);
        }
        if (search && search.trim()) {
          params.append("search", search.trim());
        }
        if (startDate) {
          params.append("startDate", startDate);
        }
        if (endDate) {
          params.append("endDate", endDate);
        }

        const result = await authGet<LeadsResponse | Lead[]>(
          `/api/leads?${params.toString()}`
        );
        if (!active || result.error === "__ABORTED__" || result.error === "__NOT_MODIFIED__") {
          return;
        }
        if (result.error || !result.data) {
          throw new Error(result.error || "Failed to load leads");
        }
        if (!active) return;
        // Handle both array (legacy) and object with pagination (new format)
        if (Array.isArray(result.data)) {
          setLeads(result.data);
        } else if (result.data && typeof result.data === 'object' && 'data' in result.data) {
          setLeads((result.data as LeadsResponse).data || []);
        } else {
          setLeads([]);
        }
      } catch (err) {
        if (!active) {
          return;
        }
        logger.error("[useLeads] Error loading leads", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        setLeads([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadLeads();

    return () => {
      active = false;
    };
  }, [propertyId, search, startDate, endDate, refreshTrigger]);

  return { leads, loading, error };
}

