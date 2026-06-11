"use client";

import AnalyticsPageContent from "@/components/AnalyticsPageContent";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";

export default function AnalyticsPage() {
  return (
    <RequireModuleAccess module="analytics">
      <AnalyticsPageContent />
    </RequireModuleAccess>
  );
}

