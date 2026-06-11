"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isAuthenticated } from "@/utils/authClient";

export default function CompleteInviteContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
  
    useEffect(() => {
      if (isAuthenticated()) {
        router.replace("/dashboard");
        return;
      }
  
      // Get token from query params (support both old and new parameter names)
      const token = searchParams.get("token") || searchParams.get("inviteToken");
      
      if (token) {
        // Redirect to new accept-invite page with token
        router.replace(`/accept-invite?token=${encodeURIComponent(token)}`);
      } else {
        // No token, redirect to login
        router.replace("/auth/login");
      }
    }, [router, searchParams]);
  
    return (
      <main className="auth-shell">
        <div className="auth-panel">
          <div className="text-center">
            <div className="auth-spinner" aria-hidden />
            <p className="mt-4 text-sm text-[#292555]/65">Redirecting...</p>
          </div>
        </div>
      </main>
    );
  }