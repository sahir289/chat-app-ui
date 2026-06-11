"use client";

import { Suspense } from "react";
import LoginContent from "@/components/LoginContent";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main
          className="auth-hero-bg min-h-screen overflow-hidden"
        >
          <div className="mx-auto flex min-h-screen w-full max-w-[95%] items-center justify-center py-6 md:py-8">
            <div className="w-full rounded-[30px] border border-white/85 bg-white py-10 shadow-[0_30px_70px_-34px_rgba(41,37,85,0.5)]">
              <div className="text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-[#292555]/20 border-t-[#292555]" aria-hidden />
                <p className="mt-4 text-sm text-[#292555]/65">Loading...</p>
              </div>
            </div>
          </div>
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

