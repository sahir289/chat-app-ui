"use client";

import React from "react";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
import Link from "next/link";

export const SubscriptionBanner: React.FC = () => {
  const { access, loading } = useFeatureAccess();

  if (loading || !access) {
    return null;
  }

  const status = access.subscription.status;
  const isSuspended = status === "SUSPENDED";
  const isPastDue = status === "PAST_DUE";
  const isCanceled = status === "CANCELED";
  const isExpired = status === "EXPIRED";

  if (!isSuspended && !isPastDue && !isCanceled && !isExpired) {
    return null;
  }

  const getBannerContent = () => {
    if (isSuspended) {
      return {
        title: "Subscription Suspended",
        message: "Your subscription has been temporarily suspended. Please contact support to restore access.",
        bgColor: "bg-red-50 border-red-200",
        textColor: "text-red-900",
        linkColor: "text-red-700 hover:text-red-900",
      };
    }
    if (isPastDue) {
      return {
        title: "Payment Past Due",
        message: "Your subscription payment is past due. Please update your payment method to continue using premium features.",
        bgColor: "bg-amber-50 border-amber-200",
        textColor: "text-amber-900",
        linkColor: "text-amber-700 hover:text-amber-900",
      };
    }
    if (isCanceled || isExpired) {
      return {
        title: "Subscription Inactive",
        message: "Your subscription has been canceled or expired. Upgrade to continue using premium features.",
        bgColor: "bg-slate-50 border-slate-200",
        textColor: "text-slate-900",
        linkColor: "text-slate-700 hover:text-slate-900",
      };
    }
    return null;
  };

  const content = getBannerContent();
  if (!content) return null;

  return (
    <div className={`sticky top-[72px] z-50 border-b ${content.bgColor} ${content.textColor} px-4 py-3`}>
      <div className="mx-auto flex max-w-[95%] items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-current/10">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold">{content.title}</h3>
            <p className="text-xs opacity-90">{content.message}</p>
          </div>
        </div>
        <Link
          href="/dashboard/company"
          className={`text-xs font-medium underline ${content.linkColor}`}
        >
          View Company Settings
        </Link>
      </div>
    </div>
  );
};

