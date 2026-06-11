import { useState, useCallback } from "react";
import { authJson } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
interface UseCompanyModuleAccessReturn {
  togglingModule: string | null;
  toggleModule: (moduleKey: string, enabled: boolean, onSuccess?: () => void) => Promise<void>;
  enableAllModules: (onSuccess?: () => void) => Promise<void>;
  disableAllModules: (onSuccess?: () => void) => Promise<void>;
}

export function useCompanyModuleAccess(
  companyId: string,
  onModuleAccessChange?: () => void
): UseCompanyModuleAccessReturn {
  const { success, error: showError } = useToast();
  const [togglingModule, setTogglingModule] = useState<string | null>(null);

  const toggleModule = useCallback(
    async (moduleKey: string, enabled: boolean, onSuccess?: () => void) => {
      if (!companyId) return;
      try {
        setTogglingModule(moduleKey);
        const endpoint = enabled
          ? `/api/super-admin/modules/companies/${companyId}/modules/${moduleKey}/enable`
          : `/api/super-admin/modules/companies/${companyId}/modules/${moduleKey}/disable`;

        const result = await authJson(endpoint, "POST", { reason: "" });
        if (result.error) {
          throw new Error(result.error);
        }

        onModuleAccessChange?.();
        onSuccess?.();
        success(`Module ${enabled ? "enabled" : "disabled"} successfully`);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to toggle module");
      } finally {
        setTogglingModule(null);
      }
    },
    [companyId, onModuleAccessChange, success, showError]
  );

  const enableAllModules = useCallback(
    async (onSuccess?: () => void) => {
      if (!companyId) return;
      try {
        setTogglingModule("__all__");
        const result = await authJson(
          `/api/super-admin/modules/companies/${companyId}/modules/enable-all`,
          "POST",
          { reason: "" }
        );
        if (result.error) {
          throw new Error(result.error);
        }
        onModuleAccessChange?.();
        onSuccess?.();
        success("All modules enabled successfully");
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to enable all modules");
      } finally {
        setTogglingModule(null);
      }
    },
    [companyId, onModuleAccessChange, success, showError]
  );

  const disableAllModules = useCallback(
    async (onSuccess?: () => void) => {
      if (!companyId) return;
      try {
        setTogglingModule("__all__");
        const result = await authJson(
          `/api/super-admin/modules/companies/${companyId}/modules/disable-all`,
          "POST",
          { reason: "" }
        );
        if (result.error) {
          throw new Error(result.error);
        }
        onModuleAccessChange?.();
        onSuccess?.();
        success("All modules disabled successfully");
      } catch (err) {
        showError(err instanceof Error ? err.message : "Failed to disable all modules");
      } finally {
        setTogglingModule(null);
      }
    },
    [companyId, onModuleAccessChange, success, showError]
  );

  return {
    togglingModule,
    toggleModule,
    enableAllModules,
    disableAllModules,
  };
}

