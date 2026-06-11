"use client";

import React from "react";
import { useFeatureAccess, FeatureName } from "@/hooks/useFeatureAccess";
import { Card } from "./Card";
import { Button } from "./Button";

interface FeatureGateProps {
  feature: FeatureName;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showUpgrade?: boolean;
}

export const FeatureGate: React.FC<FeatureGateProps> = ({
  feature,
  children,
  fallback,
  showUpgrade = true,
}) => {
  const { hasFeature, loading, getSubscriptionStatus } = useFeatureAccess();

  if (loading) {
    return null;
  }

  if (!hasFeature(feature)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    const status = getSubscriptionStatus();
    const isSuspended = status === "SUSPENDED";

    return (
      <Card className="border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h3 className="mb-1 text-sm font-semibold text-amber-900">Feature Locked</h3>
            <p className="text-xs text-amber-800">
              {isSuspended
                ? "Your subscription is temporarily suspended. Contact support to restore access."
                : "This feature is not available on your current plan. Upgrade to access this feature."}
            </p>
          </div>
          {showUpgrade && !isSuspended && (
            <Button size="sm" variant="primary" onClick={() => window.location.href = "/dashboard/company"}>
              Upgrade
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return <>{children}</>;
};

