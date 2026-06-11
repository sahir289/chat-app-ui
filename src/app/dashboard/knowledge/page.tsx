"use client";

import KnowledgeBasePageContent from "@/components/KnowledgeBasePageContent";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";


export default function KnowledgeBasePage() {
  return (
    <RequireModuleAccess module="knowledge_base">
      <KnowledgeBasePageContent />
    </RequireModuleAccess>
  );
}

