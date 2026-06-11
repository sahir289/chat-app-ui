"use client";
import { Suspense } from "react";
import ForgotPasswordContent from "@/components/ForgotPasswordContent";

export default function ForgotPasswordPage() {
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
      <ForgotPasswordContent />
    </Suspense>
  );
}

