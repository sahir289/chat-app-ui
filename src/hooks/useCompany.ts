"use client";

import { logger } from "@/utils/logger";
import { useState, useCallback, useEffect } from "react";
import { authGet, authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";

export type CompanyInfo = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  slug: string | null;
  logo: string | null;
  isActive: boolean;
  isSuspended: boolean;
  suspensionReason: string | null;
  createdAt: string;
  updatedAt: string;
};

interface UseCompanyReturn {
  company: CompanyInfo | null;
  loading: boolean;
  updating: boolean;
  error: string | null;
  fieldErrors: Record<string, string> | undefined;
  loadCompany: () => Promise<void>;
  updateCompany: (data: {
    name?: string;
    email?: string | null;
    phone?: string | null;
  }) => Promise<boolean>;
}

export function useCompany(): UseCompanyReturn {
  const { success, error: showError } = useToast();
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string> | undefined>(undefined);

  const loadCompany = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<CompanyInfo>("/api/company/me");
      if (result.error) {
        const isSuspendedError = result.error.toLowerCase().includes("suspended");
        setError(result.error);
        // Suspended accounts are expected to be blocked by middleware.
        // Keep UI state clean without noisy console errors.
        if (!isSuspendedError) {
          showError(result.error);
        }
        setCompany(null);
        return;
      }
      setCompany(result.data || null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load company information";
      setError(errorMessage);
      showError(errorMessage);
      logger.error("Failed to load company", err);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  const updateCompany = useCallback(
    async (data: { name?: string; email?: string | null; phone?: string | null }) => {
      try {
        setUpdating(true);
        setError(null);
        setFieldErrors(undefined);

        const result = await authJson<CompanyInfo>("/api/company/update", "PATCH", data);
        
        if (result.error) {
          setError(result.error);
          setFieldErrors(result.fieldErrors);
          const isSuspendedError = result.error.toLowerCase().includes("suspended");
          if (!isSuspendedError) {
            showError(result.error);
          }
          return false;
        }

        if (result.data) {
          setCompany(result.data);
          success("Company information updated successfully");
          return true;
        }

        return false;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to update company information";
        setError(errorMessage);
        showError(errorMessage);
        logger.error("Failed to update company", err);
        return false;
      } finally {
        setUpdating(false);
      }
    },
    [success, showError]
  );

  useEffect(() => {
    void loadCompany();
  }, [loadCompany]);

  return {
    company,
    loading,
    updating,
    error,
    fieldErrors,
    loadCompany,
    updateCompany,
  };
}

