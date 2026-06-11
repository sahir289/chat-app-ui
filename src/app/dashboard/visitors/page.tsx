"use client";

import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";
import { VisitorsPageContent } from "@/components/VisitorsPageContent";

export default function VisitorsPage() {
  return (
    <RequireModuleAccess module="visitors">
      <VisitorsPageContent />
    </RequireModuleAccess>
  );
}

