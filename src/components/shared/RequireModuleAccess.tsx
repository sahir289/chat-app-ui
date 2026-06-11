"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useModuleAccess, type ModuleName } from "@/hooks/useModuleAccess";

interface RequireModuleAccessProps {
  children: React.ReactNode;
  module: ModuleName;
  redirectTo?: string;
}

/**
 * Component that protects pages by checking if the user has access to the specified module.
 * If the user doesn't have access, they are redirected to the dashboard.
 * 
 * For agents, this checks their agent-specific module access granted by admins.
 * For admins, this checks their company's module access.
 */
export function RequireModuleAccess({
  children,
  module,
  redirectTo = "/dashboard",
}: RequireModuleAccessProps) {
  const router = useRouter();
  const { hasModule, loading, access } = useModuleAccess();

  useEffect(() => {
    // Wait for module access to load
    if (loading || !access) {
      return;
    }

    // Check if user has access to the module
    if (!hasModule(module)) {
      // Redirect to dashboard if access is denied
      router.replace(redirectTo);
    }
  }, [hasModule, module, loading, access, router, redirectTo]);

  // Show nothing while loading or if access is denied
  if (loading || !access) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-6">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <div className="h-10 w-48 animate-pulse rounded-xl bg-slate-200" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`access-skeleton-card-${index}`}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-4/5 animate-pulse rounded bg-slate-200" />
                <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // If user doesn't have access, show nothing (redirect is happening)
  if (!hasModule(module)) {
    return null;
  }

  // User has access, render children
  return <>{children}</>;
}

