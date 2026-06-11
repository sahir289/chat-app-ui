"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormInput } from "@/components/shared/FormInput";
import { Button } from "@/components/shared/Button";
import { forgotPassword } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";

export default function ForgotPasswordContent() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errors, setErrors] = useState<{ email?: string }>({});
    const [touched, setTouched] = useState<{ email?: boolean }>({});
    const router = useRouter();
    const { success: showSuccess, error: showError } = useToast();
  
    const validateEmail = (emailValue: string): string | undefined => {
      const trimmed = emailValue.trim();
      if (!trimmed) {
        return "Email is required";
      }
      if (trimmed.length > 254) {
        return "Email is too long";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return "Invalid email format";
      }
      return undefined;
    };
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Validate email before submission
      const emailError = validateEmail(email);
      if (emailError) {
        setErrors({ email: emailError });
        setTouched({ email: true });
        return;
      }
  
      setLoading(true);
  
      const result = await forgotPassword(email.trim());
      setLoading(false);
  
      if (result.error) {
        showError(result.error);
        return;
      }
  
      setSuccess(true);
      showSuccess("If an account exists with this email, a password reset link has been sent.");
    };
  
    if (success) {
      return (
        <main className="auth-shell">
          <div className="auth-panel">
            <h1 className="auth-title">Check your email</h1>
            <p className="mt-2 text-sm text-[#292555]/75">
              If an account exists with <strong>{email}</strong>, we've sent a password reset link to your email address.
            </p>
            <p className="mt-4 text-sm text-[#292555]/75">
              Please check your inbox and click the link to reset your password. The link will expire in 1 hour.
            </p>
            <div className="mt-6 space-y-3">
              <Button
                onClick={() => router.push("/auth/login")}
                className="w-full"
              >
                Back to Login
              </Button>
              <Button
                onClick={() => {
                  setSuccess(false);
                  setEmail("");
                  setErrors({});
                  setTouched({});
                }}
                variant="secondary"
                className="w-full"
              >
                Send another email
              </Button>
            </div>
          </div>
        </main>
      );
    }
  
    return (
      <main className="auth-shell">
        <div className="auth-panel">
          <h1 className="auth-title">Forgot Password</h1>
          <p className="auth-subtitle">
            Enter your email address and we'll send you a link to reset your password.
          </p>
  
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <FormInput
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors.email;
                    return newErrors;
                  });
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, email: true }));
                const emailError = validateEmail(email);
                if (emailError) {
                  setErrors((prev) => ({ ...prev, email: emailError }));
                }
              }}
              placeholder="you@example.com"
              required
              label="Email"
              error={touched.email ? errors.email : undefined}
              maxLength={254}
            />
  
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
  
          <p className="mt-4 text-center text-sm text-[#292555]/65">
            Remember your password?{" "}
            <Link href="/auth/login" className="landing-nav-muted hover:underline">
              Back to Login
            </Link>
          </p>
        </div>
      </main>
    );
  }