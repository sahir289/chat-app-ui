"use client";
import { Suspense } from "react";
import CompleteInviteContent from "@/components/CompleteInviteContent";

export default function CompleteInvitePage() {
  return (
    <Suspense
      fallback={
        <main className="auth-shell">
          <div className="auth-panel">
            <div className="text-center">
              <div className="auth-spinner" aria-hidden />
              <p className="mt-4 text-sm text-[#292555]/65">Loading...</p>
            </div>
          </div>
        </main>
      }
    >
      <CompleteInviteContent />
    </Suspense>
  );
}

