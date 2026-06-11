"use client";

import { useState } from "react";
import Link from "next/link";
import { InviteAgentForm } from "@/components/dashboard/InviteAgentForm";
import { TeamList } from "@/components/dashboard/TeamList";
import { useDashboardSocket } from "@/components/dashboard/hooks/useDashboardSocket";
import { useProperty } from "@/contexts/PropertyContext";
import { RequireModuleAccess } from "@/components/shared/RequireModuleAccess";

export const dynamic = "force-dynamic";

function TeamPageContent() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { selectedPropertyId } = useProperty();

  // Listen for real-time updates - refresh team when changes occur
  // Note: Backend doesn't emit specific team events, so we'll refresh on any property-related updates
  useDashboardSocket({
    propertyId: selectedPropertyId,
    onChatUpdated: () => {
    },
  });

  return (
    <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      <div className="mb-4 flex justify-end">
        <Link href="/dashboard" className="text-sm font-medium text-indigo-600 hover:underline">
          Back to dashboard
        </Link>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <InviteAgentForm 
          onInviteSent={() => setRefreshTrigger((prev) => prev + 1)} 
          refreshTrigger={refreshTrigger}
        />
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Access rules</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>• Only admins can send invites and deactivate agents.</li>
            <li>• Agents must complete their invite before login.</li>
            <li>• Invites expire after 24 hours.</li>
            <li>• Owners cannot be deactivated.</li>
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">All Team Members</h2>
        <TeamList 
          refreshTrigger={refreshTrigger} 
          onTeamMemberUpdated={() => setRefreshTrigger((prev) => prev + 1)}
        />
      </div>
    </main>
  );
}

export default function TeamPage() {
  return (
    <RequireModuleAccess module="team">
      <TeamPageContent />
    </RequireModuleAccess>
  );
}
