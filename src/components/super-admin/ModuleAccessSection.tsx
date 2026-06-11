import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Skeleton } from "@/components/shared/Skeleton";
import { Power, PowerOff, Settings } from "lucide-react";
import type { ModuleAccess } from "./types";

interface ModuleAccessSectionProps {
  moduleAccess: ModuleAccess | null;
  loading: boolean;
  togglingModule: string | null;
  onToggleModule: (moduleKey: string, enabled: boolean) => void;
  onEnableAll: () => void;
  onDisableAll: () => void;
  hasActiveUsers?: boolean;
}

export function ModuleAccessSection({
  moduleAccess,
  loading,
  togglingModule,
  onToggleModule,
  onEnableAll,
  onDisableAll,
  hasActiveUsers = true,
}: ModuleAccessSectionProps) {
  const isDisabled = !hasActiveUsers;

  return (
    <div className="mt-6">
      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Module Access Control</h2>
            <p className="text-xs text-slate-500 mt-1">
              Control which modules are enabled for this company. Module toggles override FREE/PRO
              logic.
            </p>
            {isDisabled && (
              <p className="text-xs text-amber-600 mt-1 font-medium">
                Module controls disabled: No active users
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onEnableAll}
              disabled={loading || togglingModule !== null || isDisabled}
              title={isDisabled ? "Cannot enable: No active users" : ""}
            >
              <Power className="h-4 w-4 mr-2" />
              Enable All
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onDisableAll}
              disabled={loading || togglingModule !== null || isDisabled}
              title={isDisabled ? "Cannot disable: No active users" : ""}
            >
              <PowerOff className="h-4 w-4 mr-2" />
              Disable All
            </Button>
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : moduleAccess === null ? (
          <div className="text-center py-12">
            <div className="rounded-full bg-slate-100 p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Settings className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">Failed to load module access</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-700">Company Plan:</span>
                <span
                  className={`text-sm font-bold px-3 py-1 rounded-full ${
                    moduleAccess.isPro
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {moduleAccess.isPro ? "PRO" : "FREE"}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {moduleAccess.isPro
                  ? "Default: All modules enabled"
                  : "Default: Only FREE modules enabled"}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {moduleAccess.modules.map((module) => {
                const isToggling = togglingModule === module.moduleKey;
                const moduleName = module.moduleKey
                  .split("_")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ");

                return (
                  <div
                    key={module.moduleKey}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      module.isEnabled
                        ? "bg-emerald-50 border-emerald-200 hover:border-emerald-300"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {moduleName}
                        </span>
                        {module.isOverridden && (
                          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 shrink-0">
                            Overridden
                          </span>
                        )}
                      </div>
                      {!module.isOverridden && (
                        <p className="text-xs text-slate-500">
                          {moduleAccess.isPro
                            ? "Default (PRO)"
                            : module.isEnabled
                            ? "Default (FREE)"
                            : "PRO only"}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => onToggleModule(module.moduleKey, !module.isEnabled)}
                      disabled={isToggling || togglingModule !== null || isDisabled}
                      className={`ml-3 relative inline-flex h-7 w-12 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                        module.isEnabled ? "bg-emerald-600" : "bg-slate-300"
                      } ${isToggling || togglingModule !== null || isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                      role="switch"
                      aria-checked={module.isEnabled}
                      title={isDisabled ? "Cannot toggle: No active users" : ""}
                    >
                      <span
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          module.isEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

