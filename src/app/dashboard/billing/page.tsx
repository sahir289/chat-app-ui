"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { BillingPlanOverview } from "@/components/dashboard/BillingPlanOverview";
import { useSubscription } from "@/hooks/useSubscriptions";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";
import { isAuthenticated, restoreSession } from "@/utils/authClient";
import { buildLoginRedirectHref } from "@/utils/returnUrl";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

function BillingPageContent() {
  const router = useRouter();
  const { subscription, loading, error, refresh } = useSubscription();

  const refetchSubscription = useCallback(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let active = true;

    const ensureSession = async () => {
      if (isAuthenticated()) {
        return;
      }
      const restored = await restoreSession();
      if (!active) {
        return;
      }
      if (!restored) {
        router.replace(buildLoginRedirectHref());
      }
    };

    void ensureSession();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (typeof window === "undefined" || !BACKEND_URL) {
      return;
    }

    const socket: Socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on("company:pro_status_updated", refetchSubscription);

    return () => {
      socket.disconnect();
    };
  }, [refetchSubscription]);

  return (
    <div className="min-h-full bg-slate-50 py-6">
      <div className="mx-auto max-w-[95%]">
        <p className="mb-6 text-sm leading-relaxed text-slate-600">
          <Link href="/dashboard/company" className="font-medium text-[#292555] underline-offset-2 hover:underline">
            Company settings
          </Link>{" "}
          — profile, upgrade requests, and AI usage.
        </p>

        <BillingPlanOverview
          subscription={subscription}
          loading={loading}
          error={error}
          onRetry={refetchSubscription}
        />

        <p className="mt-8 text-center text-xs text-slate-500">
          Online payments and invoices are not shown here. Contact support if you need a copy of your agreement.
        </p>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <RequireModuleAccess module="billing">
      <BillingPageContent />
    </RequireModuleAccess>
  );
}
