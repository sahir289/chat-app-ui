"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/shared/Button";
import { FormInput } from "@/components/shared/FormInput";
import { resendVerificationEmail } from "@/utils/authClient";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import logger from "@/utils/logger";

export default function CheckEmailContent() {
    const [email, setEmail] = useState<string>("");
    const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [showResendForm, setShowResendForm] = useState<boolean>(false);
    const searchParams = useSearchParams();
    const { success: showSuccess, error: showError } = useToast();
  
    useEffect(() => {
      // Get email from query parameter if available
      const emailParam = searchParams?.get("email");
      logger.log("[CheckEmail] Email param:", emailParam);
      if (emailParam) {
        const decodedEmail = decodeURIComponent(emailParam);
        logger.log("[CheckEmail] Setting email to:", decodedEmail);
        setEmail(decodedEmail);
      }
    }, [searchParams]);
  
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
  
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <p className="mt-4 text-sm text-slate-500">
              We've sent a verification link to
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {email || "your email"}
            </p>
            
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-left">
              <h2 className="text-sm font-semibold text-slate-900 mb-2">Next Steps:</h2>
              <ol className="text-sm text-slate-600 space-y-2 list-decimal list-inside">
                <li>Check your inbox for the verification email</li>
                <li>Click the verification link in the email</li>
                <li>Once verified, you can log in to your account</li>
              </ol>
            </div>
  
            <div className="mt-6 space-y-4">
              {showResendForm ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-medium text-slate-900 mb-2">Didn't receive the email?</h3>
                  <p className="text-xs text-slate-600 mb-3">
                    Enter your email address and we'll send you a new verification link.
                  </p>
                  <div className="space-y-2">
                    <FormInput
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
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
              ) : (
                <Button
                  onClick={() => setShowResendForm(true)}
                  className="w-full"
                  variant="secondary"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Resend Verification Email
                </Button>
              )}
            </div>
  
            <div className="mt-6">
              <Link href="/auth/login" className="block">
                <Button variant="secondary" className="w-full">
                  Go to Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }