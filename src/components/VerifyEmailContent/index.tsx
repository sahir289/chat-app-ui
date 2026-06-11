"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/shared/Button";
import { verifyEmail, resendVerificationEmail } from "@/utils/authClient";
import { CheckCircle2, XCircle, Mail, Loader2 } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function VerifyEmailContent() {
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [mounted, setMounted] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const { success: showSuccess, error: showError } = useToast();
  
    useEffect(() => {
      setMounted(true);
    }, []);
  
    useEffect(() => {
      if (!mounted) return;
  
      const verifyEmailToken = async () => {
        try {
          const token = searchParams?.get("token");
          
          if (!token) {
            setStatus("error");
            setMessage("Verification token is missing. Please check your email for the correct link.");
            showError("Verification token is missing. Please check your email for the correct link.");
            return;
          }
  
          const result = await verifyEmail(token);
          
          if (result.error) {
            setStatus("error");
            setMessage(result.error);
            showError(result.error);
          } else {
            setStatus("success");
            setMessage("Email verified successfully");
            // Show success toast
            showSuccess("Email verified successfully. Please log in.");
            // Auto redirect to login after 3 seconds
            setTimeout(() => {
              router.push("/auth/login");
            }, 3000);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during verification.";
          setStatus("error");
          setMessage(errorMessage);
          showError(errorMessage);
        }
      };
  
      verifyEmailToken();
    }, [searchParams, router, mounted, showError, showSuccess]);
  
    const handleResend = async () => {
      if (!email) {
        setResendStatus("error");
        showError("Please enter your email address");
        return;
      }
  
      setResendStatus("sending");
      const result = await resendVerificationEmail(email);
      if (result.error) {
        setResendStatus("error");
        showError(result.error || "Failed to send verification email. Please try again.");
      } else {
        setResendStatus("sent");
        showSuccess("Verification email sent! Check your inbox.");
      }
    };
  
    // Show loading state while mounting
    if (!mounted) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-center">
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-indigo-600" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Loading...</h1>
              <p className="mt-2 text-sm text-slate-500">Preparing verification...</p>
            </div>
          </div>
        </main>
      );
    }
  
    // Always show something - default to loading if status is not set
    const displayStatus = status || "loading";
    const displayMessage = message || "Processing...";
  
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {displayStatus === "loading" && (
            <div className="text-center">
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-indigo-600" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Verifying your email...</h1>
              <p className="mt-2 text-sm text-slate-500">Please wait while we verify your email address.</p>
            </div>
          )}
  
          {displayStatus === "success" && (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Email Verified!</h1>
              <p className="mt-2 text-sm text-slate-500">{displayMessage}</p>
              <p className="mt-4 text-sm text-slate-500">Redirecting to login...</p>
              <Button
                onClick={() => router.push("/auth/login")}
                className="mt-4 w-full"
              >
                Go to Login
              </Button>
            </div>
          )}
  
          {displayStatus === "error" && (
            <div className="text-center">
              <XCircle className="mx-auto h-12 w-12 text-rose-600" />
              <h1 className="mt-4 text-2xl font-semibold text-slate-900">Verification Failed</h1>
              <p className="mt-2 text-sm text-slate-500">{displayMessage}</p>
              
              <div className="mt-6 space-y-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-medium text-slate-900 mb-2">Need a new verification link?</h3>
                  <p className="text-xs text-slate-600 mb-3">
                    Enter your email address and we'll send you a new verification link.
                  </p>
                  <div className="space-y-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <Button
                      onClick={handleResend}
                      disabled={resendStatus === "sending" || !email}
                      className="w-full"
                      variant="secondary"
                    >
                      {resendStatus === "sending" ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : resendStatus === "sent" ? (
                        <>
                          <Mail className="mr-2 h-4 w-4" />
                          Email Sent!
                        </>
                      ) : (
                        <>
                          <Mail className="mr-2 h-4 w-4" />
                          Resend Verification Email
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
  
              <div className="mt-6 space-y-2">
                <Link href="/auth/login" className="block">
                  <Button variant="secondary" className="w-full">
                    Go to Login
                  </Button>
                </Link>
                <Link href="/auth/register" className="block text-sm text-indigo-600 hover:underline">
                  Create a new account
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }