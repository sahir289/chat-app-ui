import { useState, useCallback } from "react";
import { authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import type { BillingCycleValue } from "@/utils/subscriptionDisplay";

interface UseCompanyActionsReturn {
  isTogglingPro: boolean;
  isActionModalOpen: boolean;
  actionType: "suspend" | "activate";
  suspensionReason: string;
  isSubmitting: boolean;
  openSuspendModal: () => void;
  openActivateModal: () => void;
  closeActionModal: () => void;
  setSuspensionReason: (reason: string) => void;
  handleSuspend: (companyId: string, onSuccess?: () => void) => Promise<void>;
  handleActivate: (companyId: string, onSuccess?: () => void) => Promise<void>;
  handleTogglePro: (
    companyId: string,
    currentProStatus: boolean,
    billingCycle?: BillingCycleValue,
    onSuccess?: () => void
  ) => Promise<void>;
  handleChangeBillingCycle: (
    subscriptionId: string,
    billingCycle: BillingCycleValue,
    onSuccess?: () => void
  ) => Promise<void>;
}

export function useCompanyActions(): UseCompanyActionsReturn {
  const { success, error: showError } = useToast();

  const [isTogglingPro, setIsTogglingPro] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<"suspend" | "activate">("suspend");
  const [suspensionReason, setSuspensionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openSuspendModal = useCallback(() => {
    setActionType("suspend");
    setIsActionModalOpen(true);
    setSuspensionReason("");
  }, []);

  const openActivateModal = useCallback(() => {
    setActionType("activate");
    setIsActionModalOpen(true);
  }, []);

  const closeActionModal = useCallback(() => {
    setIsActionModalOpen(false);
    setSuspensionReason("");
  }, []);

  const handleSuspend = useCallback(
    async (companyId: string, onSuccess?: () => void) => {
      try {
        setIsSubmitting(true);
        const result = await authJson(`/api/company/${companyId}/suspend`, "POST", {
          suspensionReason: suspensionReason.trim() || undefined,
        });
        if (result.error) {
          throw new Error(result.error);
        }
        closeActionModal();
        onSuccess?.();
        success("Company suspended successfully");
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to suspend company");
      } finally {
        setIsSubmitting(false);
      }
    },
    [suspensionReason, closeActionModal, success, showError]
  );

  const handleActivate = useCallback(
    async (companyId: string, onSuccess?: () => void) => {
      try {
        setIsSubmitting(true);
        const result = await authJson(`/api/company/${companyId}/activate`, "POST", {});
        if (result.error) {
          throw new Error(result.error);
        }
        closeActionModal();
        onSuccess?.();
        success("Company activated successfully");
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to activate company");
      } finally {
        setIsSubmitting(false);
      }
    },
    [closeActionModal, success, showError]
  );

  const handleTogglePro = useCallback(
    async (
      companyId: string,
      currentProStatus: boolean,
      billingCycle?: BillingCycleValue,
      onSuccess?: () => void
    ) => {
      try {
        setIsTogglingPro(true);
        const newProStatus = !currentProStatus;
        const result = await authJson(`/api/company/${companyId}/toggle-pro`, "POST", {
          isPro: newProStatus,
          ...(newProStatus ? { billingCycle: billingCycle ?? "MONTHLY" } : {}),
        });
        if (result.error) {
          throw new Error(result.error);
        }
        onSuccess?.();
        success(
          `Company ${newProStatus ? "upgraded to Pro" : "downgraded to Free"} successfully`
        );
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to toggle Pro status");
      } finally {
        setIsTogglingPro(false);
      }
    },
    [success, showError]
  );

  const handleChangeBillingCycle = useCallback(
    async (subscriptionId: string, billingCycle: BillingCycleValue, onSuccess?: () => void) => {
      try {
        setIsTogglingPro(true);
        const result = await authJson(`/api/super-admin/subscriptions/${subscriptionId}/change-plan`, "POST", {
          planTier: "PRO",
          billingCycle,
        });
        if (result.error) {
          throw new Error(result.error);
        }
        onSuccess?.();
        success("Subscription validity updated successfully");
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to update subscription validity");
      } finally {
        setIsTogglingPro(false);
      }
    },
    [success, showError]
  );

  return {
    isTogglingPro,
    isActionModalOpen,
    actionType,
    suspensionReason,
    isSubmitting,
    openSuspendModal,
    openActivateModal,
    closeActionModal,
    setSuspensionReason,
    handleSuspend,
    handleActivate,
    handleTogglePro,
    handleChangeBillingCycle,
  };
}

