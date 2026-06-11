"use client";

import DashboardLeadsPageContent from "@/components/DashboardLeadsPageContent";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";

export default function DashboardLeadsPage() {
  return (
    <RequireModuleAccess module="leads">
      <DashboardLeadsPageContent />
    </RequireModuleAccess>
  );
}

