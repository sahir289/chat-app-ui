"use client";

import { CrmIntegrationsPageContent } from "@/components/dashboard/crm";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";

export default function CrmIntegrationsPage() {
  return (
    <RequireModuleAccess module="integrations">
      <CrmIntegrationsPageContent />
    </RequireModuleAccess>
  );
}
