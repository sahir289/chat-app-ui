import { useState, useCallback } from "react";
import { authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import type { Company } from "@/components/super-admin/types";

interface UseCompanyToggleProReturn {
  isModalOpen: boolean;
  selectedCompany: Company | null;
  isToggling: boolean;
  openModal: (company: Company) => void;
  closeModal: () => void;
  handleTogglePro: (onSuccess?: () => void) => Promise<void>;
}

export function useCompanyTogglePro(): UseCompanyToggleProReturn {
  const { success, error: showError } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isToggling, setIsToggling] = useState(false);

  const openModal = useCallback((company: Company) => {
    setSelectedCompany(company);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedCompany(null);
  }, []);

  const handleTogglePro = useCallback(
    async (onSuccess?: () => void) => {
      if (!selectedCompany) return;

      try {
        setIsToggling(true);
        const result = await authJson(`/api/company/${selectedCompany.id}/toggle-pro`, "POST", {
          isPro: !selectedCompany.isPro,
        });
        if (result.error) {
          throw new Error(result.error);
        }
        closeModal();
        onSuccess?.();
        success(
          selectedCompany.isPro
            ? "PRO access disabled successfully"
            : "PRO access enabled successfully"
        );
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to toggle PRO status");
      } finally {
        setIsToggling(false);
      }
    },
    [selectedCompany, closeModal, success, showError]
  );

  return {
    isModalOpen,
    selectedCompany,
    isToggling,
    openModal,
    closeModal,
    handleTogglePro,
  };
}

